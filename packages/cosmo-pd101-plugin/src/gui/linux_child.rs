// Only this executable owns GTK. The host supplies an X11 parent and a
// private full-duplex socket on stdin, with stdout free for toolkit messages.
use super::wire;
use super::*;
use gtk::prelude::*;
use std::cell::{Cell, OnceCell};
use std::collections::VecDeque;
use std::io;
use std::os::fd::AsFd;
use std::os::unix::net::UnixStream;
use std::rc::Rc;
use std::sync::mpsc::{TryRecvError, sync_channel};
use std::time::Duration;
use wry::{WebViewBuilderExtUnix, WebViewExtUnix};
use x11_dl::xlib::{
    CurrentTime, KeyPress, KeyRelease, PointerRoot, RevertToParent, Time as X11Time,
    Window as X11WindowId, XEvent, XKeyEvent, Xlib,
};

#[derive(Clone, Copy, PartialEq, Eq)]
enum FocusMode {
    None,
    Text,
    Nav,
}

pub fn run_linux_editor() -> Result<(), Box<dyn std::error::Error>> {
    let mut args = std::env::args().skip(1);
    let parent_xid = args
        .next()
        .ok_or("missing parent")?
        .parse::<X11WindowId>()?;
    let width = args.next().ok_or("missing width")?.parse::<u32>()?;
    let height = args.next().ok_or("missing height")?.parse::<u32>()?;
    if parent_xid == 0 {
        return Err("invalid parent".into());
    }
    let socket = UnixStream::from(io::stdin().as_fd().try_clone_to_owned()?);
    let reader = socket.try_clone()?;
    let (tx, rx) = sync_channel(128);
    std::thread::spawn(move || {
        while let Ok(packet) = wire::receive(&reader) {
            if tx.send(packet).is_err() {
                break;
            }
        }
    });

    gtk::init()?;
    let x11_display = gtk::gdk::Display::default()
        .and_then(|display| display.downcast::<gdkx11::X11Display>().ok())
        .ok_or("X11 display required")?;
    let xlib = Rc::new(Xlib::open()?);

    // Build a real GDK_WINDOW_TOPLEVEL GtkWindow and reparent its X11 window
    // directly into the host container. wry's build_as_child wraps a foreign
    // X11 window (GDK_WINDOW_FOREIGN), which makes GDK reject user-time updates
    // ("gdk_window_set_user_time called on non-toplevel") and leaves X11 input
    // focus on the host window in DAWs like REAPER.
    let window = gtk::Window::new(gtk::WindowType::Toplevel);
    window.set_decorated(false);
    window.set_skip_taskbar_hint(true);
    window.set_skip_pager_hint(true);
    window.set_accept_focus(true);
    window.set_default_size(width.max(1) as i32, height.max(1) as i32);

    let vbox = gtk::Box::new(gtk::Orientation::Vertical, 0);
    window.add(&vbox);

    let scheme = get_instance_scheme();
    let origin = format!("{scheme}://localhost/");
    let allowed = origin.clone();
    let requests = Arc::new(Mutex::new(VecDeque::new()));
    let scope = requests.clone();
    let scope_socket = socket.try_clone()?;
    let webview_slot: Rc<OnceCell<gtk::Widget>> = Rc::new(OnceCell::new());
    let focus_mode = Rc::new(Cell::new(FocusMode::None));
    let host_focus_xid = Rc::new(Cell::new(None::<X11WindowId>));
    let ipc_webview = webview_slot.clone();
    let ipc_focus_mode = focus_mode.clone();
    let ipc_host_focus = host_focus_xid.clone();
    let ipc_xlib = xlib.clone();
    let ipc_display = x11_display.clone();
    let ipc_window = window.clone();

    let view = WebViewBuilder::new()
        .with_navigation_handler(move |url| url.starts_with(&allowed))
        .with_asynchronous_custom_protocol(scheme, move |_, request, responder| {
            if request.uri().path() == "/__scope__" {
                let query = request.uri().query().unwrap_or("").as_bytes();
                let mut queue = scope.lock().unwrap();
                if queue.len() < 8 && wire::send(&scope_socket, wire::SCOPE, query).is_ok() {
                    queue.push_back(responder);
                } else {
                    drop(queue);
                    responder.respond(wry::http::Response::new(vec![0u8; 8]));
                }
            } else {
                responder.respond(serve_file(&WebAssetSource::Embedded, request));
            }
        })
        .with_ipc_handler(move |request| {
            let body = request.body();
            if body == "__cosmo_ready__" {
                let _ = wire::send(&socket, wire::READY, &[]);
            } else if body == "__cosmo_focus_text__" || body == "__cosmo_focus__" {
                ipc_focus_mode.set(FocusMode::Text);
                if let Some(widget) = ipc_webview.get() {
                    focus_editor_window(
                        &ipc_xlib,
                        &ipc_display,
                        &ipc_window,
                        widget,
                        &ipc_host_focus,
                        parent_xid,
                    );
                }
            } else if body == "__cosmo_focus_nav__" {
                ipc_focus_mode.set(FocusMode::Nav);
                if let Some(widget) = ipc_webview.get() {
                    focus_editor_window(
                        &ipc_xlib,
                        &ipc_display,
                        &ipc_window,
                        widget,
                        &ipc_host_focus,
                        parent_xid,
                    );
                }
            } else if body == "__cosmo_blur__" {
                ipc_focus_mode.set(FocusMode::None);
                release_editor_focus(
                    &ipc_xlib,
                    &ipc_display,
                    &ipc_window,
                    &ipc_host_focus,
                    parent_xid,
                );
            } else {
                let _ = wire::send(&socket, wire::IPC, body.as_bytes());
            }
        })
        .with_initialization_script(
            r#"
            window.addEventListener('DOMContentLoaded', () => {
              const check = () => {
                if (typeof window.__czIpcResponse === 'function' &&
                    Array.from(document.querySelectorAll('button')).some(b => b.offsetWidth > 0)) {
                  window.ipc.postMessage('__cosmo_ready__');
                } else setTimeout(check, 100);
              };
              check();
            }, {once:true});

            // Only claim X11 keyboard focus while a text-editable field or
            // keyboard-navigable preset listbox is active, and return focus to
            // the host DAW as soon as editing/browsing ends so host shortcuts
            // like Space remain responsive during normal synth tweaking.
            const editableSelector =
              'input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="file"]):not([type="color"]), textarea, [contenteditable="true"]';
            const navSelector = '[role="listbox"][data-preset-browser="true"]';
            const modeForNode = (node) => {
              if (!(node instanceof Element)) return 'none';
              if (node.closest(editableSelector)) return 'text';
              if (node.closest(navSelector)) return 'nav';
              return 'none';
            };
            let currentMode = 'none';
            let trackedEl = null;
            const observer = new MutationObserver(() => {
              if (currentMode !== 'none' && (!trackedEl || !trackedEl.isConnected)) {
                syncFocus();
              }
            });
            const applyMode = (nextMode, target, force) => {
              if (nextMode === 'none') {
                observer.disconnect();
                trackedEl = null;
              } else {
                const candidate = target instanceof Element ? target : document.activeElement;
                trackedEl =
                  nextMode === 'nav' && candidate instanceof Element
                    ? (candidate.closest(navSelector) ?? candidate)
                    : candidate;
                if (document.body) {
                  observer.observe(document.body, { childList: true, subtree: true });
                }
              }
              if (!force && nextMode === currentMode) return;
              currentMode = nextMode;
              if (nextMode === 'text') {
                window.ipc.postMessage('__cosmo_focus_text__');
              } else if (nextMode === 'nav') {
                window.ipc.postMessage('__cosmo_focus_nav__');
              } else {
                window.ipc.postMessage('__cosmo_blur__');
              }
            };
            const syncFocus = (keepOpenNav = true) => {
              const active = document.activeElement;
              const activeMode = modeForNode(active);
              if (activeMode !== 'none') {
                applyMode(activeMode, active, false);
                return;
              }
              // Virtualized preset lists unmount scrolled-out rows, resetting
              // activeElement to document.body while the listbox itself stays open.
              if (
                keepOpenNav &&
                currentMode === 'nav' &&
                trackedEl &&
                trackedEl.isConnected &&
                (!active || active === document.body)
              ) {
                return;
              }
              applyMode('none', null, false);
            };
            window.addEventListener('focusin', (event) => {
              const mode = modeForNode(event.target);
              if (mode !== 'none') {
                applyMode(mode, event.target, true);
              } else if (currentMode !== 'none') {
                setTimeout(() => syncFocus(false), 0);
              }
            }, true);
            window.addEventListener('focusout', () => {
              if (currentMode !== 'none') setTimeout(() => syncFocus(true), 0);
            }, true);
            window.addEventListener('pointerdown', (event) => {
              const mode = modeForNode(event.target);
              if (mode !== 'none') {
                applyMode(mode, event.target, true);
              } else if (currentMode !== 'none') {
                // Controls that preventDefault on pointerdown (e.g. knobs) can
                // leave document.activeElement stuck on the previous input.
                if (
                  !(event.target instanceof Element && event.target.closest('button, a, select, label')) &&
                  document.activeElement instanceof HTMLElement
                ) {
                  document.activeElement.blur();
                }
                setTimeout(() => syncFocus(false), 0);
              }
            }, true);
            window.addEventListener('click', (event) => {
              if (currentMode !== 'none' && modeForNode(event.target) === 'none') {
                setTimeout(() => syncFocus(false), 0);
              }
            }, true);
            window.addEventListener('keydown', (event) => {
              if (currentMode !== 'none' && (event.key === 'Enter' || event.key === 'Escape')) {
                setTimeout(() => syncFocus(true), 0);
              }
            }, true);
        "#,
        )
        .with_url(origin)
        .build_gtk(&vbox)?;

    let webview = view.webview();
    let _ = webview_slot.set(webview.clone().upcast());

    // While browsing a preset listbox (not typing in a text field), forward
    // Space to the host DAW so transport Play/Stop works alongside arrow keys.
    webview.connect_key_press_event({
        let xlib = xlib.clone();
        let x11_display = x11_display.clone();
        let focus_mode = focus_mode.clone();
        let host_focus_xid = host_focus_xid.clone();
        move |_, event| {
            if focus_mode.get() == FocusMode::Nav
                && event.keyval() == gtk::gdk::keys::constants::space
            {
                let target =
                    validated_host_target(&xlib, &x11_display, &host_focus_xid, parent_xid);
                forward_key_to_host(&xlib, &x11_display, target, event, KeyPress);
                return gtk::glib::Propagation::Stop;
            }
            gtk::glib::Propagation::Proceed
        }
    });
    webview.connect_key_release_event({
        let xlib = xlib.clone();
        let x11_display = x11_display.clone();
        let focus_mode = focus_mode.clone();
        let host_focus_xid = host_focus_xid.clone();
        move |_, event| {
            if focus_mode.get() == FocusMode::Nav
                && event.keyval() == gtk::gdk::keys::constants::space
            {
                let target =
                    validated_host_target(&xlib, &x11_display, &host_focus_xid, parent_xid);
                forward_key_to_host(&xlib, &x11_display, target, event, KeyRelease);
                return gtk::glib::Propagation::Stop;
            }
            gtk::glib::Propagation::Proceed
        }
    });

    // Realize while unmapped, reparent into the host X11 container, then show
    // so the window manager never treats the child as a floating toplevel.
    window.realize();
    let gdk_window = window
        .window()
        .ok_or("missing GDK window")?
        .downcast::<gdkx11::X11Window>()
        .map_err(|_| "X11 window required")?;
    let child_xid = gdk_window.xid();
    let xdisplay = unsafe { gdkx11::ffi::gdk_x11_display_get_xdisplay(x11_display.as_ptr()) };
    x11_display.error_trap_push();
    unsafe {
        (xlib.XReparentWindow)(xdisplay as _, child_xid, parent_xid, 0, 0);
        (xlib.XFlush)(xdisplay as _);
    }
    if x11_display.error_trap_pop() != 0 {
        return Err("failed to reparent editor window".into());
    }

    window.show_all();
    resize_editor_window(&window, width, height);

    gtk::glib::timeout_add_local(Duration::from_millis(4), move || {
        for _ in 0..64 {
            let (tag, bytes) = match rx.try_recv() {
                Ok(packet) => packet,
                Err(TryRecvError::Empty) => break,
                Err(TryRecvError::Disconnected) => {
                    release_editor_focus(&xlib, &x11_display, &window, &host_focus_xid, parent_xid);
                    window.close();
                    gtk::main_quit();
                    return gtk::glib::ControlFlow::Break;
                }
            };
            match tag {
                wire::SCRIPT => {
                    if let Ok(script) = std::str::from_utf8(&bytes) {
                        let _ = view.evaluate_script(script);
                    }
                }
                wire::SIZE if bytes.len() == 8 => {
                    let w = u32::from_le_bytes(bytes[..4].try_into().unwrap());
                    let h = u32::from_le_bytes(bytes[4..].try_into().unwrap());
                    resize_editor_window(&window, w, h);
                }
                wire::SCOPE => {
                    let next = requests.lock().unwrap().pop_front();
                    if let Some(responder) = next {
                        responder.respond(
                            wry::http::Response::builder()
                                .header("Content-Type", "application/octet-stream")
                                .header("Content-Length", bytes.len().to_string())
                                .body(bytes)
                                .unwrap(),
                        );
                    }
                }
                _ => {}
            }
        }
        gtk::glib::ControlFlow::Continue
    });
    gtk::main();
    Ok(())
}

fn toplevel_ancestor(
    xlib: &Xlib,
    xdisplay: *mut x11_dl::xlib::Display,
    mut current: X11WindowId,
) -> Option<X11WindowId> {
    for _ in 0..64 {
        let mut root: X11WindowId = 0;
        let mut parent: X11WindowId = 0;
        let mut children: *mut X11WindowId = std::ptr::null_mut();
        let mut nchildren: std::ffi::c_uint = 0;
        let ok = unsafe {
            (xlib.XQueryTree)(
                xdisplay,
                current,
                &mut root,
                &mut parent,
                &mut children,
                &mut nchildren,
            )
        };
        if !children.is_null() {
            unsafe { (xlib.XFree)(children as _) };
        }
        if ok == 0 || current == root {
            return None;
        }
        if parent == root {
            return Some(current);
        }
        current = parent;
    }
    None
}

fn window_belongs_to_host(
    xlib: &Xlib,
    x11_display: &gdkx11::X11Display,
    candidate: X11WindowId,
    parent_xid: X11WindowId,
) -> bool {
    if candidate == 0 || candidate == PointerRoot as X11WindowId {
        return false;
    }
    if candidate == parent_xid {
        return true;
    }
    let xdisplay = unsafe { gdkx11::ffi::gdk_x11_display_get_xdisplay(x11_display.as_ptr()) };
    x11_display.error_trap_push();
    let host_top = toplevel_ancestor(xlib, xdisplay as _, parent_xid);
    let cand_top = toplevel_ancestor(xlib, xdisplay as _, candidate);
    let err = x11_display.error_trap_pop();
    err == 0 && host_top.is_some() && host_top == cand_top
}

fn validated_host_target(
    xlib: &Xlib,
    x11_display: &gdkx11::X11Display,
    host_focus_xid: &Cell<Option<X11WindowId>>,
    parent_xid: X11WindowId,
) -> X11WindowId {
    if let Some(saved) = host_focus_xid.get() {
        if window_belongs_to_host(xlib, x11_display, saved, parent_xid) {
            return saved;
        }
        host_focus_xid.set(None);
    }
    parent_xid
}

fn focus_editor_window(
    xlib: &Xlib,
    x11_display: &gdkx11::X11Display,
    window: &gtk::Window,
    webview: &gtk::Widget,
    host_focus_xid: &Cell<Option<X11WindowId>>,
    parent_xid: X11WindowId,
) {
    let Some(gdk_window) = window.window() else {
        return;
    };
    if !gdk_window.is_viewable() {
        return;
    }
    let Ok(x11_window) = gdk_window.downcast::<gdkx11::X11Window>() else {
        return;
    };
    let child_xid = x11_window.xid();
    let xdisplay = unsafe { gdkx11::ffi::gdk_x11_display_get_xdisplay(x11_display.as_ptr()) };
    let mut prev_focus: X11WindowId = 0;
    let mut revert: std::ffi::c_int = 0;
    unsafe {
        (xlib.XGetInputFocus)(xdisplay as _, &mut prev_focus, &mut revert);
    }
    if prev_focus == child_xid {
        webview.grab_focus();
        return;
    }
    let focus_is_unowned = prev_focus == 0 || prev_focus == PointerRoot as X11WindowId;
    if !focus_is_unowned {
        // Never steal focus from an unrelated application or save its window ID.
        if !window_belongs_to_host(xlib, x11_display, prev_focus, parent_xid) {
            return;
        }
        host_focus_xid.set(Some(prev_focus));
    }
    webview.grab_focus();
    x11_display.error_trap_push();
    unsafe {
        (xlib.XSetInputFocus)(xdisplay as _, child_xid, RevertToParent, CurrentTime);
        (xlib.XFlush)(xdisplay as _);
    }
    x11_display.error_trap_pop_ignored();
}

fn release_editor_focus(
    xlib: &Xlib,
    x11_display: &gdkx11::X11Display,
    window: &gtk::Window,
    host_focus_xid: &Cell<Option<X11WindowId>>,
    parent_xid: X11WindowId,
) {
    let Some(gdk_window) = window.window() else {
        return;
    };
    let Ok(x11_window) = gdk_window.downcast::<gdkx11::X11Window>() else {
        return;
    };
    let child_xid = x11_window.xid();
    let xdisplay = unsafe { gdkx11::ffi::gdk_x11_display_get_xdisplay(x11_display.as_ptr()) };
    let mut current_focus: X11WindowId = 0;
    let mut revert: std::ffi::c_int = 0;
    unsafe {
        (xlib.XGetInputFocus)(xdisplay as _, &mut current_focus, &mut revert);
    }
    if current_focus != child_xid {
        return;
    }
    let target = validated_host_target(xlib, x11_display, host_focus_xid, parent_xid);
    if target != parent_xid {
        x11_display.error_trap_push();
        unsafe {
            (xlib.XSetInputFocus)(xdisplay as _, target, RevertToParent, CurrentTime);
            (xlib.XFlush)(xdisplay as _);
        }
        if x11_display.error_trap_pop() == 0 {
            return;
        }
        host_focus_xid.set(None);
    }
    x11_display.error_trap_push();
    unsafe {
        (xlib.XSetInputFocus)(xdisplay as _, parent_xid, RevertToParent, CurrentTime);
        (xlib.XFlush)(xdisplay as _);
    }
    x11_display.error_trap_pop_ignored();
}

fn forward_key_to_host(
    xlib: &Xlib,
    x11_display: &gdkx11::X11Display,
    target_xid: X11WindowId,
    event: &gtk::gdk::EventKey,
    event_type: std::ffi::c_int,
) {
    let xdisplay = unsafe { gdkx11::ffi::gdk_x11_display_get_xdisplay(x11_display.as_ptr()) };
    let root = unsafe { (xlib.XDefaultRootWindow)(xdisplay as _) };
    let mut xev: XEvent = unsafe { std::mem::zeroed() };
    xev.key = XKeyEvent {
        type_: event_type,
        serial: 0,
        send_event: 1,
        display: xdisplay as _,
        window: target_xid,
        root,
        subwindow: 0,
        time: X11Time::from(event.time()),
        x: 0,
        y: 0,
        x_root: 0,
        y_root: 0,
        state: event.state().bits() & 0xFF,
        keycode: u32::from(event.hardware_keycode()),
        same_screen: 1,
    };
    // GDK3/SWELL selects XInput2 events rather than core KeyPressMask, so
    // event_mask = 0 (NoEventMask) is required to deliver the event directly
    // to the client owning target_xid.
    x11_display.error_trap_push();
    unsafe {
        (xlib.XSendEvent)(xdisplay as _, target_xid, 0, 0, &mut xev);
        (xlib.XFlush)(xdisplay as _);
    }
    x11_display.error_trap_pop_ignored();
}

fn resize_editor_window(window: &gtk::Window, width: u32, height: u32) {
    let w = width.max(1) as i32;
    let h = height.max(1) as i32;
    window.resize(w, h);
    if let Some(gdk_window) = window.window() {
        gdk_window.move_resize(0, 0, w, h);
    }
    window.size_allocate(&gtk::Allocation::new(0, 0, w, h));
}
