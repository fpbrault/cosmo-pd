const SOFT_CLIP_THRESHOLD: f32 = 0.9;

/// Standard MIDI note → frequency conversion.
#[inline]
pub fn midi_note_to_freq(note: u8) -> f32 {
    440.0 * (2.0_f32).powf((note as f32 - 69.0) / 12.0)
}

/// Soft clip using tanh for smooth saturation.
#[inline]
pub(crate) fn soft_clip_tanh(sample: f32, drive: f32) -> f32 {
    if drive <= 0.0 {
        return sample;
    }

    let abs_sample = (sample).abs();
    if abs_sample <= SOFT_CLIP_THRESHOLD {
        return sample;
    }

    let norm = (drive).tanh();
    if norm <= 0.0 {
        return sample;
    }

    let clipped = (sample * drive).tanh() / norm;
    let blend = ((abs_sample - SOFT_CLIP_THRESHOLD) / (1.0 - SOFT_CLIP_THRESHOLD)).clamp(0.0, 1.0);
    sample + (clipped - sample) * blend
}
