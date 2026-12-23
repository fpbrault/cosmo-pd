use super::*;
use crate::params::PolyMode;

fn factory_bank() -> Vec<serde_json::Value> {
    serde_json::from_str(include_str!(
        "../../../cosmo-pd101-plugin/src/factory_presets.json"
    ))
    .unwrap()
}

// Compare the same phrase against independent polyphonic notes at identical
// pitch. Change only the released voice's MIDI identity in the control, leaving
// env_note (key follow), frequency, modulation and FX history intact.
fn render(params: &SynthParams, rate: usize, note: u8, gap_ms: usize, control: bool) -> Vec<f32> {
    let mut proc = CosmoProcessor::new(rate as f32);
    proc.set_params(params.clone());
    let period = rate / 10;
    let gate = period - rate * gap_ms / 1000;
    let mut audio = vec![0.; period * 2 + 256];
    for (i, block) in audio.chunks_mut(period).enumerate() {
        proc.note_on(note, utils::midi_note_to_freq(note), 1.0);
        let idx = proc.find_voice_for_note(note).unwrap();
        if block.len() < gate {
            proc.process(block);
            break;
        }
        proc.process(&mut block[..gate]);
        proc.note_off(note);
        if control {
            proc.voices[idx].note = Some(note + 1 + i as u8);
        }
        proc.process(&mut block[gate..]);
    }
    audio
}

// A normal attack can be steep. Measure only the additional sample-to-sample
// change introduced by the repeated key, including the end of any forced fade.
fn peak_extra_step(actual: &[f32], reference: &[f32]) -> (usize, f32) {
    assert_eq!(actual.len(), reference.len());
    let mut peak = (0, 0.0);
    let mut previous = 0.0;
    for (i, (a, b)) in actual.iter().zip(reference).enumerate() {
        let residual = a - b;
        let step = (residual - previous).abs();
        assert!(step.is_finite());
        if step > peak.1 {
            peak = (i, step);
        }
        previous = residual;
    }
    peak
}

#[test]
fn soft_brass_retriggers_preserve_release_audio() {
    let preset = factory_bank()
        .into_iter()
        .find(|p| p["id"] == "factory-216-soft-brass")
        .unwrap();
    let params = serde_json::from_value(preset["data"]["params"].clone()).unwrap();
    for (rate, note, gap) in [(48000, 36, 60), (44100, 60, 10), (96000, 72, 0)] {
        let reference = render(&params, rate, note, gap, true);
        let audio = render(&params, rate, note, gap, false);
        let (frame, step) = peak_extra_step(&audio, &reference);
        assert!(
            audio[rate / 10 - 64..rate / 10]
                .iter()
                .any(|x| x.abs() > 0.001)
        );
        assert!(
            step < 1e-6,
            "{rate} Hz, MIDI {note}, gap {gap} ms: extra step {step} at frame {frame}"
        );
    }
}

#[test]
#[ignore = "offline factory bank audio sweep"]
fn factory_poly_retrigger_sweep() {
    let mut tested = 0;
    let mut failures = Vec::new();
    for preset in factory_bank() {
        let params: SynthParams = serde_json::from_value(preset["data"]["params"].clone()).unwrap();
        if params.poly_mode == PolyMode::Mono {
            continue;
        }
        tested += 1;
        let actual = render(&params, 48000, 48, 40, false);
        let reference = render(&params, 48000, 48, 40, true);
        let (frame, step) = peak_extra_step(&actual, &reference);
        if step >= 1e-6 {
            failures.push((preset["id"].clone(), frame, step));
        }
    }
    assert!(tested > 0);
    println!("Checked {tested} polyphonic presets");
    assert!(failures.is_empty(), "{failures:?}");
}
