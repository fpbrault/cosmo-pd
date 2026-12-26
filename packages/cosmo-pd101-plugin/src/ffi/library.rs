//! Non-realtime AUv3 library entry point. No audio engine pointer crosses this interface.
use super::FACTORY_PRESETS_JSON;
use crate::preset_library::PresetLibrary;
use cosmo_pd101_bridge_types::PluginIpcRequest;
use serde_json::{Value, json};
use std::ffi::{CStr, CString, c_char};
use std::path::Path;
use std::sync::{Mutex, OnceLock};

fn request(root: &Path, message: &str) -> Result<Value, String> {
    static LIBRARY: OnceLock<(std::path::PathBuf, Mutex<PresetLibrary>)> = OnceLock::new();
    if !root.is_absolute() {
        return Err("Missing App Group path".into());
    }
    // Serialize multi-statement read/modify/write operations across app and extension.
    let lock = std::fs::File::options()
        .read(true)
        .write(true)
        .create(true)
        .truncate(false)
        .open(root.join("presets.lock"))
        .map_err(|e| e.to_string())?;
    // A suspended host may keep its descriptor open. Bound the wait so the
    // worker can return an error instead of applying a timed-out write later.
    let deadline = std::time::Instant::now() + std::time::Duration::from_secs(5);
    loop {
        match lock.try_lock() {
            Ok(()) => break,
            Err(std::fs::TryLockError::WouldBlock) if std::time::Instant::now() < deadline => {
                std::thread::sleep(std::time::Duration::from_millis(10));
            }
            Err(error) => return Err(format!("Cannot lock preset library: {error}")),
        }
    }
    if LIBRARY.get().is_none() {
        let library =
            PresetLibrary::open_at(FACTORY_PRESETS_JSON, root.join("preset_library.sqlite3"))?;
        let _ = LIBRARY.set((root.to_owned(), Mutex::new(library)));
    }
    let (path, library) = LIBRARY.get().ok_or("Library unavailable")?;
    if path != root {
        return Err("App Group path changed".into());
    }
    dispatch(library, message)
}

fn dispatch(library: &Mutex<PresetLibrary>, message: &str) -> Result<Value, String> {
    let mut value: Value = serde_json::from_str(message).map_err(|e| e.to_string())?;
    if value["method"] == "migrateWebLibrary" {
        let snapshot =
            serde_json::from_value(value["payload"].take()).map_err(|e| e.to_string())?;
        return library
            .lock()
            .map_err(|e| e.to_string())?
            .migrate_web_library(snapshot)
            .map(Value::Bool);
    }
    let mut req: PluginIpcRequest = serde_json::from_value(value).map_err(|e| e.to_string())?;
    if let PluginIpcRequest::SavePreset(payload) = &mut req
        && payload.macro_labels.is_none()
        && let Some(labels) = payload
            .data
            .as_ref()
            .and_then(|data| data.pointer("/params/macroLabels"))
    {
        payload.macro_labels = serde_json::from_value(labels.clone()).ok();
    }
    match req {
        PluginIpcRequest::LoadPreset(payload) => {
            let entry = library
                .lock()
                .map_err(|e| e.to_string())?
                .get_entry(&payload.preset_id)?
                .ok_or("Preset not found")?;
            let data = entry.data.get("params").unwrap_or(&entry.data);
            let mut params: crate::SynthParams =
                serde_json::from_value(data.clone()).map_err(|e| e.to_string())?;
            params.macro_labels = entry.macro_labels;
            Ok(json!({"id":entry.id,"presetName":entry.name,"params":params}))
        }
        _ => {
            crate::ipc::presets::handle_library(
                library,
                &req,
                || Err("Missing preset data".into()),
            )?
            .into_result()
            .map_err(|e| e.to_string())
        }
    }
}

/// # Safety
/// Both inputs must be valid NUL-terminated UTF-8 strings for the duration of the call.
/// Release the returned string exactly once with cosmo_pd101_ffi_free_library_response.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn cosmo_pd101_ffi_library(
    root: *const c_char,
    message: *const c_char,
) -> *mut c_char {
    if root.is_null() || message.is_null() {
        return std::ptr::null_mut();
    }
    let result = std::panic::catch_unwind(|| {
        let root = unsafe { CStr::from_ptr(root) }
            .to_str()
            .map_err(|e| e.to_string())?;
        let message = unsafe { CStr::from_ptr(message) }
            .to_str()
            .map_err(|e| e.to_string())?;
        request(Path::new(root), message)
    })
    .unwrap_or_else(|_| Err("Library operation failed".into()));
    let response = match result {
        Ok(value) => json!({"result":value}),
        Err(error) => json!({"error":error}),
    };
    CString::new(response.to_string()).map_or(std::ptr::null_mut(), CString::into_raw)
}

/// # Safety
/// The pointer must be a live response allocated by cosmo_pd101_ffi_library.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn cosmo_pd101_ffi_free_library_response(response: *mut c_char) {
    if !response.is_null() {
        drop(unsafe { CString::from_raw(response) });
    }
}

/// The caller owns the ID and releases it with cosmo_pd101_ffi_free_library_response.
#[unsafe(no_mangle)]
pub extern "C" fn cosmo_pd101_ffi_factory_id(index: usize) -> *mut c_char {
    super::factory_preset_identity(index)
        .and_then(|(id, _)| CString::new(id).ok())
        .map_or(std::ptr::null_mut(), CString::into_raw)
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::sync::Arc;
    use uuid::Uuid;

    #[test]
    fn shared_library_survives_reopen_migration_retries_and_parallel_writers() {
        let root = Arc::new(std::env::temp_dir().join(Uuid::new_v4().to_string()));
        std::fs::create_dir_all(&*root).unwrap();
        let call = |method: &str, payload: Value| {
            request(
                &root,
                &json!({"method":method,"payload":payload}).to_string(),
            )
        };
        let data = json!({"schemaVersion":2, "params":crate::SynthParams::default()});
        let entry = json!({"id":"old","name":"Old","source":"user","author":"User","starred":false,
            "sortIndex":0,"tags":[],"macroLabels":["","","",""],"factoryVersion":0,"data":data});
        let fx =
            json!({"id":"fx","name":"Legacy","moduleType":"chorus","patch":{},"updatedAtUnixMs":1});
        let migration = json!({"presets":[entry],"favorites":["old"],"fx":[fx]});
        assert_eq!(call("migrateWebLibrary", migration.clone()).unwrap(), true);
        assert_eq!(call("migrateWebLibrary", migration.clone()).unwrap(), false);
        let mut collision = migration.clone();
        collision["presets"][0]["id"] = json!("rollback");
        let mut db =
            PresetLibrary::open_at(FACTORY_PRESETS_JSON, root.join("preset_library.sqlite3"))
                .unwrap();
        let existing = db
            .save_fx_module_preset("Test".into(), "chorus".into(), json!({}))
            .unwrap();
        collision["fx"][0]["id"] = json!(existing.id);
        assert!(call("migrateWebLibrary", collision.clone()).is_err());
        assert!(db.get_entry("rollback").unwrap().is_none());
        collision["fx"] = json!([]);
        assert_eq!(call("migrateWebLibrary", collision).unwrap(), true);
        assert!(
            db.list_records(None)
                .unwrap()
                .iter()
                .any(|record| record.entry.id == "old" && record.favorite)
        );
        let saved = call("loadPreset", json!({"presetId":"old"})).unwrap();
        call("deletePreset", json!({"id":"old"})).unwrap();
        assert_eq!(call("migrateWebLibrary", migration).unwrap(), false);
        assert!(db.get_entry("old").unwrap().is_none());
        assert_eq!(saved["params"], data["params"]);
        std::thread::scope(|scope| {
            for n in 0..8 {
                let call = &call;
                let data = &data;
                scope.spawn(move || {
                    let name = format!("Pad {n}");
                    let saved = call("savePreset", json!({"name":name,"data":data})).unwrap();
                    let loaded = call("loadPreset", json!({"presetId":saved["id"]})).unwrap();
                    assert_eq!(loaded["presetName"], name);
                });
            }
        });
        let reopened =
            PresetLibrary::open_at(FACTORY_PRESETS_JSON, root.join("preset_library.sqlite3"))
                .unwrap();
        assert_eq!(reopened.list_entries(Some("user")).unwrap().len(), 9);
        std::fs::remove_dir_all(&*root).unwrap();
    }
}
