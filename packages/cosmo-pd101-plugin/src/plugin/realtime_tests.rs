use super::*;

fn process_test_block(plugin: &mut CzPluginDspState, events: &EventList) -> ProcessStatus {
    let mut left = [0.0_f32; 64];
    let mut right = [0.0_f32; 64];
    let inputs: [&[f32]; 0] = [];
    let mut outputs: [&mut [f32]; 2] = [&mut left, &mut right];
    let mut buffer = AudioBuffer::from_slices_checked(&inputs, &mut outputs, 64);
    let transport = TransportInfo::default();
    let mut output_events = EventList::default();
    let mut context = ProcessContext::new(&transport, 48_000.0, 64, &mut output_events);
    let params = plugin.test_params();
    <CzPlugin as PluginLogic>::process(plugin, params.as_ref(), &mut buffer, events, &mut context)
}

fn host_events(events: impl IntoIterator<Item = (u32, EventBody)>) -> EventList {
    let mut list = EventList::default();
    for (sample_offset, body) in events {
        list.push(Event {
            sample_offset,
            port: 0,
            body,
        });
    }
    list
}

fn note_on() -> EventBody {
    EventBody::NoteOn {
        group: 0,
        channel: 0,
        note: 60,
        velocity: 127,
    }
}

#[cfg(debug_assertions)]
#[test]
fn allocation_guard_rejects_heap_allocation() {
    use std::{hint::black_box, process::Command};

    const CHILD: &str = "COSMO_TEST_ALLOCATOR_NEGATIVE_CONTROL";
    if std::env::var_os(CHILD).is_some() {
        assert_no_alloc::assert_no_alloc(|| {
            black_box(vec![0_u8; 4096]);
        });
        return;
    }

    let result = Command::new(std::env::current_exe().unwrap())
        .args([
            "--exact",
            concat!(module_path!(), "::allocation_guard_rejects_heap_allocation")
                .split_once("::")
                .unwrap()
                .1,
        ])
        .arg("--nocapture")
        .env(CHILD, "1")
        .output()
        .unwrap();
    let stderr = String::from_utf8_lossy(&result.stderr);
    assert!(
        !result.status.success() && stderr.contains("memory allocation of 4096 bytes failed"),
        "expected the child allocator to abort, got {} with stderr: {stderr}",
        result.status
    );
}

#[cfg(debug_assertions)]
#[test]
fn midi_notes_and_telemetry_do_not_allocate() {
    with_test_data_dir(|_| {
        clear_test_global_settings();
        let mut plugin = CzPlugin::new(Arc::new(CzPluginParams::new()));
        plugin.reset(48_000.0, 64);

        let events = host_events([
            (16, note_on()),
            (
                48,
                EventBody::NoteOff {
                    group: 0,
                    channel: 0,
                    note: 60,
                    velocity: 0,
                },
            ),
        ]);

        assert_no_alloc::assert_no_alloc(|| process_test_block(&mut plugin, &events));
        assert!(
            plugin.audio.mono_output[..16]
                .iter()
                .all(|&sample| sample == 0.0)
        );
        assert!(
            plugin.audio.mono_output[16..48]
                .iter()
                .any(|&sample| sample.abs() > 1.0e-4)
        );
        assert!(plugin.shared_state.telemetry.drain_latest());
    });
}

#[cfg(debug_assertions)]
#[test]
fn automation_does_not_allocate() {
    with_test_data_dir(|_| {
        clear_test_global_settings();
        let mut plugin = CzPlugin::new(Arc::new(CzPluginParams::new()));
        plugin.reset(48_000.0, 64);
        let events = host_events([
            (0, note_on()),
            (
                32,
                EventBody::ParamChange {
                    id: CzPluginParamsParamId::Volume as u32,
                    value: 0.25,
                },
            ),
        ]);

        assert_no_alloc::assert_no_alloc(|| process_test_block(&mut plugin, &events));
        assert_eq!(plugin.audio.cached_rt_synth_params.volume, 0.25);
        assert!(plugin.shared_state.presets.session.load().is_dirty);
        let saved: crate::session_state::PluginSessionState =
            serde_json::from_slice(&session_state_bytes(&plugin.shared_state)).unwrap();
        assert_eq!(saved.synth_params.volume, 0.25);
        assert!(saved.preset_session.is_dirty);
    });
}

#[cfg(debug_assertions)]
#[test]
fn program_change_does_not_allocate() {
    with_test_data_dir(|_| {
        clear_test_global_settings();
        let mut plugin = CzPlugin::new(Arc::new(CzPluginParams::new()));
        plugin.reset(48_000.0, 64);
        let program = |program| EventBody::ProgramChange {
            group: 0,
            channel: 0,
            program,
        };
        let volume = |value| EventBody::ParamChange {
            id: CzPluginParamsParamId::Volume as u32,
            value,
        };
        let events = host_events([
            (0, program(0)),
            (8, volume(0.1)),
            (16, note_on()),
            (32, program(1)),
            (48, volume(0.25)),
        ]);
        std::thread::scope(|scope| {
            scope
                .spawn(|| {
                    assert_no_alloc::assert_no_alloc(|| process_test_block(&mut plugin, &events));
                })
                .join()
                .unwrap();
        });
        let (id, name) = crate::ffi::factory_preset_identity(1).unwrap();
        let saved: crate::session_state::PluginSessionState =
            serde_json::from_slice(&session_state_bytes(&plugin.shared_state)).unwrap();
        assert_eq!(saved.preset_session.loaded_preset_id.as_deref(), Some(id));
        assert_eq!(saved.preset_session.active_preset_name_base, name);
        assert!(saved.preset_session.is_dirty);
        assert_eq!(saved.synth_params.volume, 0.25);
        assert_eq!(plugin.audio.cached_rt_synth_params.volume, 0.25);
        assert!(
            plugin
                .audio
                .processor
                .as_ref()
                .unwrap()
                .active_notes
                .is_empty()
        );
        // Compare against a clean switch. Preset effects can produce output
        // even with no active voices.
        let mut reference = CzPlugin::new(Arc::new(CzPluginParams::new()));
        reference.reset(48_000.0, 64);
        process_test_block(
            &mut reference,
            &host_events([(32, program(1)), (48, volume(0.25))]),
        );
        assert_eq!(
            &plugin.audio.mono_output[32..64],
            &reference.audio.mono_output[32..64]
        );
        let clean = host_events([(0, program(0))]);
        assert_no_alloc::assert_no_alloc(|| process_test_block(&mut plugin, &clean));
        assert!(!plugin.shared_state.presets.session.load().is_dirty);
        assert_eq!(
            plugin.shared_state.synth.synth_params.load().volume,
            crate::ffi::factory_preset_params(0).unwrap().volume
        );
    });
}

#[test]
fn midi2_cc_reaches_the_engine_learned_target_and_editor_with_the_same_value() {
    with_test_data_dir(|_| {
        clear_test_global_settings();
        let params = Arc::new(CzPluginParams::new());
        let mut plugin = CzPlugin::new(params.clone());
        plugin.reset(48_000.0, 64);
        plugin
            .shared_state
            .midi_learn
            .replace_bindings_for_test(vec![MidiLearnBinding {
                param_key: "macro1".into(),
                channel: 2,
                cc: 1,
            }]);
        let cc2 = |cc, value| EventBody::ControlChange2 {
            group: 0,
            channel: 2,
            cc,
            value,
        };
        for (value, expected) in [
            (0, 0),
            (0x7fff_ffff, 63),
            (0x8000_0000, 64),
            (u32::MAX, 127),
        ] {
            let events = host_events([(16, cc2(1, value))]);
            #[cfg(debug_assertions)]
            assert_no_alloc::assert_no_alloc(|| process_test_block(&mut plugin, &events));
            #[cfg(not(debug_assertions))]
            process_test_block(&mut plugin, &events);
            assert_eq!(
                plugin.shared_state.ui.midi_cc_queue.pop(),
                Some((2, 1, expected))
            );
            let normalized = f32::from(expected) / 127.0;
            assert_eq!(
                plugin.audio.processor.as_ref().unwrap().mod_wheel,
                normalized
            );
            assert_eq!(params.macro1.value(), normalized);
            assert_eq!(
                plugin.shared_state.synth.synth_params.load().macro1,
                normalized
            );
        }

        // An invalid CC number cannot alias a real controller or bind a target.
        plugin.shared_state.midi_learn.set_learn_mode(true);
        plugin
            .shared_state
            .midi_learn
            .set_pending_param_key(Some("macro2".into()));
        plugin.handle_host_event(&cc2(129, 0));
        assert!(plugin.shared_state.ui.midi_cc_queue.is_empty());
        assert!(!plugin.shared_state.midi_learn.has_capture());
        assert_eq!(plugin.audio.processor.as_ref().unwrap().mod_wheel, 1.0);
    });
}

#[test]
fn midi_learn_defers_settings_until_worker_runs() {
    use crate::global_settings::{PluginGlobalSettings, get_global_settings_path};

    with_test_data_dir(|_| {
        clear_test_global_settings();
        let mut plugin = CzPlugin::new(Arc::new(CzPluginParams::new()));
        plugin.reset(48_000.0, 64);
        let midi_learn = &plugin.shared_state.midi_learn;
        midi_learn.set_learn_mode(true);
        midi_learn.set_pending_param_key(Some("macro1".to_owned()));

        let settings_path = get_global_settings_path();
        let before = fs::read(&settings_path).unwrap();
        let events = host_events([(
            16,
            EventBody::ControlChange {
                group: 0,
                channel: 0,
                cc: 74,
                value: 64,
            },
        )]);
        #[cfg(debug_assertions)]
        assert_no_alloc::assert_no_alloc(|| process_test_block(&mut plugin, &events));
        #[cfg(not(debug_assertions))]
        process_test_block(&mut plugin, &events);
        assert!((plugin.audio.cached_rt_synth_params.macro1 - 64.0 / 127.0).abs() < 1e-6);

        assert_eq!(fs::read(&settings_path).unwrap(), before);
        assert!(plugin.shared_state.midi_learn.has_capture());
        assert!(
            !plugin
                .shared_state
                .midi_learn
                .capture_pending_binding(1, 22)
        );
        PublishStateSnapshot.run(plugin.test_params().as_ref());
        assert!(!plugin.shared_state.midi_learn.has_capture());
        let after = fs::read(settings_path).unwrap();
        assert_ne!(before, after);
        let settings: PluginGlobalSettings = serde_json::from_slice(&after).unwrap();
        assert!(settings.midi_learn_bindings.iter().any(|binding| {
            binding.param_key == "macro1" && binding.channel == 0 && binding.cc == 74
        }));
        clear_test_global_settings();
    });
}

#[cfg(debug_assertions)]
#[test]
fn dense_automation_preserves_note_off_without_allocating() {
    with_test_data_dir(|_| {
        clear_test_global_settings();
        let mut plugin = CzPlugin::new(Arc::new(CzPluginParams::new()));
        plugin.reset(48_000.0, 64);
        let changes = (0..256).map(|i| {
            (
                1 + i / 5,
                EventBody::ParamChange {
                    id: CzPluginParamsParamId::Volume as u32,
                    value: i as f64 / 255.0,
                },
            )
        });
        let events = host_events(std::iter::once((0, note_on())).chain(changes).chain([(
            62,
            EventBody::NoteOff {
                group: 0,
                channel: 0,
                note: 60,
                velocity: 0,
            },
        )]));
        std::thread::scope(|scope| {
            scope
                .spawn(|| {
                    assert_no_alloc::assert_no_alloc(|| process_test_block(&mut plugin, &events))
                })
                .join()
                .unwrap();
        });
        assert!(
            plugin
                .audio
                .processor
                .as_ref()
                .unwrap()
                .active_notes
                .is_empty()
        );
        assert_eq!(plugin.shared_state.synth.synth_params.load().volume, 1.0);
        assert_eq!(
            drain_and_coalesce_ui_param_changes(&plugin.shared_state.ui.ui_param_change_queue),
            vec![UiParamChange::Scalar {
                key: "volume".into(),
                value: 1.0
            }]
        );
        assert!(plugin.audio.mono_output.iter().any(|v| v.abs() > 1e-5));
    });
}

#[test]
fn scheduled_volume_change_is_sample_accurate_and_instance_local() {
    with_test_data_dir(|_| {
        clear_test_global_settings();
        let mut automated = CzPlugin::new(Arc::new(CzPluginParams::new()));
        let mut reference = CzPlugin::new(Arc::new(CzPluginParams::new()));
        for plugin in [&mut automated, &mut reference] {
            plugin.reset(48_000.0, 64);
        }
        let initial = automated.audio.cached_rt_synth_params.volume;
        automated.test_params().volume.set_value(0.0);
        let events = host_events([
            (0, note_on()),
            (
                32,
                EventBody::ParamChange {
                    id: CzPluginParamsParamId::Volume as u32,
                    value: 0.0,
                },
            ),
        ]);
        process_test_block(&mut automated, &events);
        process_test_block(&mut reference, &host_events([(0, note_on())]));
        assert_eq!(
            &automated.audio.mono_output[..32],
            &reference.audio.mono_output[..32]
        );
        assert!(
            reference.audio.mono_output[32..]
                .iter()
                .any(|v| v.abs() > 1e-5)
        );
        assert!(automated.audio.mono_output[32..].iter().all(|v| *v == 0.0));
        assert_eq!(
            reference.shared_state.synth.synth_params.load().volume,
            initial
        );
        assert_eq!(automated.shared_state.synth.synth_params.load().volume, 0.0);
        let restored = reference.save_state();
        // Inspect the patch before Truce reapplies its own host envelope.
        <CzPlugin as PluginLogic>::load_state(&mut automated, &restored).unwrap();
        assert_eq!(
            automated.shared_state.synth.synth_params.load().volume,
            initial
        );
        assert_eq!(
            automated.shared_state.presets.session.load().is_dirty,
            reference.shared_state.presets.session.load().is_dirty
        );
    });
}

#[cfg(debug_assertions)]
#[test]
fn mapped_cc_drives_multiple_targets_on_a_fresh_render_thread() {
    with_test_data_dir(|_| {
        clear_test_global_settings();
        let params = Arc::new(CzPluginParams::new());
        let mut plugin = CzPlugin::new(params.clone());
        plugin.reset(48_000.0, 64);
        let mut patch = plugin.audio.cached_rt_synth_params.clone();
        patch.line1.algo = cosmo_synth_engine::params::Algo::Bend;
        plugin.apply_preset_state(&params, None, None, patch, false);
        plugin.shared_state.midi_learn.replace_bindings_for_test(
            ["macro1", "line1AlgoControl2", "lfoSymmetry", "lineOctave"]
                .into_iter()
                .map(|key| MidiLearnBinding {
                    param_key: key.into(),
                    channel: -1,
                    cc: 74,
                })
                .collect(),
        );
        let events = host_events([
            (0, note_on()),
            (
                24,
                EventBody::ControlChange {
                    group: 0,
                    channel: 2,
                    cc: 74,
                    value: 127,
                },
            ),
        ]);
        std::thread::scope(|scope| {
            scope
                .spawn(|| {
                    assert_no_alloc::assert_no_alloc(|| process_test_block(&mut plugin, &events))
                })
                .join()
                .unwrap();
        });
        let saved = plugin.shared_state.synth.synth_params.load_full();
        assert_eq!(saved.macro1, 1.0);
        assert_eq!(params.macro1.value(), 1.0);
        assert_eq!(saved.line1.octave, 2.0);
        assert_eq!(
            saved.lfo.symmetry,
            plugin.audio.processor.as_ref().unwrap().params.lfo.symmetry
        );
        assert!(saved.line1.algo_controls_a.iter().flatten().any(|v| v.id
            == cosmo_synth_engine::params::AlgoControlId::BendBias
            && v.value == 1.0));
    });
}

#[test]
fn editor_params_keep_human_envelopes_across_render_and_restore() {
    use cosmo_pd101_bridge_types::PluginIpcEnvelope;
    use cosmo_synth_engine::envelope_map::{EnvelopeKind, raw_level_to_human, raw_rate_to_human};
    with_test_data_dir(|_| {
        clear_test_global_settings();
        let mut plugin = CzPlugin::new(Arc::new(CzPluginParams::new()));
        plugin.reset(48_000.0, 64);
        let ipc = crate::ipc::IpcContext::new(plugin.shared_state.clone(), plugin.test_params());
        let mut patch = SynthParams {
            volume: 0.42,
            ..Default::default()
        };
        // Convert default raw CZ envelopes to human [0..99] units, matching what
        // the WebView editor sends over SetParams.
        for (kind, env) in [
            (EnvelopeKind::Dco, &mut patch.line1.dco_env),
            (EnvelopeKind::Dcw, &mut patch.line1.dcw_env),
            (EnvelopeKind::Dca, &mut patch.line1.dca_env),
            (EnvelopeKind::Dco, &mut patch.line2.dco_env),
            (EnvelopeKind::Dcw, &mut patch.line2.dcw_env),
            (EnvelopeKind::Dca, &mut patch.line2.dca_env),
        ] {
            for step in &mut env.steps {
                step.level = raw_level_to_human(kind, step.level);
                step.rate = raw_rate_to_human(kind, step.rate);
            }
        }
        patch.line1.dcw_env.steps[0].level = 99;
        ipc.invoke_envelope(&PluginIpcEnvelope {
            id: 0,
            request: PluginIpcRequest::SetParams(Box::new(patch)),
        })
        .unwrap();
        let events = host_events([(0, note_on())]);
        process_test_block(&mut plugin, &events);

        // The editor and saved state use human units. Only the private render
        // copies use raw CZ values, including after the host restores a session.
        let check = |plugin: &CzPluginDspState| {
            let current = plugin.shared_state.synth.synth_params.load();
            assert_eq!(current.volume, 0.42);
            assert_eq!(current.line1.dcw_env.steps[0].level, 99);
            let processor = plugin.audio.processor.as_ref().unwrap();
            assert_eq!(processor.params.volume, 0.42);
            assert_eq!(processor.params.line1.dcw_env.steps[0].level, 127);
            assert_eq!(
                plugin.audio.cached_rt_synth_params.line1.dcw_env.steps[0].level,
                127
            );
        };
        check(&plugin);
        let saved = plugin.save_state();
        let mut restored = CzPlugin::new(Arc::new(CzPluginParams::new()));
        restored.reset(48_000.0, 64);
        let (ids, values) = plugin.test_params().collect_values();
        restored
            .test_params()
            .restore_values(&ids.into_iter().zip(values).collect::<Vec<_>>());
        restored.load_state(&saved).unwrap();
        process_test_block(&mut restored, &events);
        check(&restored);
        assert!(
            plugin
                .audio
                .mono_output
                .iter()
                .any(|sample| sample.abs() > 1e-5)
        );
        assert_eq!(plugin.audio.mono_output, restored.audio.mono_output);
    });
}

#[cfg(debug_assertions)]
#[test]
fn editor_load_and_coalesced_edits_do_not_allocate_in_process() {
    use cosmo_pd101_bridge_types::{LoadPresetPayload, PluginIpcEnvelope};
    with_test_data_dir(|_| {
        clear_test_global_settings();
        let params = Arc::new(CzPluginParams::new());
        let mut plugin = CzPlugin::new(Arc::clone(&params));
        plugin.reset(48_000.0, 64);
        let ipc = crate::ipc::IpcContext::new(Arc::clone(&plugin.shared_state), params);
        let send = |request| {
            ipc.invoke_envelope(&PluginIpcEnvelope { id: 0, request })
                .unwrap()
        };
        let (id, name) = crate::ffi::factory_preset_identity(0).unwrap();
        let load = || {
            send(PluginIpcRequest::LoadPreset(LoadPresetPayload {
                preset_id: id.to_owned(),
            }))
        };
        let empty = EventList::default();
        let note = host_events([(0, note_on())]);
        process_test_block(&mut plugin, &note);
        assert!(
            !plugin
                .audio
                .processor
                .as_ref()
                .unwrap()
                .active_notes
                .is_empty()
        );
        load();
        std::thread::scope(|scope| {
            scope
                .spawn(|| {
                    assert_no_alloc::assert_no_alloc(|| process_test_block(&mut plugin, &empty));
                })
                .join()
                .unwrap();
        });
        assert!(
            plugin
                .audio
                .processor
                .as_ref()
                .unwrap()
                .active_notes
                .is_empty()
        );
        assert_eq!(
            plugin
                .shared_state
                .presets
                .session
                .load()
                .active_preset_name_base,
            name
        );

        process_test_block(&mut plugin, &note);
        load();
        let mut patch = (*plugin.shared_state.synth.synth_params.load_full()).clone();
        for i in 1..=12 {
            patch.macro_labels[0] = "x".repeat(i * 32);
            send(PluginIpcRequest::SetParams(Box::new(patch.clone())));
        }
        let events = host_events([(
            32,
            EventBody::ParamChange {
                id: CzPluginParamsParamId::Volume as u32,
                value: 0.25,
            },
        )]);
        assert_no_alloc::assert_no_alloc(|| process_test_block(&mut plugin, &events));
        let proc = plugin.audio.processor.as_ref().unwrap();
        assert!(proc.active_notes.is_empty());
        assert_eq!(proc.params.macro_labels, patch.macro_labels);
        assert_eq!(proc.params.volume, 0.25);
        assert_eq!(plugin.audio.cached_rt_synth_params.volume, 0.25);

        // A later edit by itself must preserve a held note.
        process_test_block(&mut plugin, &note);
        patch.macro_labels[0] = "Timbre".into();
        send(PluginIpcRequest::SetParams(Box::new(patch)));
        assert_no_alloc::assert_no_alloc(|| process_test_block(&mut plugin, &empty));
        let proc = plugin.audio.processor.as_ref().unwrap();
        assert!(!proc.active_notes.is_empty());
        assert_eq!(proc.params.macro_labels[0], "Timbre");
        let events = host_events([(
            0,
            EventBody::ProgramChange {
                group: 0,
                channel: 0,
                program: 1,
            },
        )]);
        assert_no_alloc::assert_no_alloc(|| process_test_block(&mut plugin, &events));
    });
}
