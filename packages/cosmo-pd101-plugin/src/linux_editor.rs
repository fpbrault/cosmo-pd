#[cfg(target_os = "linux")]
fn main() -> Result<(), Box<dyn std::error::Error>> {
    cosmo_pd101_plugin::gui::run_linux_editor()
}

#[cfg(not(target_os = "linux"))]
fn main() {}
