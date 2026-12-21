// Only this executable owns GTK. The host supplies an X11 parent and a
// private full-duplex socket on stdin, with stdout free for toolkit messages.
use super::wire;
use super::*;
use gtk::prelude::*;
use std::collections::VecDeque;
use std::io;
use std::os::fd::AsFd;
use std::os::unix::net::UnixStream;
use std::sync::mpsc::{TryRecvError, sync_channel};
use std::time::Duration;

pub fn run_linux_editor() -> Result<(), Box<dyn std::error::Error>> {
    let mut args = std::env::args().skip(1);
    let xid = args.next().ok_or("missing parent")?.parse::<usize>()?;
    let width = args.next().ok_or("missing width")?.parse::<u32>()?;
    let height = args.next().ok_or("missing height")?.parse::<u32>()?;
    if xid == 0 {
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
    if !gtk::gdk::Display::default().is_some_and(|display| display.is::<gdkx11::X11Display>()) {
        return Err("X11 display required".into());
    }
    let parent = NativeViewWrapper(xid as *mut std::ffi::c_void);
    let scheme = get_instance_scheme();
    let origin = format!("{scheme}://localhost/");
    let allowed = origin.clone();
    let requests = Arc::new(Mutex::new(VecDeque::new()));
    let scope = requests.clone();
    let scope_socket = socket.try_clone()?;
    let view = WebViewBuilder::new()
        .with_bounds(bounds(width, height))
        .with_navigation_handler(move |url| url.starts_with(&allowed))
        .with_asynchronous_custom_protocol(scheme, move |_, request, responder| {
            if request.uri().path() == "/__scope__" {
                let mut queue = scope.lock().unwrap();
                if queue.len() < 8 && wire::send(&scope_socket, wire::SCOPE, &[]).is_ok() {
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
        "#,
        )
        .with_url(origin)
        .build_as_child(&parent)?;
    gtk::glib::timeout_add_local(Duration::from_millis(4), move || {
        for _ in 0..64 {
            let (tag, bytes) = match rx.try_recv() {
                Ok(packet) => packet,
                Err(TryRecvError::Empty) => break,
                Err(TryRecvError::Disconnected) => {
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
                    let _ = view.set_bounds(bounds(w, h));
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

fn bounds(width: u32, height: u32) -> wry::Rect {
    wry::Rect {
        position: wry::dpi::LogicalPosition::new(0, 0).into(),
        size: wry::dpi::LogicalSize::new(width, height).into(),
    }
}
