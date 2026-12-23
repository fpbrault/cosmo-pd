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

// The control gets one spare slot for the new note, so global retriggers,
// modulation and FX are identical. Its first sample is the natural continuation
// of the chord. Later samples intentionally diverge as the stolen voice fades.
fn steal_window(
    params: &SynthParams,
    rate: usize,
    limit: usize,
    spare: bool,
    offset: usize,
    velocity: f32,
) -> Vec<f32> {
    let mut proc = CosmoProcessor::new(rate as f32);
    proc.set_params(params.clone());
    proc.set_voice_limit(limit + usize::from(spare));
    for key in 0..limit as u8 {
        let note = 48 + key * 3;
        proc.note_on(note, midi_note_to_freq(note), 0.9);
    }
    let mut phrase = vec![0.; rate / 20 + offset];
    proc.process(&mut phrase);
    proc.note_on(79, midi_note_to_freq(79), velocity);
    let mut window = vec![0.; rate / 200];
    proc.process(&mut window);
    assert!(window.iter().all(|x| x.is_finite()));
    assert!(proc.steal_tails.is_empty());
    window
}

#[test]
#[ignore = "offline voice-stealing audio sweep"]
fn factory_poly_steal_sweep() {
    let mut cases = 0;
    let mut peak_step = 0.0_f32;
    let mut peak_high_pass = 0.0_f32;
    for preset in factory_bank() {
        let params: SynthParams = serde_json::from_value(preset["data"]["params"].clone()).unwrap();
        if params.poly_mode == PolyMode::Mono {
            continue;
        }
        for rate in [44100, 48000, 96000] {
            for limit in [1, 2, 4, 8] {
                for (offset, velocity) in [(0, 0.1), (37, 1.0)] {
                    let a = steal_window(&params, rate, limit, false, offset, velocity);
                    let b = steal_window(&params, rate, limit, true, offset, velocity);
                    let step = (a[0] - b[0]).abs();
                    peak_step = peak_step.max(step);
                    assert!(
                        step < 1e-5,
                        "{} {rate} Hz limit {limit} offset {offset}: {step}",
                        preset["id"]
                    );
                    // Second differences emphasize high-frequency transients.
                    // Track the first 0.25 ms before the signals diverge appreciably.
                    let mut prev = 0.;
                    let mut diff = 0.;
                    let mut energy = 0.;
                    for (x, y) in a.iter().zip(&b).take(rate / 4000) {
                        let residual = x - y;
                        let delta = residual - prev;
                        energy += (delta - diff).powi(2);
                        diff = delta;
                        prev = residual;
                    }
                    peak_high_pass = peak_high_pass.max(energy);
                    cases += 1;
                }
            }
        }
    }
    assert!(cases > 0);
    println!(
        "{cases} steals, peak extra first step {peak_step}, peak high-pass energy {peak_high_pass}"
    );
}
