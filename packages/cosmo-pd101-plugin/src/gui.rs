//! GUI — WebView-based editor for the Cosmo PD-101 plugin.
//!
//! Implements truce's [`Editor`] trait, embedding a wry [`WebView`] as a
//! child of the host's parent window (NSView on macOS).

#![cfg_attr(
    any(target_os = "macos", target_os = "ios"),
    allow(deprecated, unexpected_cfgs)
)]

#[cfg(target_os = "macos")]
use dispatch2::run_on_main;
#[cfg(any(target_os = "macos", target_os = "ios", windows, target_os = "linux"))]
use std::sync::atomic::AtomicBool;
use std::sync::atomic::{AtomicU64, Ordering};
use std::sync::{Arc, Mutex};
#[cfg(any(target_os = "macos", target_os = "ios"))]
use std::{
    collections::hash_map::DefaultHasher,
    hash::{Hash, Hasher},
};

#[cfg(any(not(target_os = "linux"), feature = "linux-editor"))]
use include_dir::{Dir, include_dir};
use truce_core::PluginContext;
use truce_core::editor::{Editor, RawWindowHandle};
#[cfg(any(
    target_os = "macos",
    target_os = "ios",
    windows,
    all(target_os = "linux", feature = "linux-editor")
))]
use wry::WebViewBuilder;
#[cfg(any(target_os = "macos", target_os = "ios"))]
use wry::WebViewBuilderExtDarwin;
#[cfg(target_os = "macos")]
use wry::WebViewExtMacOS;

use crate::CzPluginParams;
use crate::ipc::IpcContext;
#[cfg(not(any(target_os = "ios", target_os = "android")))]
use crate::runtime_state::MidiCcQueue;
#[cfg(not(any(target_os = "ios", target_os = "android")))]
use crate::runtime_state::drain_and_coalesce_ui_param_changes;
use crate::runtime_state::{PluginSharedState, ScopeBuffer};
use crate::{append_log, append_log_debug, append_log_error, append_log_warn};
use cosmo_pd101_bridge_types::PluginIpcEnvelope;
#[cfg(not(any(target_os = "ios", target_os = "android")))]
use cosmo_pd101_bridge_types::UiParamChange;

// ─── Size constants ──────────────────────────────────────────────────────────

pub const DEFAULT_WIDTH: u32 = 1152;
pub const DEFAULT_HEIGHT: u32 = 864;
pub const MIN_WIDTH: u32 = 320;
pub const MIN_HEIGHT: u32 = 240;

// On Linux only the separate editor process serves the embedded UI.
#[cfg(any(not(target_os = "linux"), feature = "linux-editor"))]
static EMBEDDED_WEBVIEW_DIST: Dir<'_> = include_dir!("$OUT_DIR/embedded-webview");

// ─── Per-format URL scheme ───────────────────────────────────────────────────

#[cfg(any(not(target_os = "linux"), feature = "linux-editor"))]
static WEBVIEW_SCHEME_COUNTER: AtomicU64 = AtomicU64::new(0);

#[cfg(any(not(target_os = "linux"), feature = "linux-editor"))]
fn get_instance_scheme() -> String {
    let id = WEBVIEW_SCHEME_COUNTER.fetch_add(1, Ordering::SeqCst);
    let now = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|duration| duration.as_nanos())
        .unwrap_or_default();
    format!("cz-{}-{}-{}", std::process::id(), id, now)
}

#[cfg(any(target_os = "macos", target_os = "ios"))]
fn webview_data_store_identifier(seed: &str) -> [u8; 16] {
    let mut first = DefaultHasher::new();
    seed.hash(&mut first);
    let a = first.finish().to_le_bytes();

    let mut second = DefaultHasher::new();
    "cosmo-pd101".hash(&mut second);
    seed.hash(&mut second);
    let b = second.finish().to_le_bytes();

    let mut id = [0_u8; 16];
    id[..8].copy_from_slice(&a);
    id[8..].copy_from_slice(&b);
    id
}

// ─── WebViewContainer ────────────────────────────────────────────────────────

struct WebViewContainer {
    #[cfg(not(target_os = "linux"))]
    webview: Option<wry::WebView>,
    #[cfg(target_os = "linux")]
    webview: Option<linux_process::EditorProcess>,
}

#[cfg(not(target_os = "linux"))]
unsafe impl Send for WebViewContainer {}
#[cfg(not(target_os = "linux"))]
unsafe impl Sync for WebViewContainer {}

#[cfg(any(not(target_os = "linux"), feature = "linux-editor"))]
#[derive(Clone, Debug)]
enum WebAssetSource {
    #[cfg(not(target_os = "linux"))]
    Filesystem(std::path::PathBuf),
    Embedded,
}

#[cfg(not(target_os = "linux"))]
impl WebAssetSource {
    fn describe(&self) -> String {
        match self {
            Self::Filesystem(path) => path.display().to_string(),
            Self::Embedded => "embedded-webview-dist".to_string(),
        }
    }
}

// ─── CzEditor ────────────────────────────────────────────────────────────────

pub struct CzEditor {
    #[cfg(target_os = "linux")]
    error_dialog: Option<std::process::Child>,
    shared_state: Arc<PluginSharedState>,
    host_scale_factor: Arc<Mutex<f32>>,
    current_size: Arc<Mutex<(u32, u32)>>,
    webview_state: Arc<Mutex<WebViewContainer>>,
    pending_parent_ns_view: Option<usize>,
    params: Arc<CzPluginParams>,
    last_midi_learn_version: u32,
    last_global_settings_version: Arc<AtomicU64>,
    last_sent_params_json: Arc<Mutex<String>>,
    #[cfg(target_os = "macos")]
    standalone_window: Option<StandaloneWindow>,
    #[cfg(target_os = "macos")]
    auv2_resize_handle_view: Option<usize>,
    #[cfg(target_os = "macos")]
    auv2_resize_handle_state: Option<usize>,
}

impl Drop for CzEditor {
    fn drop(&mut self) {
        append_log_debug("CzEditor::drop");
        self.destroy_webview();
    }
}

impl CzEditor {
    fn destroy_webview(&mut self) {
        append_log_debug("CzEditor::destroy_webview");
        #[cfg(target_os = "linux")]
        if let Some(mut dialog) = self.error_dialog.take() {
            let _ = dialog.kill();
            let _ = dialog.wait();
        }
        if let Ok(mut container) = self.webview_state.lock() {
            container.webview = None;
        }
        if let Ok(mut cache) = self.last_sent_params_json.lock() {
            cache.clear();
        }
        self.last_midi_learn_version = u32::MAX;
        self.last_global_settings_version
            .store(u64::MAX, Ordering::Release);
        self.pending_parent_ns_view = None;
        self.clear_auv2_resize_handle();
        self.clear_standalone_window();
    }

    #[cfg(target_os = "macos")]
    fn clear_auv2_resize_handle(&mut self) {
        use cocoa::base::id;
        use objc::{msg_send, sel, sel_impl};

        if let Some(handle) = self.auv2_resize_handle_view.take() {
            let handle = handle as id;
            unsafe {
                let _: () = msg_send![handle, removeFromSuperview];
                let _: () = msg_send![handle, release];
            }
        }

        if let Some(state) = self.auv2_resize_handle_state.take() {
            unsafe {
                drop(Box::from_raw(state as *mut AuV2ResizeHandleState));
            }
        }
    }

    #[cfg(not(target_os = "macos"))]
    fn clear_auv2_resize_handle(&mut self) {}

    #[cfg(target_os = "macos")]
    fn clear_standalone_window(&mut self) {
        self.standalone_window = None;
    }

    #[cfg(not(target_os = "macos"))]
    fn clear_standalone_window(&mut self) {}

    pub(crate) fn new(shared_state: Arc<PluginSharedState>, params: Arc<CzPluginParams>) -> Self {
        Self {
            shared_state,
            host_scale_factor: Arc::new(Mutex::new(1.0)),
            current_size: Arc::new(Mutex::new((DEFAULT_WIDTH, DEFAULT_HEIGHT))),
            webview_state: Arc::new(Mutex::new(WebViewContainer { webview: None })),
            #[cfg(target_os = "linux")]
            error_dialog: None,
            pending_parent_ns_view: None,
            params,
            last_midi_learn_version: u32::MAX,
            last_global_settings_version: Arc::new(AtomicU64::new(u64::MAX)),
            last_sent_params_json: Arc::new(Mutex::new(String::new())),
            #[cfg(target_os = "macos")]
            standalone_window: None,
            #[cfg(target_os = "macos")]
            auv2_resize_handle_view: None,
            #[cfg(target_os = "macos")]
            auv2_resize_handle_state: None,
        }
    }

    #[cfg(any(
        target_os = "macos",
        target_os = "ios",
        windows,
        all(test, target_os = "linux")
    ))]
    fn has_live_webview(&self) -> bool {
        self.webview_state
            .lock()
            .map(|container| container.webview.is_some())
            .unwrap_or(false)
    }

    #[cfg(target_os = "macos")]
    fn try_create_webview(&mut self, ns_view: *mut std::ffi::c_void) -> bool {
        let Some(asset_source) = plugin_asset_source() else {
            append_log_warn(
                "CzEditor::try_create_webview: web assets unavailable; skipping WebView creation",
            );
            return false;
        };
        append_log_debug(&format!("web assets: {}", asset_source.describe()));

        let shared_state = self.shared_state.clone();
        let params = self.params.clone();
        let webview_state_for_ipc = self.webview_state.clone();
        let initial_size = self
            .current_size
            .lock()
            .map(|size| *size)
            .unwrap_or((DEFAULT_WIDTH, DEFAULT_HEIGHT));

        let (webview, standalone_window) = unsafe {
            build_webview_from_ns_view(
                ns_view,
                asset_source,
                shared_state,
                params,
                webview_state_for_ipc,
                initial_size,
            )
        };

        if let Ok(mut container) = self.webview_state.lock() {
            container.webview = webview;
        }

        self.standalone_window = standalone_window;

        if self.has_live_webview() {
            self.pending_parent_ns_view = None;
            let _ = apply_webview_size(&self.webview_state, initial_size.0, initial_size.1);
            self.install_auv2_resize_handle(ns_view, initial_size);
            self.push_params();
            self.apply_scale_normalization();
            true
        } else {
            self.clear_auv2_resize_handle();
            false
        }
    }

    #[cfg(target_os = "macos")]
    fn install_auv2_resize_handle(
        &mut self,
        ns_view: *mut std::ffi::c_void,
        initial_size: (u32, u32),
    ) {
        use cocoa::base::{id, nil};
        use cocoa::foundation::{NSPoint, NSRect, NSSize};
        use objc::{msg_send, sel, sel_impl};

        self.clear_auv2_resize_handle();

        if !unsafe { is_truce_auv2_parent_view(ns_view) } {
            return;
        }

        const HANDLE_SIZE: f64 = 18.0;
        const NS_VIEW_MIN_X_MARGIN: usize = 1;
        const NS_VIEW_MAX_Y_MARGIN: usize = 32;
        const NS_WINDOW_ABOVE: isize = 1;

        let state = Box::new(AuV2ResizeHandleState {
            parent_view: ns_view as usize,
            current_size: self.current_size.clone(),
            webview_state: self.webview_state.clone(),
            drag_start_x: 0.0,
            drag_start_y: 0.0,
            drag_start_width: initial_size.0,
            drag_start_height: initial_size.1,
        });
        let state_ptr = Box::into_raw(state);

        let frame = NSRect {
            origin: NSPoint {
                x: (initial_size.0 as f64 - HANDLE_SIZE).max(0.0),
                y: 0.0,
            },
            size: NSSize {
                width: HANDLE_SIZE,
                height: HANDLE_SIZE,
            },
        };

        let handle = unsafe {
            let class = auv2_resize_handle_class();
            let handle: id = msg_send![class, alloc];
            let handle: id = msg_send![handle, initWithFrame: frame];
            let handle_object = handle;
            (*handle_object)
                .set_ivar::<*mut std::ffi::c_void>(AUV2_RESIZE_HANDLE_STATE_IVAR, state_ptr.cast());
            let _: () =
                msg_send![handle, setAutoresizingMask: NS_VIEW_MIN_X_MARGIN | NS_VIEW_MAX_Y_MARGIN];
            let _: () = msg_send![handle, setNeedsDisplay: cocoa::base::YES];
            let parent = ns_view as id;
            let _: () =
                msg_send![parent, addSubview: handle positioned: NS_WINDOW_ABOVE relativeTo: nil];
            handle
        };

        self.auv2_resize_handle_view = Some(handle as usize);
        self.auv2_resize_handle_state = Some(state_ptr as usize);
        append_log_debug("installed Cosmo AUv2 resize handle");
    }

    #[cfg(target_os = "linux")]
    fn launch_child(&mut self, parent: u64) -> bool {
        self.destroy_webview();
        match linux_process::EditorProcess::open(
            parent,
            self.size(),
            self.shared_state.clone(),
            self.params.clone(),
        ) {
            Ok(child) => {
                if let Ok(mut container) = self.webview_state.lock() {
                    container.webview = Some(child);
                    return true;
                }
            }
            Err(error) => {
                self.error_dialog = linux_process::report_launch_error(&error);
            }
        }
        false
    }

    #[cfg(any(target_os = "ios", windows))]
    fn try_create_webview(&mut self, ui_view: *mut std::ffi::c_void) -> bool {
        let Some(asset_source) = plugin_asset_source() else {
            append_log_warn(
                "CzEditor::try_create_webview: web assets unavailable; skipping child WebView creation",
            );
            return false;
        };
        append_log_debug(&format!("child web assets: {}", asset_source.describe()));

        let shared_state = self.shared_state.clone();
        let params = self.params.clone();
        let webview_state_for_ipc = self.webview_state.clone();
        let initial_size = self
            .current_size
            .lock()
            .map(|size| *size)
            .unwrap_or((DEFAULT_WIDTH, DEFAULT_HEIGHT));

        let webview = build_webview_from_parent_view(
            ui_view,
            asset_source,
            shared_state,
            params,
            webview_state_for_ipc,
            initial_size,
            "plugin",
        );

        if let Ok(mut container) = self.webview_state.lock() {
            container.webview = webview;
        }

        if self.has_live_webview() {
            let _ = apply_webview_size(&self.webview_state, initial_size.0, initial_size.1);
            self.push_params();
            self.apply_scale_normalization();
            true
        } else {
            false
        }
    }

    fn push_params(&self) {
        #[cfg(target_os = "macos")]
        if !is_main_thread() {
            return;
        }

        push_params_to_webview(
            &self.webview_state,
            &self.shared_state.synth.synth_params,
            &self.last_sent_params_json,
        );
    }

    #[cfg(any(target_os = "macos", target_os = "ios", windows))]
    fn apply_scale_normalization(&self) {
        #[cfg(target_os = "macos")]
        if !is_main_thread() {
            return;
        }

        let factor = self
            .host_scale_factor
            .lock()
            .map(|v| *v)
            .unwrap_or(1.0)
            .max(0.01);
        let zoom = 1.0 / factor;
        let script = format!(
            "if (document?.documentElement) {{ document.documentElement.style.zoom = '{zoom}'; }}"
        );

        if let Ok(container) = self.webview_state.lock()
            && let Some(wv) = &container.webview
        {
            let _ = wv.evaluate_script(&script);
        }
    }

    fn push_midi_learn_state(&mut self) {
        let state = self.shared_state.midi_learn.snapshot();
        self.last_midi_learn_version = state.version;
        if let Ok(json) = serde_json::to_string(&state) {
            let escaped = json.replace('\\', "\\\\").replace('"', "\\\"");
            let script = format!(
                "if(typeof window.__czOnMidiLearnState === 'function') {{ window.__czOnMidiLearnState(\"{escaped}\"); }}"
            );
            if let Ok(container) = self.webview_state.lock()
                && let Some(wv) = &container.webview
            {
                let _ = wv.evaluate_script(&script);
            }
        }
    }

    fn push_global_settings_if_changed(&self) {
        push_global_settings_to_webview_if_changed(
            &self.webview_state,
            &self.last_global_settings_version,
        );
    }
}

impl Editor for CzEditor {
    fn size(&self) -> (u32, u32) {
        self.current_size
            .lock()
            .map(|size| *size)
            .unwrap_or((DEFAULT_WIDTH, DEFAULT_HEIGHT))
    }

    fn can_resize(&self) -> bool {
        true
    }

    fn can_maximize(&self) -> bool {
        true
    }

    fn min_size(&self) -> (u32, u32) {
        (MIN_WIDTH, MIN_HEIGHT)
    }

    fn max_size(&self) -> (u32, u32) {
        (u32::MAX, u32::MAX)
    }

    fn aspect_ratio(&self) -> Option<(u32, u32)> {
        Some((DEFAULT_WIDTH, DEFAULT_HEIGHT))
    }

    fn set_size(&mut self, width: u32, height: u32) -> bool {
        let width = width.max(MIN_WIDTH);
        let height = height.max(MIN_HEIGHT);
        append_log_debug(&format!("CzEditor::set_size width={width} height={height}"));
        if let Ok(mut current_size) = self.current_size.lock() {
            *current_size = (width, height);
        }

        #[cfg(target_os = "macos")]
        {
            if is_main_thread() {
                return apply_webview_size(&self.webview_state, width, height);
            }

            let webview_state = self.webview_state.clone();
            run_on_main(move |_mtm| {
                let _ = apply_webview_size(&webview_state, width, height);
            });
        }

        #[cfg(any(target_os = "ios", windows, target_os = "linux"))]
        {
            apply_webview_size(&self.webview_state, width, height)
        }

        #[cfg(not(any(target_os = "ios", windows, target_os = "linux")))]
        true
    }

    fn screenshot(
        &mut self,
        _params: Arc<dyn truce_params::Params>,
    ) -> Option<(Vec<u8>, u32, u32)> {
        #[cfg(target_os = "macos")]
        {
            screenshot_webview()
        }
        #[cfg(not(target_os = "macos"))]
        {
            None
        }
    }

    fn open(&mut self, parent: RawWindowHandle, _context: PluginContext) {
        append_log(&format!("CzEditor::open parent={parent:?}"));

        #[cfg(not(any(target_os = "macos", target_os = "ios", windows, target_os = "linux")))]
        {
            let _ = &parent;
            append_log_debug("CzEditor::open: unsupported platform build; no-op");
            return;
        }

        #[cfg(target_os = "macos")]
        {
            if !is_main_thread() {
                append_log_warn("CzEditor::open called off main thread; skipping WebView creation");
                return;
            }

            let ns_view = match parent {
                RawWindowHandle::AppKit(ptr) => ptr,
                _ => {
                    append_log_warn("CzEditor::open: unsupported window handle");
                    return;
                }
            };
            self.pending_parent_ns_view = Some(ns_view as usize);
            let _ = self.try_create_webview(ns_view);
        }

        #[cfg(target_os = "linux")]
        match parent {
            RawWindowHandle::X11(id) if id != 0 => {
                self.launch_child(id);
            }
            _ => append_log_error("Linux editor requires a valid X11 parent"),
        }

        #[cfg(any(target_os = "ios", windows))]
        {
            let ui_view = match parent {
                #[cfg(target_os = "ios")]
                RawWindowHandle::UiKit(ptr) => ptr,
                #[cfg(windows)]
                RawWindowHandle::Win32(ptr) if !ptr.is_null() => ptr,
                _ => {
                    append_log_warn("CzEditor::open: unsupported child window handle");
                    return;
                }
            };
            #[cfg(windows)]
            match wry::webview_version() {
                Ok(version) => append_log(&format!("WebView2 runtime {version}")),
                Err(error) => {
                    append_log_error(&format!("WebView2 unavailable: {error}"));
                    report_editor_error(
                        ui_view,
                        "Install Microsoft Edge WebView2 Runtime (Evergreen) from https://developer.microsoft.com/microsoft-edge/webview2/ and restart the host.",
                    );
                    return;
                }
            }
            if !self.try_create_webview(ui_view) {
                #[cfg(windows)]
                report_editor_error(
                    ui_view,
                    "The editor could not start. See %TEMP%\\cosmo-plugin.log for details.",
                );
            }
        }
    }

    fn close(&mut self) {
        append_log("CzEditor::close");
        self.destroy_webview();
    }

    fn idle(&mut self, _dt: std::time::Duration) {
        self.shared_state.telemetry.drain_latest();

        #[cfg(target_os = "macos")]
        if !is_main_thread() {
            let should_schedule_main_thread_sync = self
                .webview_state
                .lock()
                .map(|container| container.webview.is_some())
                .unwrap_or(false);
            if !should_schedule_main_thread_sync {
                return;
            }

            let webview_state = self.webview_state.clone();
            let synth_params = self.shared_state.synth.synth_params.clone();
            let last_sent_params_json = self.last_sent_params_json.clone();
            #[cfg(not(any(target_os = "ios", target_os = "android")))]
            let midi_cc_queue = self.shared_state.ui.midi_cc_queue.clone();
            #[cfg(not(any(target_os = "ios", target_os = "android")))]
            let ui_param_change_queue = self.shared_state.ui.ui_param_change_queue.clone();
            #[cfg(not(any(target_os = "ios", target_os = "android")))]
            let pending_param_changes_flushed_via_ipc = self
                .shared_state
                .ui
                .pending_param_changes_flushed_via_ipc
                .clone();
            let midi_learn = self.shared_state.midi_learn.clone();
            let last_global_settings_version = self.last_global_settings_version.clone();
            run_on_main(move |_mtm| {
                #[cfg(not(any(target_os = "ios", target_os = "android")))]
                let r_af_active =
                    pending_param_changes_flushed_via_ipc.swap(false, Ordering::AcqRel);
                let events = drain_midi_cc_queue(&midi_cc_queue);
                // When rAF IPC pull consumed MIDI param changes, skip double-drain
                // to avoid the race between GetPendingParamChanges and idle().
                #[cfg(not(any(target_os = "ios", target_os = "android")))]
                let param_changes = if r_af_active {
                    Vec::new()
                } else {
                    drain_and_coalesce_ui_param_changes(&ui_param_change_queue)
                };
                #[cfg(any(target_os = "ios", target_os = "android"))]
                let param_changes = drain_and_coalesce_ui_param_changes(&ui_param_change_queue);
                // Skip redundant full-params sync when param patches were sent
                #[cfg(not(any(target_os = "ios", target_os = "android")))]
                let should_push = param_changes.is_empty() && !r_af_active;
                #[cfg(any(target_os = "ios", target_os = "android"))]
                let should_push = param_changes.is_empty();
                if should_push {
                    push_params_to_webview(&webview_state, &synth_params, &last_sent_params_json);
                }
                let state = midi_learn.snapshot();
                if let Ok(json) = serde_json::to_string(&state) {
                    let escaped = json.replace('\\', "\\\\").replace('"', "\\\"");
                    let script = format!(
                        "if(typeof window.__czOnMidiLearnState === 'function') {{ window.__czOnMidiLearnState(\"{escaped}\"); }}"
                    );
                    if let Ok(container) = webview_state.lock()
                        && let Some(wv) = &container.webview
                    {
                        let _ = wv.evaluate_script(&script);
                    }
                }
                push_global_settings_to_webview_if_changed(
                    &webview_state,
                    &last_global_settings_version,
                );
                #[cfg(not(any(target_os = "ios", target_os = "android")))]
                push_midi_cc_batch_to_webview(&webview_state, &events);
                #[cfg(not(any(target_os = "ios", target_os = "android")))]
                push_param_changes_to_webview(&webview_state, &param_changes);
            });
            return;
        }

        #[cfg(target_os = "macos")]
        if !self.has_live_webview()
            && let Some(ns_view) = self.pending_parent_ns_view
        {
            let ns_view = ns_view as *mut std::ffi::c_void;
            if unsafe { parent_has_window(ns_view) } {
                append_log_debug("idle: retrying deferred WebView creation");
                let _ = self.try_create_webview(ns_view);
            }
        }

        // When MIDI mapping already sent targeted param patches via IPC pull (rAF)
        // skip double-drain of the change queue to avoid the race between
        // GetPendingParamChanges and idle().
        #[cfg(not(any(target_os = "ios", target_os = "android")))]
        let r_af_active = self
            .shared_state
            .ui
            .pending_param_changes_flushed_via_ipc
            .swap(false, Ordering::AcqRel);
        #[cfg(not(any(target_os = "ios", target_os = "android")))]
        let param_changes = if r_af_active {
            Vec::new()
        } else {
            drain_and_coalesce_ui_param_changes(&self.shared_state.ui.ui_param_change_queue)
        };
        #[cfg(not(any(target_os = "ios", target_os = "android")))]
        let should_push_params = param_changes.is_empty() && !r_af_active;
        #[cfg(any(target_os = "ios", target_os = "android"))]
        let should_push_params = true;

        if should_push_params {
            self.push_params();
        }

        // Push MIDI learn state if version changed
        #[cfg(not(any(target_os = "ios", target_os = "android")))]
        let events = drain_midi_cc_queue(&self.shared_state.ui.midi_cc_queue);
        let midi_learn_state_changed =
            self.shared_state.midi_learn.version() != self.last_midi_learn_version;
        if midi_learn_state_changed {
            self.push_midi_learn_state();
        }
        self.push_global_settings_if_changed();

        #[cfg(not(any(target_os = "ios", target_os = "android")))]
        push_midi_cc_batch_to_webview(&self.webview_state, &events);

        #[cfg(not(any(target_os = "ios", target_os = "android")))]
        push_param_changes_to_webview(&self.webview_state, &param_changes);
    }

    fn set_scale_factor(&mut self, factor: f64) {
        if let Ok(mut f) = self.host_scale_factor.lock() {
            *f = factor as f32;
        }
    }

    fn state_changed(&mut self) {
        if let Ok(mut cache) = self.last_sent_params_json.lock() {
            cache.clear();
        }
        self.last_midi_learn_version = u32::MAX;
        crate::global_settings::refresh_global_settings_if_modified_on_disk();
        self.last_global_settings_version
            .store(u64::MAX, Ordering::Release);
        self.push_params();
        self.push_midi_learn_state();
        self.push_global_settings_if_changed();
    }
}

fn push_global_settings_to_webview_if_changed(
    webview_state: &Arc<Mutex<WebViewContainer>>,
    last_version: &AtomicU64,
) {
    let current_version = crate::global_settings::poll_global_settings_version();
    if last_version.load(Ordering::Acquire) == current_version {
        return;
    }
    let Ok(settings) = crate::global_settings::load_global_ui_settings() else {
        return;
    };
    let Ok(json) = serde_json::to_string(&settings) else {
        return;
    };
    let escaped = json.replace('\\', "\\\\").replace('"', "\\\"");
    let script = format!(
        "if(typeof window.__czOnGlobalSettings === 'function') {{ window.__czOnGlobalSettings(\"{escaped}\"); }}"
    );
    if let Ok(container) = webview_state.lock()
        && let Some(wv) = &container.webview
    {
        let _ = wv.evaluate_script(&script);
        last_version.store(current_version, Ordering::Release);
    }
}

fn push_params_to_webview(
    webview_state: &Arc<Mutex<WebViewContainer>>,
    synth_params: &crate::runtime_state::SharedSynthParams,
    last_sent_params_json: &Mutex<String>,
) {
    let sp = synth_params.load();
    let Ok(json_str) = serde_json::to_string(sp.as_ref()) else {
        return;
    };

    {
        let mut cache = last_sent_params_json.lock().unwrap();
        if *cache == json_str {
            return;
        }
        *cache = json_str.clone();
    }

    let escaped = json_str.replace('\\', "\\\\").replace('"', "\\\"");
    let script = format!(
        "if(typeof window.__czOnParams === 'function') {{ window.__czOnParams(\"{escaped}\"); }}"
    );
    if let Ok(container) = webview_state.lock()
        && let Some(wv) = &container.webview
    {
        let _ = wv.evaluate_script(&script);
    }
}

fn apply_webview_size(
    webview_state: &Arc<Mutex<WebViewContainer>>,
    width: u32,
    height: u32,
) -> bool {
    let Ok(container) = webview_state.lock() else {
        return false;
    };
    let Some(wv) = &container.webview else {
        return true;
    };

    #[cfg(target_os = "macos")]
    {
        let native_webview = wv.webview();
        let is_attached =
            unsafe { native_webview.superview().is_some() } && native_webview.window().is_some();
        if !is_attached {
            append_log_debug(&format!(
                "skipping WebView resize to {width}x{height}: native view is not attached"
            ));
            return true;
        }
    }

    #[cfg(target_os = "linux")]
    let resize_result = wv.resize(width, height);
    #[cfg(not(target_os = "linux"))]
    let resize_result = wv.set_bounds(wry::Rect {
        position: wry::dpi::LogicalPosition::new(0, 0).into(),
        size: wry::dpi::LogicalSize::new(width, height).into(),
    });
    if let Err(error) = &resize_result {
        append_log_warn(&format!(
            "failed to resize WebView to {width}x{height}: {error}"
        ));
    }

    let _ = wv.evaluate_script(&format!(
        "window.__czHostSize = {{ width: {width}, height: {height} }}; window.dispatchEvent(new Event('resize'));"
    ));

    resize_result.is_ok()
}

#[cfg(target_os = "macos")]
const AUV2_RESIZE_HANDLE_STATE_IVAR: &str = "state";

#[cfg(target_os = "macos")]
struct AuV2ResizeHandleState {
    parent_view: usize,
    current_size: Arc<Mutex<(u32, u32)>>,
    webview_state: Arc<Mutex<WebViewContainer>>,
    drag_start_x: f64,
    drag_start_y: f64,
    drag_start_width: u32,
    drag_start_height: u32,
}

#[cfg(target_os = "macos")]
unsafe impl Send for AuV2ResizeHandleState {}
#[cfg(target_os = "macos")]
unsafe impl Sync for AuV2ResizeHandleState {}

#[cfg(target_os = "macos")]
unsafe fn is_truce_auv2_parent_view(ns_view: *mut std::ffi::c_void) -> bool {
    use cocoa::base::id;
    use std::ffi::CStr;
    use std::os::raw::c_char;

    unsafe extern "C" {
        fn object_getClassName(object: id) -> *const c_char;
    }

    let name = unsafe { object_getClassName(ns_view as id) };
    if name.is_null() {
        return false;
    }

    unsafe { CStr::from_ptr(name) }
        .to_str()
        .map(|name| name.starts_with("TruceAuFixedContainer"))
        .unwrap_or(false)
}

#[cfg(target_os = "macos")]
fn auv2_resize_handle_class() -> &'static objc::runtime::Class {
    use cocoa::foundation::NSRect;
    use objc::declare::ClassDecl;
    use objc::runtime::{BOOL, Class, Object, Sel};
    use objc::{class, sel, sel_impl};
    use std::sync::OnceLock;

    static CLASS: OnceLock<&'static Class> = OnceLock::new();
    CLASS.get_or_init(|| {
        let mut decl = ClassDecl::new("CosmoAuV2ResizeHandle", class!(NSView))
            .expect("failed to declare CosmoAuV2ResizeHandle");
        decl.add_ivar::<*mut std::ffi::c_void>(AUV2_RESIZE_HANDLE_STATE_IVAR);
        unsafe {
            decl.add_method(
                sel!(isFlipped),
                auv2_resize_handle_is_flipped as extern "C" fn(&Object, Sel) -> BOOL,
            );
            decl.add_method(
                sel!(drawRect:),
                auv2_resize_handle_draw_rect as extern "C" fn(&Object, Sel, NSRect),
            );
            decl.add_method(
                sel!(mouseDown:),
                auv2_resize_handle_mouse_down
                    as extern "C" fn(&Object, Sel, *mut objc::runtime::Object),
            );
            decl.add_method(
                sel!(mouseDragged:),
                auv2_resize_handle_mouse_dragged
                    as extern "C" fn(&Object, Sel, *mut objc::runtime::Object),
            );
            decl.add_method(
                sel!(resetCursorRects),
                auv2_resize_handle_reset_cursor_rects as extern "C" fn(&Object, Sel),
            );
            decl.register()
        }
    })
}

#[cfg(target_os = "macos")]
extern "C" fn auv2_resize_handle_is_flipped(
    _this: &objc::runtime::Object,
    _cmd: objc::runtime::Sel,
) -> objc::runtime::BOOL {
    objc::runtime::YES
}

#[cfg(target_os = "macos")]
extern "C" fn auv2_resize_handle_draw_rect(
    this: &objc::runtime::Object,
    _cmd: objc::runtime::Sel,
    _dirty_rect: cocoa::foundation::NSRect,
) {
    use cocoa::base::id;
    use cocoa::foundation::NSPoint;
    use objc::{class, msg_send, sel, sel_impl};

    unsafe {
        let bounds: cocoa::foundation::NSRect = msg_send![this, bounds];
        let color: id = msg_send![
            class!(NSColor),
            colorWithCalibratedWhite: 0.86
            alpha: 0.86
        ];
        let _: () = msg_send![color, setStroke];

        for offset in [4.5_f64, 8.5, 12.5] {
            let path: id = msg_send![class!(NSBezierPath), bezierPath];
            let _: () = msg_send![path, setLineWidth: 1.4_f64];
            let start = NSPoint {
                x: bounds.size.width - offset,
                y: bounds.size.height - 1.5,
            };
            let end = NSPoint {
                x: bounds.size.width - 1.5,
                y: bounds.size.height - offset,
            };
            let _: () = msg_send![path, moveToPoint: start];
            let _: () = msg_send![path, lineToPoint: end];
            let _: () = msg_send![path, stroke];
        }
    }
}

#[cfg(target_os = "macos")]
extern "C" fn auv2_resize_handle_reset_cursor_rects(
    this: &objc::runtime::Object,
    _cmd: objc::runtime::Sel,
) {
    use cocoa::base::id;
    use objc::{class, msg_send, sel, sel_impl};

    unsafe {
        let bounds: cocoa::foundation::NSRect = msg_send![this, bounds];
        let cursor: id = msg_send![class!(NSCursor), closedHandCursor];
        let _: () = msg_send![this, addCursorRect: bounds cursor: cursor];
    }
}

#[cfg(target_os = "macos")]
extern "C" fn auv2_resize_handle_mouse_down(
    this: &objc::runtime::Object,
    _cmd: objc::runtime::Sel,
    event: *mut objc::runtime::Object,
) {
    unsafe {
        let Some(state) = auv2_resize_handle_state(this) else {
            return;
        };
        let state = &mut *state;
        let point = screen_point_for_event(this, event);
        state.drag_start_x = point.x;
        state.drag_start_y = point.y;
        let (width, height) = state
            .current_size
            .lock()
            .map(|size| *size)
            .unwrap_or((DEFAULT_WIDTH, DEFAULT_HEIGHT));
        state.drag_start_width = width;
        state.drag_start_height = height;
    }
}

#[cfg(target_os = "macos")]
extern "C" fn auv2_resize_handle_mouse_dragged(
    this: &objc::runtime::Object,
    _cmd: objc::runtime::Sel,
    event: *mut objc::runtime::Object,
) {
    unsafe {
        let Some(state) = auv2_resize_handle_state(this) else {
            return;
        };
        let state = &mut *state;
        let point = screen_point_for_event(this, event);
        let delta_x = point.x - state.drag_start_x;
        let delta_y = state.drag_start_y - point.y;
        apply_auv2_handle_drag(state, delta_x, delta_y);
    }
}

#[cfg(target_os = "macos")]
unsafe fn auv2_resize_handle_state(
    this: &objc::runtime::Object,
) -> Option<*mut AuV2ResizeHandleState> {
    let state: *mut std::ffi::c_void = unsafe { *this.get_ivar(AUV2_RESIZE_HANDLE_STATE_IVAR) };
    if state.is_null() {
        return None;
    }
    Some(state.cast::<AuV2ResizeHandleState>())
}

#[cfg(target_os = "macos")]
unsafe fn screen_point_for_event(
    view: &objc::runtime::Object,
    event: *mut objc::runtime::Object,
) -> cocoa::foundation::NSPoint {
    use cocoa::base::{id, nil};
    use objc::{msg_send, sel, sel_impl};

    let location: cocoa::foundation::NSPoint = msg_send![event, locationInWindow];
    let window: id = msg_send![view, window];
    if window == nil {
        return location;
    }
    msg_send![window, convertPointToScreen: location]
}

#[cfg(target_os = "macos")]
fn apply_auv2_handle_drag(state: &mut AuV2ResizeHandleState, delta_x: f64, delta_y: f64) {
    let (width, height) = fit_auv2_aspect_size(
        state.drag_start_width,
        state.drag_start_height,
        delta_x,
        delta_y,
    );

    if let Ok(mut current_size) = state.current_size.lock() {
        *current_size = (width, height);
    }

    unsafe {
        resize_auv2_parent_view(state.parent_view as *mut std::ffi::c_void, width, height);
    }
    let _ = apply_webview_size(&state.webview_state, width, height);
}

#[cfg(target_os = "macos")]
unsafe fn resize_auv2_parent_view(parent_view: *mut std::ffi::c_void, width: u32, height: u32) {
    use cocoa::base::id;
    use cocoa::foundation::NSRect;
    use objc::{msg_send, sel, sel_impl};

    let parent = parent_view as id;
    let mut frame: NSRect = msg_send![parent, frame];
    let old_height = frame.size.height;
    let superview: id = msg_send![parent, superview];
    let superview_is_flipped = if superview == cocoa::base::nil {
        let parent_is_flipped: bool = msg_send![parent, isFlipped];
        parent_is_flipped
    } else {
        let superview_is_flipped: bool = msg_send![superview, isFlipped];
        superview_is_flipped
    };
    frame.origin.y = top_left_anchored_origin_y(
        frame.origin.y,
        old_height,
        height as f64,
        superview_is_flipped,
    );
    frame.size.width = width as f64;
    frame.size.height = height as f64;
    let _: () = msg_send![parent, setFrame: frame];
    let _: () = msg_send![parent, setNeedsDisplay: cocoa::base::YES];
}

#[cfg(target_os = "macos")]
fn top_left_anchored_origin_y(
    origin_y: f64,
    old_height: f64,
    new_height: f64,
    superview_is_flipped: bool,
) -> f64 {
    if superview_is_flipped {
        origin_y
    } else {
        origin_y + old_height - new_height
    }
}

#[cfg(target_os = "macos")]
fn fit_auv2_aspect_size(
    start_width: u32,
    start_height: u32,
    delta_x: f64,
    delta_y: f64,
) -> (u32, u32) {
    let aspect = DEFAULT_WIDTH as f64 / DEFAULT_HEIGHT as f64;
    let target_width = (start_width as f64 + delta_x).max(MIN_WIDTH as f64);
    let target_height = (start_height as f64 + delta_y).max(MIN_HEIGHT as f64);
    let horizontal_change = delta_x.abs() / start_width.max(1) as f64;
    let vertical_change = delta_y.abs() / start_height.max(1) as f64;

    let (mut width, mut height) = if horizontal_change >= vertical_change {
        let width = target_width;
        (width, width / aspect)
    } else {
        let height = target_height;
        (height * aspect, height)
    };

    if width < MIN_WIDTH as f64 {
        width = MIN_WIDTH as f64;
        height = width / aspect;
    }
    if height < MIN_HEIGHT as f64 {
        height = MIN_HEIGHT as f64;
        width = height * aspect;
    }

    (width.round() as u32, height.round() as u32)
}

#[cfg(all(test, target_os = "macos"))]
mod auv2_resize_tests {
    use super::*;

    fn assert_native_aspect(width: u32, height: u32) {
        assert_eq!(width * DEFAULT_HEIGHT, height * DEFAULT_WIDTH);
    }

    #[test]
    fn aspect_fit_uses_horizontal_drag_as_dominant_axis() {
        let (width, height) = fit_auv2_aspect_size(DEFAULT_WIDTH, DEFAULT_HEIGHT, 288.0, 10.0);

        assert_eq!((width, height), (1440, 1080));
        assert_native_aspect(width, height);
    }

    #[test]
    fn aspect_fit_uses_vertical_drag_as_dominant_axis() {
        let (width, height) = fit_auv2_aspect_size(DEFAULT_WIDTH, DEFAULT_HEIGHT, 10.0, 216.0);

        assert_eq!((width, height), (1440, 1080));
        assert_native_aspect(width, height);
    }

    #[test]
    fn aspect_fit_clamps_to_native_minimum_size() {
        let (width, height) = fit_auv2_aspect_size(DEFAULT_WIDTH, DEFAULT_HEIGHT, -2000.0, -2000.0);

        assert_eq!((width, height), (MIN_WIDTH, MIN_HEIGHT));
        assert_native_aspect(width, height);
    }

    #[test]
    fn aspect_fit_keeps_minimum_height_when_width_would_be_too_small() {
        let (width, height) = fit_auv2_aspect_size(480, 360, -200.0, 0.0);

        assert_eq!((width, height), (MIN_WIDTH, MIN_HEIGHT));
        assert_native_aspect(width, height);
    }

    #[test]
    fn flipped_superview_keeps_origin_y_fixed_for_top_left_anchor() {
        let origin = top_left_anchored_origin_y(120.0, 864.0, 600.0, true);

        assert_eq!(origin, 120.0);
    }

    #[test]
    fn unflipped_superview_moves_origin_y_to_keep_top_edge_fixed_when_shrinking() {
        let origin = top_left_anchored_origin_y(120.0, 864.0, 600.0, false);

        assert_eq!(origin, 384.0);
    }

    #[test]
    fn unflipped_superview_moves_origin_y_to_keep_top_edge_fixed_when_growing() {
        let origin = top_left_anchored_origin_y(120.0, 864.0, 1080.0, false);

        assert_eq!(origin, -96.0);
    }
}

#[cfg(not(any(target_os = "ios", target_os = "android")))]
fn drain_midi_cc_queue(midi_cc_queue: &MidiCcQueue) -> Vec<(u8, u8, u8)> {
    let mut events = Vec::new();
    while let Some(event) = midi_cc_queue.pop() {
        events.push(event);
    }
    events
}

#[cfg(not(any(target_os = "ios", target_os = "android")))]
fn push_midi_cc_batch_to_webview(
    webview_state: &Arc<Mutex<WebViewContainer>>,
    events: &[(u8, u8, u8)],
) {
    if events.is_empty() {
        return;
    }

    // TODO: remove this diagnostic once cross-format MIDI CC webview forwarding is verified.
    append_log_debug(&format!("flush_midi_cc_queue count={}", events.len()));

    if let Ok(container) = webview_state.lock()
        && let Some(wv) = &container.webview
    {
        let payload = serde_json::to_string(events).unwrap_or_else(|_| "[]".to_string());
        let script = format!(
            r#"if (typeof window.__czOnMidiCcBatch === 'function') {{
  window.__czOnMidiCcBatch({payload});
}} else if (typeof window.__czOnMidiCc === 'function') {{
  for (const [channel, cc, value] of {payload}) {{
    window.__czOnMidiCc(channel, cc, value);
  }}
}}"#
        );
        let _ = wv.evaluate_script(&script);
    }
}

#[cfg(not(any(target_os = "ios", target_os = "android")))]
fn push_param_changes_to_webview(
    webview_state: &Arc<Mutex<WebViewContainer>>,
    changes: &[UiParamChange],
) {
    if changes.is_empty() {
        return;
    }

    if let Ok(payload) = serde_json::to_string(changes) {
        let script = format!(
            "if(typeof window.__czOnParamChanges === 'function') {{ window.__czOnParamChanges({payload}); }}"
        );
        if let Ok(container) = webview_state.lock()
            && let Some(wv) = &container.webview
        {
            let _ = wv.evaluate_script(&script);
        }
    }
}

// ─── Screenshot (macOS) ──────────────────────────────────────────────────────

#[cfg(target_os = "macos")]
fn screenshot_webview() -> Option<(Vec<u8>, u32, u32)> {
    run_on_main(|_mtm| screenshot_webview_impl())
}

/// Create a hidden WKWebView, load the plugin UI, capture a snapshot,
/// and return RGBA pixel data. Must be called on the main thread.
#[cfg(target_os = "macos")]
fn screenshot_webview_impl() -> Option<(Vec<u8>, u32, u32)> {
    use std::sync::Arc;
    use std::sync::atomic::{AtomicBool, Ordering};

    use block2::RcBlock;
    use objc2::rc::{Allocated, Retained};
    use objc2::{AnyThread, class, msg_send, msg_send_id};
    use objc2_app_kit::{
        NSBackingStoreType, NSBitmapImageRep, NSImage, NSWindow, NSWindowStyleMask,
    };
    use objc2_foundation::{NSDate, NSPoint, NSRect, NSRunLoop, NSSize, NSString, NSURL};
    use objc2_web_kit::{WKWebView, WKWebViewConfiguration};

    let asset_source = plugin_asset_source()?;
    append_log_debug(&format!("screenshot: loading {}", asset_source.describe()));

    let frame = NSRect::new(NSPoint::new(0.0, 0.0), NSSize::new(1152.0, 864.0));

    // ── WKWebViewConfiguration ─────────────────────────────────────────────
    let config: Retained<WKWebViewConfiguration> =
        unsafe { msg_send_id![class!(WKWebViewConfiguration), new] };

    // ── Hidden NSWindow to host the WKWebView ──────────────────────────────
    let _window: Retained<NSWindow> = unsafe {
        let alloc: Allocated<NSWindow> = msg_send_id![class!(NSWindow), alloc];
        msg_send_id![
            alloc,
            initWithContentRect: frame
            styleMask: NSWindowStyleMask::Borderless
            backing: NSBackingStoreType::Buffered
            defer: false
        ]
    };

    // ── WKWebView ──────────────────────────────────────────────────────────
    let wk: Retained<WKWebView> = unsafe {
        let alloc: Allocated<WKWebView> = msg_send_id![class!(WKWebView), alloc];
        msg_send_id![alloc, initWithFrame: frame configuration: &*config]
    };

    unsafe {
        let _: () = msg_send![&*wk, setFrame: frame];
    }
    if let Some(content_view) = _window.contentView() {
        content_view.addSubview(&wk);
    }

    // ── Start local HTTP server for subresource loading ──────────────────
    use std::io::{Read, Write};
    use std::net::TcpListener;
    use std::thread;

    let listener = TcpListener::bind("127.0.0.1:0").ok()?;
    let port = listener.local_addr().ok()?.port();
    let server_assets = asset_source.clone();
    thread::spawn(move || {
        for mut stream in listener.incoming().flatten() {
            let mut buf = [0u8; 8192];
            if stream.read(&mut buf).is_ok() {
                let req = String::from_utf8_lossy(&buf);
                let path = req
                    .lines()
                    .next()
                    .and_then(|l| l.split_whitespace().nth(1))
                    .unwrap_or("/index.html");
                let response = read_web_asset(&server_assets, path);
                let (status, mime, data) = if let Some(asset) = response {
                    ("200 OK", asset.mime, asset.bytes)
                } else {
                    ("404 Not Found", "text/plain", b"404".to_vec())
                };
                let header = format!(
                    "HTTP/1.1 {status}\r\nContent-Type: {mime}\r\nContent-Length: {}\r\nAccess-Control-Allow-Origin: *\r\nConnection: close\r\n\r\n",
                    data.len()
                );
                let _ = stream.write_all(header.as_bytes());
                let _ = stream.write_all(&data);
            }
        }
    });

    // Small delay to ensure server is ready
    thread::sleep(std::time::Duration::from_millis(5));

    let url_str = format!("http://127.0.0.1:{}/index.html", port);
    let url = {
        let url_ns = NSString::from_str(&url_str);
        NSURL::URLWithString(&url_ns)
    }?;
    let request: *mut objc2::runtime::AnyObject =
        unsafe { msg_send![class!(NSURLRequest), requestWithURL: &*url] };
    unsafe {
        let _: () = msg_send![&*wk, loadRequest: request];
    }

    // ── Wait for page load ─────────────────────────────────────────────────
    let rl = NSRunLoop::mainRunLoop();
    let start = std::time::Instant::now();
    let max_wait = std::time::Duration::from_secs(15);

    loop {
        let is_loading: bool = unsafe { msg_send![&*wk, isLoading] };
        if !is_loading {
            break;
        }
        if start.elapsed() > max_wait {
            append_log_warn("screenshot: timeout waiting for page load");
            return None;
        }
        let d = NSDate::dateWithTimeIntervalSinceNow(0.05);
        rl.runUntilDate(&d);
    }

    // Extra wait for JS async rendering/layout
    let d = NSDate::dateWithTimeIntervalSinceNow(1.0);
    rl.runUntilDate(&d);

    // ── Snapshot ──────────────────────────────────────────────────────────
    let done = Arc::new(AtomicBool::new(false));
    #[allow(clippy::type_complexity)]
    let result: Arc<Mutex<Option<(Vec<u8>, u32, u32)>>> = Arc::new(Mutex::new(None));
    let done_clone = done.clone();
    let result_clone = result.clone();

    let block = RcBlock::new(
        move |snapshot_image: *mut NSImage, _error: *mut objc2_foundation::NSError| {
            if !snapshot_image.is_null() {
                let image = unsafe { &*snapshot_image };
                if let Some(tiff_data) = image.TIFFRepresentation() {
                    let bitmap =
                        NSBitmapImageRep::initWithData(NSBitmapImageRep::alloc(), &tiff_data);
                    if let Some(ref bm) = bitmap {
                        let w = bm.pixelsWide() as u32;
                        let h = bm.pixelsHigh() as u32;
                        let spp = bm.samplesPerPixel() as usize;
                        let bpr = bm.bytesPerRow() as usize;
                        let ptr = bm.bitmapData();
                        if !ptr.is_null() && w > 0 && h > 0 {
                            let total = (h as usize) * bpr;
                            let raw = unsafe { std::slice::from_raw_parts(ptr, total) };
                            let mut rgba = Vec::with_capacity((w * h * 4) as usize);
                            for y in 0..h as usize {
                                let row = y * bpr;
                                for x in 0..w as usize {
                                    let pos = row + x * spp;
                                    rgba.push(if pos < total { raw[pos] } else { 0 });
                                    rgba.push(if pos + 1 < total { raw[pos + 1] } else { 0 });
                                    rgba.push(if pos + 2 < total { raw[pos + 2] } else { 0 });
                                    rgba.push(if spp >= 4 && pos + 3 < total {
                                        raw[pos + 3]
                                    } else {
                                        255
                                    });
                                }
                            }
                            *result_clone.lock().unwrap() = Some((rgba, w, h));
                        }
                    }
                }
            }
            done_clone.store(true, Ordering::SeqCst);
        },
    );

    unsafe {
        wk.takeSnapshotWithConfiguration_completionHandler(None, &block);
    }

    let start = std::time::Instant::now();
    while !done.load(Ordering::SeqCst) {
        if start.elapsed() > max_wait {
            append_log_warn("screenshot: timeout waiting for snapshot");
            return None;
        }
        let d = NSDate::dateWithTimeIntervalSinceNow(0.05);
        rl.runUntilDate(&d);
    }

    result.lock().unwrap().take()
}

// ─── Standalone Window helper ─────────────────────────────────────────────────

#[cfg(target_os = "macos")]
struct StandaloneWindow {
    window: cocoa::base::id,
    #[allow(dead_code)]
    delegate: cocoa::base::id,
}

#[cfg(target_os = "macos")]
fn terminate_delegate_class() -> &'static objc::runtime::Class {
    use objc::{class, declare::ClassDecl, msg_send, sel, sel_impl};
    static CLASS: std::sync::OnceLock<&'static objc::runtime::Class> = std::sync::OnceLock::new();
    CLASS.get_or_init(|| {
        let mut decl = ClassDecl::new("StandaloneWindowCloseDelegate", class!(NSObject))
            .expect("failed to create delegate class");
        extern "C" fn window_should_close(
            _this: &objc::runtime::Object,
            _cmd: objc::runtime::Sel,
            _sender: *mut objc::runtime::Object,
        ) -> objc::runtime::BOOL {
            unsafe {
                let app: *mut objc::runtime::Object =
                    msg_send![class!(NSApplication), sharedApplication];
                let nil_sender: *mut objc::runtime::Object = std::ptr::null_mut();
                let _: () = msg_send![app, terminate: nil_sender];
            }
            objc::runtime::YES
        }
        unsafe {
            decl.add_method(
                sel!(windowShouldClose:),
                window_should_close
                    as extern "C" fn(
                        &objc::runtime::Object,
                        objc::runtime::Sel,
                        *mut objc::runtime::Object,
                    ) -> objc::runtime::BOOL,
            );
            decl.register()
        }
    });
    CLASS.get().unwrap()
}

#[cfg(target_os = "macos")]
impl StandaloneWindow {
    pub fn new() -> Self {
        use cocoa::base::{id, nil};
        use cocoa::foundation::{NSPoint, NSRect, NSSize};
        use objc::{class, msg_send, sel, sel_impl};

        const NS_TITLED_WINDOW_MASK: usize = 1 << 0;
        const NS_CLOSABLE_WINDOW_MASK: usize = 1 << 1;
        const NS_MINIATURIZABLE_WINDOW_MASK: usize = 1 << 2;
        const NS_RESIZABLE_WINDOW_MASK: usize = 1 << 3;
        const WINDOW_STYLE_MASK: usize = NS_TITLED_WINDOW_MASK
            | NS_CLOSABLE_WINDOW_MASK
            | NS_MINIATURIZABLE_WINDOW_MASK
            | NS_RESIZABLE_WINDOW_MASK;
        const NS_BACKING_STORE_BUFFERED: usize = 2;

        let screen: id = unsafe { msg_send![class!(NSScreen), mainScreen] };
        let screen_frame: NSRect = unsafe { msg_send![screen, frame] };
        let screen_width = screen_frame.size.width;
        let screen_height = screen_frame.size.height;

        let frame = NSRect {
            origin: NSPoint {
                x: (screen_width - DEFAULT_WIDTH as f64) / 2.0,
                y: (screen_height - DEFAULT_HEIGHT as f64) / 2.0,
            },
            size: NSSize {
                width: DEFAULT_WIDTH as f64,
                height: DEFAULT_HEIGHT as f64,
            },
        };

        let window_cls = class!(NSWindow);
        let window: id = unsafe {
            let w: id = msg_send![window_cls, alloc];
            msg_send![
                w,
                initWithContentRect: frame
                styleMask:         WINDOW_STYLE_MASK
                backing:           NS_BACKING_STORE_BUFFERED
                defer:             cocoa::base::YES
            ]
        };

        unsafe {
            let title: id =
                msg_send![class!(NSString), stringWithUTF8String: c"Cosmo PD-101".as_ptr()];
            let _: () = msg_send![window, setTitle: title];
            let _: () = msg_send![window, makeKeyAndOrderFront: nil];
        }

        let delegate = unsafe {
            let cls = terminate_delegate_class();
            let d: id = msg_send![cls, new];
            let _: () = msg_send![window, setDelegate: d];
            d
        };

        let standalone = StandaloneWindow { window, delegate };
        standalone.hide_other_windows();
        standalone
    }

    pub fn hide_other_windows(&self) {
        use cocoa::base::nil as cocoa_nil;
        use objc::{class, msg_send, sel, sel_impl};
        unsafe {
            let app: cocoa::base::id = msg_send![class!(NSApplication), sharedApplication];
            let windows: cocoa::base::id = msg_send![app, windows];
            let count: usize = msg_send![windows, count];
            for i in 0..count {
                let w: cocoa::base::id = msg_send![windows, objectAtIndex: i];
                if w != self.window && w != cocoa_nil {
                    let _: () = msg_send![w, orderOut: cocoa_nil];
                }
            }
        }
    }

    pub fn content_view(&self) -> *mut std::ffi::c_void {
        use cocoa::base::id;
        use objc::{msg_send, sel, sel_impl};
        let content_view: id = unsafe { msg_send![self.window, contentView] };
        content_view as *mut std::ffi::c_void
    }
}

#[cfg(target_os = "macos")]
unsafe impl Send for StandaloneWindow {}
#[cfg(target_os = "macos")]
unsafe impl Sync for StandaloneWindow {}

#[cfg(target_os = "macos")]
impl Drop for StandaloneWindow {
    fn drop(&mut self) {
        use objc::{msg_send, sel, sel_impl};
        unsafe {
            let _: () = msg_send![self.window, close];
        }
    }
}

#[cfg(target_os = "macos")]
fn is_main_thread() -> bool {
    use objc::{class, msg_send, sel, sel_impl};
    unsafe {
        let thread_class = class!(NSThread);
        let is_main: bool = msg_send![thread_class, isMainThread];
        is_main
    }
}

#[cfg(target_os = "macos")]
unsafe fn parent_has_window(ns_view: *mut std::ffi::c_void) -> bool {
    use cocoa::base::{id, nil};
    use objc::{msg_send, sel, sel_impl};
    let ns_view = ns_view as id;
    let existing_window: id = msg_send![ns_view, window];
    existing_window != nil
}

#[cfg(target_os = "macos")]
fn is_standalone_mode() -> bool {
    std::env::current_exe()
        .map(|p| p.to_string_lossy().contains("standalone"))
        .unwrap_or(false)
}

// ─── WebView builder ─────────────────────────────────────────────────────────

#[cfg(any(target_os = "macos", target_os = "ios", windows))]
struct NativeViewWrapper(pub *mut std::ffi::c_void);

#[cfg(windows)]
fn report_editor_error(parent: *mut std::ffi::c_void, message: &str) {
    #[link(name = "user32")]
    unsafe extern "system" {
        fn MessageBoxW(
            parent: *mut std::ffi::c_void,
            text: *const u16,
            title: *const u16,
            flags: u32,
        ) -> i32;
    }
    let title: Vec<_> = "Cosmo PD-101\0".encode_utf16().collect();
    let text: Vec<_> = message.encode_utf16().chain([0]).collect();
    // The host keeps the parent alive during open. Both buffers are NUL terminated.
    unsafe {
        MessageBoxW(parent, text.as_ptr(), title.as_ptr(), 0x10);
    }
}

#[cfg(all(target_os = "linux", feature = "linux-editor"))]
mod linux_child;
#[cfg(target_os = "linux")]
mod linux_process;
#[cfg(target_os = "linux")]
mod wire;
#[cfg(all(target_os = "linux", feature = "linux-editor"))]
pub use linux_child::run_linux_editor;

#[cfg(windows)]
impl raw_window_handle::HasWindowHandle for NativeViewWrapper {
    fn window_handle(
        &self,
    ) -> Result<raw_window_handle::WindowHandle<'_>, raw_window_handle::HandleError> {
        use raw_window_handle::{HandleError, RawWindowHandle, Win32WindowHandle, WindowHandle};
        let hwnd = std::num::NonZeroIsize::new(self.0 as isize).ok_or(HandleError::Unavailable)?;
        // The host owns the HWND for the lifetime of the attached editor.
        Ok(unsafe {
            WindowHandle::borrow_raw(RawWindowHandle::Win32(Win32WindowHandle::new(hwnd)))
        })
    }
}

#[cfg(target_os = "macos")]
impl raw_window_handle::HasWindowHandle for NativeViewWrapper {
    fn window_handle(
        &self,
    ) -> Result<raw_window_handle::WindowHandle<'_>, raw_window_handle::HandleError> {
        use core::ptr::NonNull;
        use raw_window_handle::{AppKitWindowHandle, RawWindowHandle, WindowHandle};

        let non_null = NonNull::new(self.0).expect("native view pointer is null");
        let handle = AppKitWindowHandle::new(non_null);
        Ok(unsafe { WindowHandle::borrow_raw(RawWindowHandle::AppKit(handle)) })
    }
}

#[cfg(target_os = "macos")]
impl raw_window_handle::HasDisplayHandle for NativeViewWrapper {
    fn display_handle(
        &self,
    ) -> Result<raw_window_handle::DisplayHandle<'_>, raw_window_handle::HandleError> {
        use raw_window_handle::{AppKitDisplayHandle, DisplayHandle, RawDisplayHandle};

        let handle = AppKitDisplayHandle::new();
        Ok(unsafe { DisplayHandle::borrow_raw(RawDisplayHandle::AppKit(handle)) })
    }
}

#[cfg(target_os = "ios")]
impl raw_window_handle::HasWindowHandle for NativeViewWrapper {
    fn window_handle(
        &self,
    ) -> Result<raw_window_handle::WindowHandle<'_>, raw_window_handle::HandleError> {
        use core::ptr::NonNull;
        use raw_window_handle::{RawWindowHandle, UiKitWindowHandle, WindowHandle};

        let non_null = NonNull::new(self.0).expect("native view pointer is null");
        let handle = UiKitWindowHandle::new(non_null);
        Ok(unsafe { WindowHandle::borrow_raw(RawWindowHandle::UiKit(handle)) })
    }
}

#[cfg(target_os = "ios")]
impl raw_window_handle::HasDisplayHandle for NativeViewWrapper {
    fn display_handle(
        &self,
    ) -> Result<raw_window_handle::DisplayHandle<'_>, raw_window_handle::HandleError> {
        use raw_window_handle::{DisplayHandle, RawDisplayHandle, UiKitDisplayHandle};

        let handle = UiKitDisplayHandle::new();
        Ok(unsafe { DisplayHandle::borrow_raw(RawDisplayHandle::UiKit(handle)) })
    }
}

#[cfg(any(target_os = "macos", target_os = "ios"))]
unsafe impl Send for NativeViewWrapper {}
#[cfg(any(target_os = "macos", target_os = "ios"))]
unsafe impl Sync for NativeViewWrapper {}

fn ipc_response_script(ipc_context: &IpcContext, body: &[u8]) -> Option<String> {
    let msg = serde_json::from_slice::<serde_json::Value>(body).ok()?;
    let id = msg.get("id").cloned().unwrap_or(serde_json::Value::Null);
    let method_name = msg
        .get("method")
        .and_then(|m| m.as_str())
        .unwrap_or("")
        .to_string();

    let result = serde_json::from_value::<PluginIpcEnvelope>(msg)
        .map_err(|error| format!("invalid IPC envelope: {error}"))
        .and_then(|envelope| ipc_context.invoke_envelope(&envelope))
        .and_then(|response| response.into_result().map_err(|error| error.to_string()));

    if let Err(error) = &result {
        append_log_warn(&format!("ipc error method={method_name}: {error}"));
    }

    let response = match result {
        Ok(val) => serde_json::json!({ "id": id, "result": val }),
        Err(e) => serde_json::json!({ "id": id, "error": e }),
    };

    Some(format!(
        "window.__czIpcResponse && window.__czIpcResponse({})",
        response
    ))
}

#[cfg(any(target_os = "macos", target_os = "ios", windows))]
fn create_webview_builder<'a>(
    builder: WebViewBuilder<'a>,
    asset_source: WebAssetSource,
    shared_state: Arc<PluginSharedState>,
    params: Arc<CzPluginParams>,
    webview_state: Arc<Mutex<WebViewContainer>>,
    initial_size: (u32, u32),
) -> WebViewBuilder<'a> {
    use wry::dpi;

    let webview_state_for_response = webview_state.clone();
    let params_repush_done = Arc::new(AtomicBool::new(false));
    let ipc_context = IpcContext::new(shared_state.clone(), params);

    let scheme = get_instance_scheme();
    append_log_debug(&format!("webview scheme: {scheme}"));

    let telemetry_for_protocol = shared_state.telemetry.clone();
    #[cfg(any(target_os = "macos", target_os = "ios"))]
    let builder = builder.with_data_store_identifier(webview_data_store_identifier(&scheme));
    builder
        .with_bounds(wry::Rect {
            position: dpi::LogicalPosition::new(0, 0).into(),
            size: dpi::LogicalSize::new(initial_size.0, initial_size.1).into(),
        })
        .with_custom_protocol(scheme.clone(), move |_id, request| {
            let path = request.uri().path();
            if path == "/__scope__" {
                telemetry_for_protocol.drain_latest();
                return serve_scope_buffer(&telemetry_for_protocol.scope_buffer);
            }
            serve_file(&asset_source, request)
        })
        .with_ipc_handler(move |request| {
            let body = request.body();
            let params_repush_done = params_repush_done.clone();

            if let Some(script) = ipc_response_script(&ipc_context, body.as_bytes())
                && let Ok(container) = webview_state_for_response.lock()
                    && let Some(wv) = &container.webview
                {
                    let _ = wv.evaluate_script(&script);

                    if params_repush_done
                        .compare_exchange(false, true, Ordering::AcqRel, Ordering::Acquire)
                        .is_ok()
                    {
                        let sp = shared_state.synth.synth_params.load();
                        if let Ok(json_str) = serde_json::to_string(sp.as_ref()) {
                            let escaped = json_str.replace('\\', "\\\\").replace('"', "\\\"");
                            let params_script = format!(
                                "if(typeof window.__czOnParams === 'function') {{ window.__czOnParams(\"{escaped}\"); }}"
                            );
                            let _ = wv.evaluate_script(&params_script);
                        }
                    }
            }
        })
        .with_devtools(inspector_enabled())
        .with_url(format!("{}://localhost/", scheme))
}

#[cfg(any(target_os = "macos", target_os = "ios", windows))]
fn build_webview_from_parent_view(
    parent_view: *mut std::ffi::c_void,
    asset_source: WebAssetSource,
    shared_state: Arc<PluginSharedState>,
    params: Arc<CzPluginParams>,
    webview_state: Arc<Mutex<WebViewContainer>>,
    initial_size: (u32, u32),
    log_label: &str,
) -> Option<wry::WebView> {
    // WebView2 defaults to writing beside the DAW executable, often in Program Files.
    #[cfg(windows)]
    let mut context = {
        let root = std::env::var_os("LOCALAPPDATA")
            .map(std::path::PathBuf::from)
            .unwrap_or_else(std::env::temp_dir);
        wry::WebContext::new(Some(root.join("Purr Audio/Cosmo PD-101/WebView2")))
    };
    #[cfg(windows)]
    let builder = WebViewBuilder::new_with_web_context(&mut context);
    #[cfg(not(windows))]
    let builder = WebViewBuilder::new();
    let builder = create_webview_builder(
        builder,
        asset_source,
        shared_state,
        params,
        webview_state,
        initial_size,
    );
    let parent = NativeViewWrapper(parent_view);
    match builder.build_as_child(&parent) {
        Ok(webview) => {
            append_log(&format!(
                "{log_label}: WebView created in native parent view"
            ));
            Some(webview)
        }
        Err(error) => {
            append_log_error(&format!("{log_label}: failed to create WebView: {error}"));
            None
        }
    }
}

#[cfg(target_os = "macos")]
unsafe fn build_webview_from_ns_view(
    ns_view: *mut std::ffi::c_void,
    asset_source: WebAssetSource,
    shared_state: Arc<PluginSharedState>,
    params: Arc<CzPluginParams>,
    webview_state: Arc<Mutex<WebViewContainer>>,
    initial_size: (u32, u32),
) -> (Option<wry::WebView>, Option<StandaloneWindow>) {
    unsafe {
        // ── DECISION POINT ──
        if parent_has_window(ns_view) {
            // BRANCH A: ns_view already has an associated NSWindow (DAW mode).
            // Embed webview as child of the existing window.
            append_log_debug("parent NSView has a real window — embedding as child");
            let webview = build_webview_from_parent_view(
                ns_view,
                asset_source,
                shared_state,
                params,
                webview_state,
                initial_size,
                "plugin",
            );
            (webview, None)
        } else if is_standalone_mode() {
            // BRANCH B: standalone binary — create our own window (hides baseview
            // window from truce-standalone) and embed the WebView inside it.
            append_log_debug("standalone mode — creating standalone NSWindow");
            let standalone_window = StandaloneWindow::new();
            let content_view = standalone_window.content_view();

            // Allow a tick for the NSView/NSWindow association to settle.
            let mut attempts = 0;
            while !parent_has_window(content_view) && attempts < 10 {
                std::thread::sleep(std::time::Duration::from_millis(10));
                attempts += 1;
            }

            let webview = build_webview_from_parent_view(
                content_view,
                asset_source,
                shared_state,
                params,
                webview_state,
                initial_size,
                "standalone",
            );
            (webview, Some(standalone_window))
        } else {
            // BRANCH C: no window association AND not standalone — defer.
            // idle() will retry when the host window finishes setting up.
            append_log_debug(
                "parent NSView has no window — deferring WebView creation (idle() will retry)",
            );
            (None, None)
        }
    }
}

// ─── Protocol file server ────────────────────────────────────────────────────

#[cfg(any(not(target_os = "linux"), feature = "linux-editor"))]
struct WebAssetResponse {
    mime: &'static str,
    bytes: Vec<u8>,
}

fn serve_scope_buffer(
    scope_buffer: &ScopeBuffer,
) -> wry::http::Response<std::borrow::Cow<'static, [u8]>> {
    use wry::http::Response;

    let frame = match scope_buffer.try_lock() {
        Ok(frame) => frame,
        Err(_) => {
            return Response::builder()
                .status(200)
                .header("Content-Type", "application/octet-stream")
                .header("Content-Length", "8")
                .header("Access-Control-Allow-Origin", "*")
                .body(std::borrow::Cow::Owned(vec![0u8; 8]))
                .unwrap();
        }
    };

    let linear = frame.to_linear();
    let sample_rate = frame.sample_rate();
    let hz = frame.hz();

    let mut buf = Vec::with_capacity(8 + linear.len() * 4);
    buf.extend_from_slice(&sample_rate.to_le_bytes());
    buf.extend_from_slice(&hz.to_le_bytes());
    for &s in &linear {
        buf.extend_from_slice(&s.to_le_bytes());
    }

    Response::builder()
        .status(200)
        .header("Content-Type", "application/octet-stream")
        .header("Content-Length", buf.len().to_string())
        .header("Access-Control-Allow-Origin", "*")
        .body(std::borrow::Cow::Owned(buf))
        .unwrap()
}

#[cfg(any(not(target_os = "linux"), feature = "linux-editor"))]
fn serve_file(
    asset_source: &WebAssetSource,
    request: wry::http::Request<Vec<u8>>,
) -> wry::http::Response<std::borrow::Cow<'static, [u8]>> {
    use wry::http::Response;

    let path = request.uri().path();
    append_log_debug(&format!("serve_file: {}", path));

    if let Some(asset) = read_web_asset(asset_source, path) {
        return Response::builder()
            .status(200)
            .header("Content-Type", asset.mime)
            .body(std::borrow::Cow::Owned(asset.bytes))
            .unwrap();
    }

    append_log_warn(&format!("serve_file 404: {path}"));
    Response::builder()
        .status(404)
        .body(std::borrow::Cow::Owned(
            format!("not found: {path}").into_bytes(),
        ))
        .unwrap()
}

#[cfg(any(not(target_os = "linux"), feature = "linux-editor"))]
fn read_web_asset(asset_source: &WebAssetSource, request_path: &str) -> Option<WebAssetResponse> {
    let rel = request_path.trim_start_matches('/');
    let rel = if rel.is_empty() { "index.html" } else { rel };

    match asset_source {
        #[cfg(not(target_os = "linux"))]
        WebAssetSource::Filesystem(root) => {
            let file_path = root.join(rel);
            std::fs::read(&file_path)
                .ok()
                .map(|bytes| WebAssetResponse {
                    mime: mime_from_rel_path(rel),
                    bytes,
                })
        }
        WebAssetSource::Embedded => {
            EMBEDDED_WEBVIEW_DIST
                .get_file(rel)
                .map(|file| WebAssetResponse {
                    mime: mime_from_rel_path(rel),
                    bytes: file.contents().to_vec(),
                })
        }
    }
}

#[cfg(any(not(target_os = "linux"), feature = "linux-editor"))]
fn mime_from_rel_path(path: &str) -> &'static str {
    mime_from_path(std::path::Path::new(path))
}

#[cfg(any(not(target_os = "linux"), feature = "linux-editor"))]
fn mime_from_path(path: &std::path::Path) -> &'static str {
    match path.extension().and_then(|e| e.to_str()) {
        Some("html") => "text/html; charset=utf-8",
        Some("js") | Some("mjs") => "application/javascript",
        Some("css") => "text/css",
        Some("wasm") => "application/wasm",
        Some("json") => "application/json",
        Some("svg") => "image/svg+xml",
        Some("png") => "image/png",
        Some("ico") => "image/x-icon",
        _ => "application/octet-stream",
    }
}

// ─── Plugin resource directory ────────────────────────────────────────────────

#[cfg(not(target_os = "linux"))]
fn has_embedded_web_assets() -> bool {
    EMBEDDED_WEBVIEW_DIST.get_file("index.html").is_some()
}

// Truce loads the plugin framework from outside the .appex. Check the process
// executable instead. The sandbox can stat the checkout but cannot read its UI.
#[cfg(target_os = "macos")]
fn extension_asset_source(exe: &std::path::Path) -> Option<WebAssetSource> {
    exe.ancestors()
        .any(|path| path.extension().is_some_and(|ext| ext == "appex"))
        .then_some(WebAssetSource::Embedded)
}

#[cfg(all(test, target_os = "macos"))]
#[test]
fn auv3_serves_embedded_editor_at_root() {
    let exe = std::path::Path::new("Cosmo.app/Contents/PlugIns/AUExt.appex/Contents/MacOS/AUExt");
    let source = extension_asset_source(exe).unwrap();
    assert!(matches!(source, WebAssetSource::Embedded));
    let request = wry::http::Request::builder()
        .uri("cz-test://localhost/")
        .body(Vec::new())
        .unwrap();
    let response = serve_file(&source, request);
    assert_eq!(response.status(), 200);
    assert_eq!(
        response.headers()["Content-Type"],
        "text/html; charset=utf-8"
    );
    assert!(!response.body().is_empty());
    assert!(
        extension_asset_source(std::path::Path::new(
            "Logic Pro.app/Contents/MacOS/Logic Pro"
        ))
        .is_none()
    );
}

#[cfg(not(target_os = "linux"))]
fn plugin_asset_source() -> Option<WebAssetSource> {
    #[cfg(target_os = "macos")]
    if let Ok(exe) = std::env::current_exe()
        && let Some(source) = extension_asset_source(&exe)
    {
        return Some(source);
    }

    // Returns the webview dist path relative to the repo root (for development).
    // Called by debug_gui and as a fallback for standalone.
    fn webview_dist_path() -> Option<std::path::PathBuf> {
        let manifest = env!("CARGO_MANIFEST_DIR");
        Some(std::path::Path::new(manifest).join("webview").join("dist"))
    }

    #[cfg(feature = "debug_gui")]
    {
        let dir = webview_dist_path();
        if let Some(ref d) = dir {
            append_log_debug(&format!("[debug_gui] resource_dir: {}", d.display()));
        }
        return dir.map(WebAssetSource::Filesystem);
    }

    #[cfg(not(feature = "debug_gui"))]
    {
        // 1. Bundle mode: walk up from binary inside .clap/.vst3/.component
        if let Some(bin_path) = binary_path() {
            let bundle_resources = bin_path
                .parent()
                .and_then(|p| p.parent())
                .map(|p| p.join("Resources").join("ui"));
            if let Some(ref d) = bundle_resources {
                append_log_debug(&format!("[release] trying bundle path: {}", d.display()));
                if d.exists() {
                    return Some(WebAssetSource::Filesystem(d.clone()));
                }
            }

            // 2. Standalone dev mode: look for webview dist relative to binary
            //    The binary is at target/debug/cosmo-pd101-standalone,
            //    the webview dist is at packages/cosmo-pd101-plugin/webview/dist/
            let exe_dir = bin_path.parent();
            if let Some(d) = exe_dir {
                // Check if we're in the package's target directory
                let webview_path = d.parent().and_then(|p| p.parent()).map(|p| {
                    p.join("packages")
                        .join("cosmo-pd101-plugin")
                        .join("webview")
                        .join("dist")
                });
                if let Some(ref w) = webview_path {
                    append_log_debug(&format!(
                        "[release] trying standalone path: {}",
                        w.display()
                    ));
                    if w.exists() {
                        return Some(WebAssetSource::Filesystem(w.clone()));
                    }
                }
            }
        }

        // 3. Last resort: hardcoded dev path
        let dev_path = webview_dist_path();
        if let Some(ref d) = dev_path {
            append_log_debug(&format!("[release] trying hardcoded path: {}", d.display()));
            if d.exists() {
                return Some(WebAssetSource::Filesystem(d.clone()));
            }
        }

        if has_embedded_web_assets() {
            append_log("using embedded web assets");
            return Some(WebAssetSource::Embedded);
        }

        append_log_warn("could not determine web assets");
        None
    }
}

#[cfg(not(target_os = "linux"))]
#[cfg(not(feature = "debug_gui"))]
fn binary_path() -> Option<std::path::PathBuf> {
    #[cfg(target_os = "windows")]
    {
        use std::ffi::OsString;
        use std::os::windows::ffi::OsStringExt;
        use std::ptr::null_mut;

        #[repr(C)]
        struct HINSTANCE__(isize);

        type HMODULE = *mut HINSTANCE__;
        type DWORD = u32;
        type LPCWSTR = *const u16;
        type LPWSTR = *mut u16;
        type BOOL = i32;

        const GET_MODULE_HANDLE_EX_FLAG_FROM_ADDRESS: DWORD = 0x00000004;
        const GET_MODULE_HANDLE_EX_FLAG_UNCHANGED_REFCOUNT: DWORD = 0x00000002;

        unsafe extern "system" {
            fn GetModuleHandleExW(
                dwFlags: DWORD,
                lpModuleName: LPCWSTR,
                phModule: *mut HMODULE,
            ) -> BOOL;
            fn GetModuleFileNameW(hModule: HMODULE, lpFilename: LPWSTR, nSize: DWORD) -> DWORD;
        }

        let mut module: HMODULE = null_mut();
        // SAFETY: We pass a valid function pointer address to GetModuleHandleExW
        unsafe {
            if GetModuleHandleExW(
                GET_MODULE_HANDLE_EX_FLAG_FROM_ADDRESS
                    | GET_MODULE_HANDLE_EX_FLAG_UNCHANGED_REFCOUNT,
                binary_path as *const std::ffi::c_void as LPCWSTR,
                &mut module,
            ) == 0
            {
                return None;
            }
            let mut buf = [0u16; 4096];
            let len = GetModuleFileNameW(module, buf.as_mut_ptr(), buf.len() as DWORD);
            if len == 0 {
                return None;
            }
            let s = OsString::from_wide(&buf[..len as usize]);
            Some(std::path::PathBuf::from(s))
        }
    }

    #[cfg(not(target_os = "windows"))]
    {
        use std::ffi::CStr;

        #[repr(C)]
        struct DlInfo {
            dli_fname: *const libc::c_char,
            dli_fbase: *mut libc::c_void,
            dli_sname: *const libc::c_char,
            dli_saddr: *mut libc::c_void,
        }

        unsafe extern "C" {
            fn dladdr(addr: *const libc::c_void, info: *mut DlInfo) -> libc::c_int;
        }

        let probe = binary_path as *const libc::c_void;
        let mut info = DlInfo {
            dli_fname: std::ptr::null(),
            dli_fbase: std::ptr::null_mut(),
            dli_sname: std::ptr::null(),
            dli_saddr: std::ptr::null_mut(),
        };
        let ret = unsafe { dladdr(probe, &mut info) };
        if ret == 0 || info.dli_fname.is_null() {
            return None;
        }
        let cstr = unsafe { CStr::from_ptr(info.dli_fname) };
        let s = cstr.to_str().ok()?;
        Some(std::path::PathBuf::from(s))
    }
}

#[allow(dead_code)]
pub fn inspector_enabled() -> bool {
    cfg!(feature = "debug_gui")
}

#[cfg(all(test, target_os = "linux"))]
#[test]
#[ignore = "requires X11 and built webview assets"]
fn x11_editor_renders_and_reopens() {
    use gtk::prelude::*;
    use std::time::{Duration, Instant};

    gtk::init().unwrap();
    let host = gtk::Window::new(gtk::WindowType::Toplevel);
    host.set_default_size(1024, 768);
    host.show_all();
    let window = host
        .window()
        .unwrap()
        .downcast::<gdkx11::X11Window>()
        .unwrap();
    let params = Arc::new(CzPluginParams::new());
    let _plugin = crate::CzPlugin::new(params.clone());
    let mut editor = CzEditor::new(params.shared_state().unwrap(), params);
    for attempt in 0..2 {
        assert!(editor.launch_child(window.xid()));
        assert!(editor.set_size(1024, 768));
        let rendered = editor
            .webview_state
            .lock()
            .unwrap()
            .webview
            .as_ref()
            .unwrap()
            .ready
            .clone();
        let deadline = Instant::now() + Duration::from_secs(20);
        while !rendered.load(Ordering::Acquire) {
            assert!(Instant::now() < deadline, "no visible synth controls");
            while gtk::events_pending() {
                gtk::main_iteration_do(false);
            }
            std::thread::sleep(Duration::from_millis(30));
        }
        // Exercise the binary scope path and send a note back from the
        // rendered page. A painted but disconnected editor cannot pass.
        editor
            .webview_state
            .lock()
            .unwrap()
            .webview
            .as_ref()
            .unwrap()
            .evaluate_script(
                r#"fetch('/__scope__').then(r => r.arrayBuffer()).then(data => {
                if (data.byteLength >= 8) window.ipc.postMessage(JSON.stringify({
                    id: 2000000000, method: 'noteOn', payload: { note: 63, velocity: 0.5 }
                }));
            })"#,
            )
            .unwrap();
        let deadline = Instant::now() + Duration::from_secs(10);
        loop {
            if let Some(cosmo_synth_engine::processor::CosmoInputEvent::NoteOn {
                note: 63, ..
            }) = editor.shared_state.ui.ui_input_queue.pop()
            {
                break;
            }
            assert!(Instant::now() < deadline, "scope/keyboard IPC failed");
            std::thread::sleep(Duration::from_millis(10));
        }

        // Verify that focusing an editable input transfers X11 input focus
        // away from the host window to the embedded child editor window.
        let xlib = x11_dl::xlib::Xlib::open().unwrap();
        let x11_display = gtk::gdk::Display::default()
            .unwrap()
            .downcast::<gdkx11::X11Display>()
            .unwrap();
        let xdisplay = unsafe { gdkx11::ffi::gdk_x11_display_get_xdisplay(x11_display.as_ptr()) };
        let host_xid = window.xid();
        unsafe {
            (xlib.XSetInputFocus)(
                xdisplay as _,
                host_xid,
                x11_dl::xlib::RevertToParent,
                x11_dl::xlib::CurrentTime,
            );
            (xlib.XFlush)(xdisplay as _);
        }
        editor
            .webview_state
            .lock()
            .unwrap()
            .webview
            .as_ref()
            .unwrap()
            .evaluate_script(
                r#"(() => {
                    const input = document.createElement('input');
                    input.id = '__cosmo_focus_test__';
                    document.body.appendChild(input);
                    input.focus();
                })()"#,
            )
            .unwrap();
        let is_descendant_of = |mut win: x11_dl::xlib::Window, ancestor: x11_dl::xlib::Window| {
            for _ in 0..32 {
                let mut root: x11_dl::xlib::Window = 0;
                let mut parent: x11_dl::xlib::Window = 0;
                let mut children: *mut x11_dl::xlib::Window = std::ptr::null_mut();
                let mut nchildren: std::ffi::c_uint = 0;
                let ok = unsafe {
                    (xlib.XQueryTree)(
                        xdisplay as _,
                        win,
                        &mut root,
                        &mut parent,
                        &mut children,
                        &mut nchildren,
                    )
                };
                if !children.is_null() {
                    unsafe { (xlib.XFree)(children as _) };
                }
                if ok == 0 || parent == 0 || win == root {
                    return false;
                }
                if parent == ancestor {
                    return true;
                }
                win = parent;
            }
            false
        };
        let deadline = Instant::now() + Duration::from_secs(5);
        loop {
            while gtk::events_pending() {
                gtk::main_iteration_do(false);
            }
            let mut focused: x11_dl::xlib::Window = 0;
            let mut revert: std::ffi::c_int = 0;
            unsafe {
                (xlib.XGetInputFocus)(xdisplay as _, &mut focused, &mut revert);
            }
            if focused != 0
                && focused != x11_dl::xlib::PointerRoot as x11_dl::xlib::Window
                && focused != host_xid
                && is_descendant_of(focused, host_xid)
            {
                break;
            }
            assert!(
                Instant::now() < deadline,
                "focusing editable input did not move X11 focus to embedded editor (focused={focused}, host={host_xid})"
            );
            std::thread::sleep(Duration::from_millis(20));
        }
        // Verify that blurring the editable input returns X11 focus to the host window.
        editor
            .webview_state
            .lock()
            .unwrap()
            .webview
            .as_ref()
            .unwrap()
            .evaluate_script(
                r#"(() => {
                    const input = document.getElementById('__cosmo_focus_test__');
                    if (input) {
                        input.blur();
                        input.remove();
                    }
                })()"#,
            )
            .unwrap();
        let deadline = Instant::now() + Duration::from_secs(5);
        loop {
            while gtk::events_pending() {
                gtk::main_iteration_do(false);
            }
            let mut focused: x11_dl::xlib::Window = 0;
            let mut revert: std::ffi::c_int = 0;
            unsafe {
                (xlib.XGetInputFocus)(xdisplay as _, &mut focused, &mut revert);
            }
            if focused == host_xid {
                break;
            }
            assert!(
                Instant::now() < deadline,
                "blurring editable input did not return X11 focus to host window (focused={focused}, host={host_xid})"
            );
            std::thread::sleep(Duration::from_millis(20));
        }
        if attempt == 0 {
            editor
                .webview_state
                .lock()
                .unwrap()
                .webview
                .as_mut()
                .unwrap()
                .simulate_crash();
        }
        editor.close();
        assert!(!editor.has_live_webview());
    }
    host.close();
}
