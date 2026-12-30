use super::*;

pub(super) fn handle(
    _context: &IpcContext,
    req: &PluginIpcRequest,
) -> Result<PluginIpcResponse, String> {
    match req {
        PluginIpcRequest::GetGlobalSettings => {
            let settings = crate::global_settings::load_global_ui_settings()
                .map_err(|error| format!("failed to load global settings: {error}"))?;
            Ok(PluginIpcResponse::GetGlobalSettings(settings))
        }
        PluginIpcRequest::UpdateGlobalSettings(patch) => {
            let settings = crate::global_settings::update_global_ui_settings(patch.clone())
                .map_err(|error| format!("failed to persist global settings: {error}"))?;
            Ok(PluginIpcResponse::UpdateGlobalSettings(settings))
        }
        _ => unreachable!("method routed to wrong IPC domain"),
    }
}
