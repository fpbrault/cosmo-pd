use super::wire::{self, Packet};
use super::*;
use std::io;
use std::net::Shutdown;
use std::os::fd::OwnedFd;
use std::os::unix::net::UnixStream;
use std::process::{Child, Command, Stdio};
use std::sync::mpsc::{SyncSender, sync_channel};
use std::thread::{self, JoinHandle};
use std::time::Duration;

pub(super) struct EditorProcess {
    child: Child,
    socket: UnixStream,
    output: Option<SyncSender<Packet>>,
    workers: Vec<JoinHandle<()>>,
    #[cfg(test)]
    pub ready: Arc<AtomicBool>,
}

fn executable() -> io::Result<std::path::PathBuf> {
    #[cfg(test)]
    return std::env::var_os("COSMO_TEST_EDITOR")
        .map(std::path::PathBuf::from)
        .ok_or_else(|| io::Error::new(io::ErrorKind::NotFound, "set COSMO_TEST_EDITOR"));
    #[cfg(not(test))]
    {
        let home = dirs::home_dir().ok_or(io::ErrorKind::NotFound)?;
        let local = home.join(".local/lib/cosmo-pd101/cosmo-linux-editor");
        if local.is_file() {
            return Ok(local);
        }
        Ok("/usr/lib/cosmo-pd101/cosmo-linux-editor".into())
    }
}

impl EditorProcess {
    pub(super) fn open(
        parent: u64,
        size: (u32, u32),
        shared: Arc<PluginSharedState>,
        params: Arc<CzPluginParams>,
    ) -> io::Result<Self> {
        let (socket, peer) = UnixStream::pair()?;
        let reader = socket.try_clone()?;
        let writer = socket.try_clone()?;
        // No listener or shared port. Only this child inherits the other end.
        let child = Command::new(executable()?)
            .args([parent.to_string(), size.0.to_string(), size.1.to_string()])
            .stdin(Stdio::from(OwnedFd::from(peer)))
            .env("GDK_BACKEND", "x11")
            .spawn()?;
        append_log(&format!("Cosmo editor started pid={}", child.id()));
        let (output, pending) = sync_channel::<Packet>(128);
        let ready = Arc::new(AtomicBool::new(false));
        let mut process = Self {
            child,
            socket,
            output: Some(output.clone()),
            workers: Vec::new(),
            #[cfg(test)]
            ready: ready.clone(),
        };
        process
            .workers
            .push(
                thread::Builder::new()
                    .name("cosmo-ui-send".into())
                    .spawn(move || {
                        for (tag, data) in pending {
                            if wire::send(&writer, tag, &data).is_err() {
                                break;
                            }
                        }
                        let _ = writer.shutdown(Shutdown::Both);
                    })?,
            );
        process
            .workers
            .push(
                thread::Builder::new()
                    .name("cosmo-ui-recv".into())
                    .spawn(move || {
                        let ipc = IpcContext::new(shared.clone(), params);
                        let mut first = true;
                        while let Ok((tag, data)) = wire::receive(&reader) {
                            let packet = match tag {
                                wire::SCOPE => {
                                    let query =
                                        std::str::from_utf8(&data).ok().filter(|q| !q.is_empty());
                                    (
                                        wire::SCOPE,
                                        serve_scope_v2(&shared.telemetry, query)
                                            .into_body()
                                            .into_owned(),
                                    )
                                }
                                wire::IPC => {
                                    let Some(mut script) = ipc_response_script(&ipc, &data) else {
                                        continue;
                                    };
                                    if first {
                                        first = false;
                                        let sp = shared.synth.synth_params.load();
                                        if let Ok(json) = serde_json::to_string(sp.as_ref()) {
                                            script.push_str(&format!(
                                                ";window.__czOnParams?.({})",
                                                serde_json::Value::String(json)
                                            ));
                                        }
                                    }
                                    (wire::SCRIPT, script.into_bytes())
                                }
                                wire::READY => {
                                    ready.store(true, Ordering::Release);
                                    append_log("Cosmo child editor rendered");
                                    continue;
                                }
                                _ => break,
                            };
                            if output.send(packet).is_err() {
                                break;
                            }
                        }
                        let _ = reader.shutdown(Shutdown::Both);
                    })?,
            );
        Ok(process)
    }

    #[cfg(test)]
    pub(super) fn simulate_crash(&mut self) {
        self.child.kill().unwrap();
        self.child.wait().unwrap();
    }

    pub(super) fn evaluate_script(&self, script: &str) -> io::Result<()> {
        self.enqueue(wire::SCRIPT, script.as_bytes().to_vec())
    }

    pub(super) fn resize(&self, width: u32, height: u32) -> io::Result<()> {
        self.enqueue(
            wire::SIZE,
            [width.to_le_bytes(), height.to_le_bytes()].concat(),
        )
    }

    fn enqueue(&self, kind: u8, data: Vec<u8>) -> io::Result<()> {
        self.output
            .as_ref()
            .unwrap()
            .try_send((kind, data))
            .map_err(|_| io::ErrorKind::WouldBlock.into())
    }
}

impl Drop for EditorProcess {
    fn drop(&mut self) {
        // Wake both workers before joining. No plugin thread can outlive the DLL.
        let _ = self.socket.shutdown(Shutdown::Both);
        self.output.take();
        for worker in self.workers.drain(..) {
            let _ = worker.join();
        }
        for _ in 0..15 {
            if let Ok(Some(_)) = self.child.try_wait() {
                return;
            }
            thread::sleep(Duration::from_millis(5));
        }
        let _ = self.child.kill();
        let _ = self.child.wait();
    }
}

// Keep toolkit initialization and the dialog's event loop outside the DAW,
// including when the editor itself isn't installed.
fn launch_message(error: &io::Error) -> String {
    let reason = match error.kind() {
        io::ErrorKind::NotFound => "The cosmo-linux-editor program could not be found.",
        io::ErrorKind::PermissionDenied => "Permission to run cosmo-linux-editor was denied.",
        _ => "The cosmo-linux-editor program could not start.",
    };
    format!(
        "{reason}\n\nClose your DAW and run install.sh from the complete Cosmo Linux package. If building from source, run bun run plugin:install in packages/cosmo-pd101-plugin.\n\nDetails: {error}"
    )
}

pub(super) fn report_launch_error(error: &io::Error) -> Option<Child> {
    let message = launch_message(error);
    append_log_error(&format!("Cannot start Cosmo editor: {message}"));
    let title = "Cosmo PD-101";
    for (tool, args) in [
        ("kdialog", vec!["--title", title, "--error", &message]),
        (
            "zenity",
            vec![
                "--error",
                "--no-markup",
                "--title",
                title,
                "--text",
                &message,
            ],
        ),
        ("xmessage", vec!["-center", "-title", title, &message]),
        ("notify-send", vec![title, &message]),
    ] {
        if let Ok(child) = Command::new(tool).args(args).stdin(Stdio::null()).spawn() {
            return Some(child);
        }
    }
    eprintln!("{title}: {message}");
    None
}

#[test]
fn missing_helper_explains_both_install_paths() {
    let message = launch_message(&io::ErrorKind::NotFound.into());
    assert!(message.contains("cosmo-linux-editor"));
    assert!(message.contains("install.sh"));
    assert!(message.contains("bun run plugin:install"));
    assert!(
        !launch_message(&io::ErrorKind::PermissionDenied.into()).contains("could not be found")
    );
}
