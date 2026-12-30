use serde::{Deserialize, Serialize};

#[cfg(feature = "specta-bindings")]
use specta::Type;

pub const DEFAULT_SCOPE_COLOR_THEME: &str = "vintage";
pub const DEFAULT_KEYBOARD_INPUT_MODE: &str = "velocity";
pub const DEFAULT_VELOCITY_CURVE: f32 = 0.0;

pub fn normalize_scope_color_theme(value: &str) -> String {
    match value {
        "classic" | "vintage" => "vintage".to_string(),
        "amber" => "amber".to_string(),
        "plasma" => "plasma".to_string(),
        "jade" => "jade".to_string(),
        _ => DEFAULT_SCOPE_COLOR_THEME.to_string(),
    }
}

pub fn normalize_keyboard_input_mode(value: &str) -> String {
    match value {
        "velocity" => "velocity".to_string(),
        "aftertouch" => "aftertouch".to_string(),
        _ => DEFAULT_KEYBOARD_INPUT_MODE.to_string(),
    }
}

pub fn normalize_velocity_curve(value: f32) -> f32 {
    if !value.is_finite() {
        return DEFAULT_VELOCITY_CURVE;
    }
    let clamped = value.clamp(-1.0, 1.0);
    if clamped.abs() < 1e-6 { 0.0 } else { clamped }
}

pub fn default_scope_color_theme() -> String {
    DEFAULT_SCOPE_COLOR_THEME.to_string()
}

pub fn default_keyboard_input_mode() -> String {
    DEFAULT_KEYBOARD_INPUT_MODE.to_string()
}

pub fn default_velocity_curve() -> f32 {
    DEFAULT_VELOCITY_CURVE
}

/// Global user preferences shared across all plugin instances.
#[derive(Serialize, Deserialize, Clone, Debug, PartialEq)]
#[cfg_attr(feature = "specta-bindings", derive(Type))]
#[serde(rename_all = "camelCase")]
pub struct GlobalSettings {
    #[serde(default = "default_scope_color_theme")]
    pub scope_color_theme: String,
    #[serde(default = "default_keyboard_input_mode")]
    pub keyboard_input_mode: String,
    #[serde(default)]
    pub pc_keyboard_overlay_visible: bool,
    #[serde(default = "default_velocity_curve")]
    pub velocity_curve: f32,
}

impl GlobalSettings {
    pub fn normalized(self) -> Self {
        Self {
            scope_color_theme: normalize_scope_color_theme(&self.scope_color_theme),
            keyboard_input_mode: normalize_keyboard_input_mode(&self.keyboard_input_mode),
            pc_keyboard_overlay_visible: self.pc_keyboard_overlay_visible,
            velocity_curve: normalize_velocity_curve(self.velocity_curve),
        }
    }

    pub fn apply_patch(&mut self, patch: GlobalSettingsPatch) -> bool {
        let mut changed = false;
        if let Some(theme) = patch.scope_color_theme {
            let normalized = normalize_scope_color_theme(&theme);
            if self.scope_color_theme != normalized {
                self.scope_color_theme = normalized;
                changed = true;
            }
        }
        if let Some(mode) = patch.keyboard_input_mode {
            let normalized = normalize_keyboard_input_mode(&mode);
            if self.keyboard_input_mode != normalized {
                self.keyboard_input_mode = normalized;
                changed = true;
            }
        }
        if let Some(visible) = patch.pc_keyboard_overlay_visible
            && self.pc_keyboard_overlay_visible != visible
        {
            self.pc_keyboard_overlay_visible = visible;
            changed = true;
        }
        if let Some(curve) = patch.velocity_curve {
            let normalized = normalize_velocity_curve(curve);
            if (self.velocity_curve - normalized).abs() > 1e-6 {
                self.velocity_curve = normalized;
                changed = true;
            }
        }
        changed
    }
}

impl Default for GlobalSettings {
    fn default() -> Self {
        Self {
            scope_color_theme: default_scope_color_theme(),
            keyboard_input_mode: default_keyboard_input_mode(),
            pc_keyboard_overlay_visible: false,
            velocity_curve: default_velocity_curve(),
        }
    }
}

/// Partial update payload for `updateGlobalSettings`.
#[derive(Serialize, Deserialize, Clone, Debug, Default, PartialEq)]
#[cfg_attr(feature = "specta-bindings", derive(Type))]
#[serde(rename_all = "camelCase")]
pub struct GlobalSettingsPatch {
    #[serde(default)]
    pub scope_color_theme: Option<String>,
    #[serde(default)]
    pub keyboard_input_mode: Option<String>,
    #[serde(default)]
    pub pc_keyboard_overlay_visible: Option<bool>,
    #[serde(default)]
    pub velocity_curve: Option<f32>,
}
