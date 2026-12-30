use std::fs;
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicU32, AtomicU64, Ordering};
use std::sync::{Mutex, RwLock};
use std::time::{Duration, Instant, SystemTime};

use cosmo_pd101_bridge_types::{
    GlobalSettings, GlobalSettingsPatch, default_keyboard_input_mode, default_scope_color_theme,
    default_velocity_curve, normalize_keyboard_input_mode, normalize_scope_color_theme,
    normalize_velocity_curve,
};
use serde::{Deserialize, Serialize};

use crate::session_state::{MidiLearnBinding, default_midi_bindings};

#[derive(Clone, Debug)]
struct CachedGlobalSettings {
    settings: PluginGlobalSettings,
    modified: Option<SystemTime>,
}

static GLOBAL_SETTINGS_CACHE: RwLock<Option<CachedGlobalSettings>> = RwLock::new(None);
static GLOBAL_SETTINGS_VERSION: AtomicU64 = AtomicU64::new(0);
static GLOBAL_VELOCITY_CURVE_BITS: AtomicU32 = AtomicU32::new(0);
static LAST_DISK_CHECK: Mutex<Option<Instant>> = Mutex::new(None);

const DISK_POLL_INTERVAL: Duration = Duration::from_millis(250);

fn publish_global_velocity_curve(curve: f32) {
    GLOBAL_VELOCITY_CURVE_BITS.store(normalize_velocity_curve(curve).to_bits(), Ordering::Release);
}

pub fn current_global_velocity_curve() -> f32 {
    f32::from_bits(GLOBAL_VELOCITY_CURVE_BITS.load(Ordering::Acquire))
}

const GLOBAL_SETTINGS_FILE_NAME: &str = "global_settings.json";

#[derive(Serialize, Deserialize, Clone, Copy, Debug, PartialEq, Eq, PartialOrd, Ord, Default)]
#[serde(rename_all = "lowercase")]
pub enum PluginLogLevel {
    #[default]
    Error,
    Warn,
    Info,
    Debug,
}

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct PluginGlobalSettings {
    #[serde(default = "default_midi_bindings")]
    pub midi_learn_bindings: Vec<MidiLearnBinding>,
    #[serde(default)]
    pub log_level: PluginLogLevel,
    #[serde(default = "default_scope_color_theme")]
    pub scope_color_theme: String,
    #[serde(default = "default_keyboard_input_mode")]
    pub keyboard_input_mode: String,
    #[serde(default)]
    pub pc_keyboard_overlay_visible: bool,
    #[serde(default = "default_velocity_curve")]
    pub velocity_curve: f32,
}

impl PluginGlobalSettings {
    pub fn normalized(mut self) -> Self {
        self.scope_color_theme = normalize_scope_color_theme(&self.scope_color_theme);
        self.keyboard_input_mode = normalize_keyboard_input_mode(&self.keyboard_input_mode);
        self.velocity_curve = normalize_velocity_curve(self.velocity_curve);
        self
    }

    pub fn to_bridge_global_settings(&self) -> GlobalSettings {
        GlobalSettings {
            scope_color_theme: normalize_scope_color_theme(&self.scope_color_theme),
            keyboard_input_mode: normalize_keyboard_input_mode(&self.keyboard_input_mode),
            pc_keyboard_overlay_visible: self.pc_keyboard_overlay_visible,
            velocity_curve: normalize_velocity_curve(self.velocity_curve),
        }
    }

    pub fn apply_ui_patch(&mut self, patch: GlobalSettingsPatch) -> bool {
        let mut ui = self.to_bridge_global_settings();
        let changed = ui.apply_patch(patch);
        self.scope_color_theme = ui.scope_color_theme;
        self.keyboard_input_mode = ui.keyboard_input_mode;
        self.pc_keyboard_overlay_visible = ui.pc_keyboard_overlay_visible;
        self.velocity_curve = ui.velocity_curve;
        changed
    }
}

impl Default for PluginGlobalSettings {
    fn default() -> Self {
        Self {
            midi_learn_bindings: default_midi_bindings(),
            log_level: PluginLogLevel::Error,
            scope_color_theme: default_scope_color_theme(),
            keyboard_input_mode: default_keyboard_input_mode(),
            pc_keyboard_overlay_visible: false,
            velocity_curve: default_velocity_curve(),
        }
    }
}

pub fn global_settings_version() -> u64 {
    GLOBAL_SETTINGS_VERSION.load(Ordering::Acquire)
}

/// Checks `global_settings.json` modification time on disk (never call on the audio thread).
/// If another process wrote newer settings, reloads the cache, updates the lock-free
/// velocity curve atomic, and increments the version counter so editors push the update.
pub fn refresh_global_settings_if_modified_on_disk() -> u64 {
    let path = get_global_settings_path();
    let disk_modified = file_modified(&path);
    {
        let cache = GLOBAL_SETTINGS_CACHE.read().unwrap();
        if let Some(cached) = cache.as_ref()
            && cached.modified == disk_modified
            && disk_modified.is_some()
        {
            return global_settings_version();
        }
    }

    let mut cache = GLOBAL_SETTINGS_CACHE.write().unwrap();
    let disk_modified = file_modified(&path);
    let previous_modified = cache.as_ref().and_then(|cached| cached.modified);
    if let Some(cached) = cache.as_ref()
        && cached.modified == disk_modified
        && disk_modified.is_some()
    {
        return global_settings_version();
    }

    let Ok((settings, modified)) = read_global_settings_from_disk() else {
        return global_settings_version();
    };
    let changed_on_disk = previous_modified.is_some() && previous_modified != modified;
    *cache = Some(CachedGlobalSettings {
        settings: settings.clone(),
        modified,
    });
    publish_global_velocity_curve(settings.velocity_curve);
    if changed_on_disk {
        GLOBAL_SETTINGS_VERSION.fetch_add(1, Ordering::Release) + 1
    } else {
        global_settings_version()
    }
}

/// Throttled disk check for UI idle loops so isolated plugin processes pick up
/// external changes to `global_settings.json` without hitting the filesystem every frame.
pub fn poll_global_settings_version() -> u64 {
    let should_check = if let Ok(mut last) = LAST_DISK_CHECK.try_lock() {
        let now = Instant::now();
        match *last {
            Some(prev) if now.duration_since(prev) < DISK_POLL_INTERVAL => false,
            _ => {
                *last = Some(now);
                true
            }
        }
    } else {
        false
    };

    if should_check {
        refresh_global_settings_if_modified_on_disk()
    } else {
        global_settings_version()
    }
}

#[cfg(test)]
pub(crate) fn reset_global_settings_cache() {
    *GLOBAL_SETTINGS_CACHE.write().unwrap() = None;
    if let Ok(mut last) = LAST_DISK_CHECK.lock() {
        *last = None;
    }
    publish_global_velocity_curve(default_velocity_curve());
}

#[cfg(test)]
pub(crate) static TEST_DATA_DIR_LOCK: Mutex<()> = Mutex::new(());

pub fn get_global_settings_path() -> PathBuf {
    if let Ok(path) = std::env::var("COSMO_PD101_DATA_DIR") {
        return PathBuf::from(path).join(GLOBAL_SETTINGS_FILE_NAME);
    }

    #[cfg(test)]
    if std::env::var("COSMO_PD101_DATA_DIR").is_err() {
        return std::env::temp_dir()
            .join("cosmo-pd101-plugin-tests")
            .join(GLOBAL_SETTINGS_FILE_NAME);
    }

    cfg_if::cfg_if! {
        if #[cfg(target_os = "macos")] {
            macos_fallback_path()
        } else if #[cfg(target_os = "linux")] {
            linux_fallback_path()
        } else if #[cfg(target_os = "windows")] {
            windows_fallback_path()
        } else {
            PathBuf::from(GLOBAL_SETTINGS_FILE_NAME)
        }
    }
}

#[cfg(target_os = "macos")]
fn macos_fallback_path() -> PathBuf {
    let home = std::env::var("HOME").unwrap_or_default();
    PathBuf::from(home).join(format!(
        "Library/Application Support/com.cosmo-pd101/{GLOBAL_SETTINGS_FILE_NAME}"
    ))
}

#[cfg(target_os = "linux")]
fn linux_fallback_path() -> PathBuf {
    if let Ok(xdg) = std::env::var("XDG_DATA_HOME") {
        PathBuf::from(xdg)
            .join("cosmo-pd101")
            .join(GLOBAL_SETTINGS_FILE_NAME)
    } else if let Some(data_dir) = dirs::data_dir() {
        data_dir.join("cosmo-pd101").join(GLOBAL_SETTINGS_FILE_NAME)
    } else {
        let home = std::env::var("HOME").unwrap_or_default();
        PathBuf::from(home)
            .join(".local/share/cosmo-pd101")
            .join(GLOBAL_SETTINGS_FILE_NAME)
    }
}

#[cfg(target_os = "windows")]
fn windows_fallback_path() -> PathBuf {
    if let Some(data_dir) = dirs::data_dir() {
        data_dir.join("Cosmo PD101").join(GLOBAL_SETTINGS_FILE_NAME)
    } else {
        PathBuf::from(GLOBAL_SETTINGS_FILE_NAME)
    }
}

fn ensure_parent_dir(path: &Path) -> Result<(), String> {
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent).map_err(|error| error.to_string())?;
    }
    Ok(())
}

fn atomic_write(path: &Path, data: &[u8]) -> Result<(), String> {
    ensure_parent_dir(path)?;
    static WRITE_COUNTER: AtomicU64 = AtomicU64::new(0);
    let pid = std::process::id() as u64;
    let seq = WRITE_COUNTER.fetch_add(1, Ordering::Relaxed);
    let tmp_path = path.with_extension(format!("tmp_{pid}_{seq}"));
    std::fs::write(&tmp_path, data).map_err(|error| error.to_string())?;
    std::fs::rename(&tmp_path, path).map_err(|error| error.to_string())?;
    Ok(())
}

fn file_modified(path: &Path) -> Option<SystemTime> {
    fs::metadata(path)
        .ok()
        .and_then(|meta| meta.modified().ok())
}

fn write_global_settings_to_disk(
    settings: &PluginGlobalSettings,
) -> Result<Option<SystemTime>, String> {
    let path = get_global_settings_path();
    let json = serde_json::to_vec_pretty(settings).map_err(|error| error.to_string())?;
    atomic_write(&path, &json)?;
    Ok(file_modified(&path))
}

fn read_global_settings_from_disk() -> Result<(PluginGlobalSettings, Option<SystemTime>), String> {
    let path = get_global_settings_path();
    if path.exists() {
        let modified = file_modified(&path);
        let bytes = fs::read(&path).map_err(|error| error.to_string())?;
        let parsed: PluginGlobalSettings =
            serde_json::from_slice(&bytes).map_err(|error| error.to_string())?;
        Ok((parsed.normalized(), modified))
    } else {
        Ok((PluginGlobalSettings::default(), None))
    }
}

/// Serializes the full read/modify/write cycle under a single write lock.
/// Cache is only updated after a successful disk write, eliminating lost-update races.
fn update_global_settings(
    update: impl FnOnce(&mut PluginGlobalSettings),
) -> Result<PluginGlobalSettings, String> {
    let mut cache_guard = GLOBAL_SETTINGS_CACHE.write().unwrap();
    let path = get_global_settings_path();
    let disk_modified = file_modified(&path);

    let mut settings: PluginGlobalSettings = match cache_guard.as_ref() {
        Some(cached) if cached.modified == disk_modified => cached.settings.clone(),
        _ => {
            let (s, modified) = read_global_settings_from_disk()?;
            *cache_guard = Some(CachedGlobalSettings {
                settings: s.clone(),
                modified,
            });
            s
        }
    };

    update(&mut settings);
    settings = settings.normalized();

    let modified = write_global_settings_to_disk(&settings)?;
    *cache_guard = Some(CachedGlobalSettings {
        settings: settings.clone(),
        modified,
    });
    publish_global_velocity_curve(settings.velocity_curve);
    GLOBAL_SETTINGS_VERSION.fetch_add(1, Ordering::Release);

    Ok(settings)
}

pub fn save_global_settings(settings: &PluginGlobalSettings) -> Result<(), String> {
    update_global_settings(|s| {
        *s = settings.clone();
    })?;
    Ok(())
}

pub fn load_or_init_global_settings() -> Result<PluginGlobalSettings, String> {
    let path = get_global_settings_path();
    let disk_modified = file_modified(&path);

    // Fast path: cache hit under read lock when disk mtime matches.
    {
        let cache = GLOBAL_SETTINGS_CACHE.read().unwrap();
        if let Some(cached) = cache.as_ref()
            && cached.modified == disk_modified
            && disk_modified.is_some()
        {
            return Ok(cached.settings.clone());
        }
    }

    // Slow path: acquire write lock and double-check before disk I/O.
    // This prevents a concurrent update_global_settings from being clobbered.
    let mut cache = GLOBAL_SETTINGS_CACHE.write().unwrap();
    let disk_modified = file_modified(&path);

    if let Some(cached) = cache.as_ref()
        && cached.modified == disk_modified
        && disk_modified.is_some()
    {
        return Ok(cached.settings.clone());
    }

    let (settings, mut modified) = read_global_settings_from_disk()?;

    if !path.exists() {
        modified = write_global_settings_to_disk(&settings)?;
    }

    *cache = Some(CachedGlobalSettings {
        settings: settings.clone(),
        modified,
    });
    publish_global_velocity_curve(settings.velocity_curve);
    Ok(settings)
}

pub fn load_global_ui_settings() -> Result<GlobalSettings, String> {
    Ok(load_or_init_global_settings()?.to_bridge_global_settings())
}

pub fn update_global_ui_settings(patch: GlobalSettingsPatch) -> Result<GlobalSettings, String> {
    let settings = update_global_settings(|s| {
        s.apply_ui_patch(patch);
    })?;
    Ok(settings.to_bridge_global_settings())
}

pub fn save_midi_learn_bindings(bindings: Vec<MidiLearnBinding>) -> Result<(), String> {
    update_global_settings(|settings| {
        settings.midi_learn_bindings = bindings;
    })?;
    Ok(())
}

#[cfg(test)]
mod tests {
    use std::fs;
    use std::path::PathBuf;
    use std::time::{SystemTime, UNIX_EPOCH};

    use super::*;
    use crate::session_state::default_midi_bindings;

    fn with_test_data_dir<T>(test_fn: impl FnOnce(PathBuf) -> T) -> T {
        let _guard = TEST_DATA_DIR_LOCK
            .lock()
            .unwrap_or_else(|poisoned| poisoned.into_inner());
        let unique = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .map(|duration| duration.as_nanos())
            .unwrap_or_default();
        let path = std::env::temp_dir().join(format!("cosmo-pd101-global-settings-{}", unique));
        fs::create_dir_all(&path).unwrap();
        unsafe {
            std::env::set_var("COSMO_PD101_DATA_DIR", &path);
        }
        reset_global_settings_cache();
        let result = test_fn(path.clone());
        unsafe {
            std::env::remove_var("COSMO_PD101_DATA_DIR");
        }
        reset_global_settings_cache();
        let _ = fs::remove_dir_all(path);
        result
    }

    #[test]
    fn default_global_settings_use_expected_defaults() {
        let settings = PluginGlobalSettings::default();
        assert_eq!(settings.log_level, PluginLogLevel::Error);
        assert_eq!(settings.scope_color_theme, "vintage");
        assert_eq!(settings.keyboard_input_mode, "velocity");
        assert!(!settings.pc_keyboard_overlay_visible);
        assert_eq!(settings.velocity_curve, 0.0);
    }

    #[test]
    fn global_settings_json_excludes_preset_voice_fields() {
        let json = serde_json::to_value(PluginGlobalSettings::default()).unwrap();
        assert!(json.get("portamento").is_none());
        assert!(json.get("pitchBendRange").is_none());
        assert_eq!(
            json.get("velocityCurve").and_then(|v| v.as_f64()),
            Some(0.0)
        );
        assert!(json.get("voiceLimit").is_none());
    }

    #[test]
    fn deserializing_legacy_json_ignores_voice_limit_and_defaults_ui_fields() {
        let settings: PluginGlobalSettings = serde_json::from_str(
            r#"{"midiLearnBindings":[{"paramKey":"macro1","channel":-1,"cc":1}],"voiceLimit":12}"#,
        )
        .unwrap();

        assert_eq!(settings.log_level, PluginLogLevel::Error);
        assert_eq!(settings.scope_color_theme, "vintage");
        assert_eq!(settings.keyboard_input_mode, "velocity");
        assert!(!settings.pc_keyboard_overlay_visible);
        assert_eq!(settings.velocity_curve, 0.0);
    }

    #[test]
    fn save_midi_learn_bindings_preserves_existing_log_level_and_ui_settings() {
        with_test_data_dir(|_| {
            save_global_settings(&PluginGlobalSettings {
                midi_learn_bindings: default_midi_bindings(),
                log_level: PluginLogLevel::Debug,
                scope_color_theme: "jade".into(),
                keyboard_input_mode: "aftertouch".into(),
                pc_keyboard_overlay_visible: true,
                velocity_curve: 0.5,
            })
            .unwrap();

            save_midi_learn_bindings(vec![]).unwrap();

            let settings = load_or_init_global_settings().unwrap();
            assert_eq!(settings.log_level, PluginLogLevel::Debug);
            assert_eq!(settings.scope_color_theme, "jade");
            assert_eq!(settings.keyboard_input_mode, "aftertouch");
            assert!(settings.pc_keyboard_overlay_visible);
            assert_eq!(settings.velocity_curve, 0.5);
            assert!(settings.midi_learn_bindings.is_empty());
        });
    }

    #[test]
    fn update_global_ui_settings_merges_partial_patches_and_bumps_version() {
        with_test_data_dir(|_| {
            let v0 = global_settings_version();
            let first = update_global_ui_settings(GlobalSettingsPatch {
                scope_color_theme: Some("amber".into()),
                ..Default::default()
            })
            .unwrap();
            let v1 = global_settings_version();
            assert!(v1 > v0);
            assert_eq!(first.scope_color_theme, "amber");
            assert_eq!(first.keyboard_input_mode, "velocity");
            assert!(!first.pc_keyboard_overlay_visible);

            let second = update_global_ui_settings(GlobalSettingsPatch {
                keyboard_input_mode: Some("aftertouch".into()),
                pc_keyboard_overlay_visible: Some(true),
                ..Default::default()
            })
            .unwrap();
            let v2 = global_settings_version();
            assert!(v2 > v1);
            assert_eq!(second.scope_color_theme, "amber");
            assert_eq!(second.keyboard_input_mode, "aftertouch");
            assert!(second.pc_keyboard_overlay_visible);

            reset_global_settings_cache();
            let reloaded = load_global_ui_settings().unwrap();
            assert_eq!(reloaded, second);
        });
    }

    #[test]
    fn update_global_ui_settings_normalizes_legacy_and_invalid_values() {
        with_test_data_dir(|_| {
            let normalized = update_global_ui_settings(GlobalSettingsPatch {
                scope_color_theme: Some("classic".into()),
                keyboard_input_mode: Some("invalid".into()),
                pc_keyboard_overlay_visible: Some(true),
                velocity_curve: Some(2.5),
            })
            .unwrap();
            assert_eq!(normalized.scope_color_theme, "vintage");
            assert_eq!(normalized.keyboard_input_mode, "velocity");
            assert!(normalized.pc_keyboard_overlay_visible);
            assert_eq!(normalized.velocity_curve, 1.0);
            assert_eq!(current_global_velocity_curve(), 1.0);
        });
    }

    #[test]
    fn save_global_settings_after_cache_init_updates_cache() {
        with_test_data_dir(|_| {
            load_or_init_global_settings().unwrap();

            let new_settings = PluginGlobalSettings {
                scope_color_theme: "plasma".into(),
                ..Default::default()
            };
            save_global_settings(&new_settings).unwrap();

            let loaded = load_or_init_global_settings().unwrap();
            assert_eq!(loaded.scope_color_theme, "plasma");
        });
    }

    #[test]
    fn save_ui_settings_and_midi_learn_preserve_each_other_sequential() {
        with_test_data_dir(|_| {
            update_global_ui_settings(GlobalSettingsPatch {
                scope_color_theme: Some("jade".into()),
                ..Default::default()
            })
            .unwrap();
            save_midi_learn_bindings(vec![]).unwrap();

            let settings = load_or_init_global_settings().unwrap();
            assert_eq!(settings.scope_color_theme, "jade");
            assert!(settings.midi_learn_bindings.is_empty());
        });
    }

    #[test]
    fn write_failure_does_not_update_cache() {
        let _guard = TEST_DATA_DIR_LOCK
            .lock()
            .unwrap_or_else(|poisoned| poisoned.into_inner());
        let path = std::env::temp_dir().join("cosmo-pd101-global-settings-readonly");
        fs::create_dir_all(&path).unwrap();
        unsafe {
            std::env::set_var("COSMO_PD101_DATA_DIR", &path);
        }
        reset_global_settings_cache();

        let original = load_or_init_global_settings().unwrap();
        let version_before = global_settings_version();

        let mut perms = fs::metadata(&path).unwrap().permissions();
        perms.set_readonly(true);
        fs::set_permissions(&path, perms).unwrap();

        assert!(
            update_global_ui_settings(GlobalSettingsPatch {
                scope_color_theme: Some("jade".into()),
                ..Default::default()
            })
            .is_err()
        );

        let cache = GLOBAL_SETTINGS_CACHE.read().unwrap();
        assert_eq!(
            cache.as_ref().unwrap().settings.scope_color_theme,
            original.scope_color_theme
        );
        assert_eq!(global_settings_version(), version_before);
        drop(cache);

        reset_global_settings_cache();
        let mut perms = fs::metadata(&path).unwrap().permissions();
        #[cfg(unix)]
        {
            use std::os::unix::fs::PermissionsExt;
            perms.set_mode(0o755);
        }
        #[cfg(not(unix))]
        perms.set_readonly(false);
        fs::set_permissions(&path, perms).unwrap();
        unsafe {
            std::env::remove_var("COSMO_PD101_DATA_DIR");
        }
        let _ = fs::remove_dir_all(path);
    }

    #[test]
    fn concurrent_load_and_save_does_not_lose_updates() {
        with_test_data_dir(|_| {
            use std::sync::{Arc, Barrier};
            use std::thread;

            save_global_settings(&PluginGlobalSettings {
                scope_color_theme: "vintage".into(),
                ..Default::default()
            })
            .unwrap();
            reset_global_settings_cache();

            let barrier = Arc::new(Barrier::new(2));

            let t1 = {
                let b = Arc::clone(&barrier);
                thread::spawn(move || {
                    b.wait();
                    load_or_init_global_settings().unwrap()
                })
            };

            let t2 = {
                let b = Arc::clone(&barrier);
                thread::spawn(move || {
                    b.wait();
                    update_global_ui_settings(GlobalSettingsPatch {
                        scope_color_theme: Some("jade".into()),
                        ..Default::default()
                    })
                    .unwrap()
                })
            };

            t1.join().unwrap();
            t2.join().unwrap();

            let cache = GLOBAL_SETTINGS_CACHE.read().unwrap();
            assert_eq!(cache.as_ref().unwrap().settings.scope_color_theme, "jade");
        });
    }

    #[test]
    fn refresh_detects_external_disk_write_and_bumps_version() {
        with_test_data_dir(|_| {
            load_or_init_global_settings().unwrap();
            let v0 = global_settings_version();
            assert_eq!(current_global_velocity_curve(), 0.0);

            // Simulate another isolated DAW plugin process modifying global_settings.json.
            let path = get_global_settings_path();
            let before_mtime = file_modified(&path);
            let external = PluginGlobalSettings {
                scope_color_theme: "plasma".into(),
                velocity_curve: -0.5,
                ..Default::default()
            };
            let json = serde_json::to_string_pretty(&external).unwrap();
            // Ensure distinct mtime on coarse-granularity filesystems.
            let mut written_new_mtime = false;
            for _ in 0..20 {
                std::thread::sleep(Duration::from_millis(15));
                fs::write(&path, &json).unwrap();
                if file_modified(&path) != before_mtime {
                    written_new_mtime = true;
                    break;
                }
            }
            assert!(written_new_mtime, "filesystem mtime did not advance");

            let v1 = refresh_global_settings_if_modified_on_disk();
            assert!(v1 > v0, "expected version bump after external disk write");
            assert_eq!(current_global_velocity_curve(), -0.5);
            let ui = load_global_ui_settings().unwrap();
            assert_eq!(ui.scope_color_theme, "plasma");
            assert_eq!(ui.velocity_curve, -0.5);
        });
    }
}
