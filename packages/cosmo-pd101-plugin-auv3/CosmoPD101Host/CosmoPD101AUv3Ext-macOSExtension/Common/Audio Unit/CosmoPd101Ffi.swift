import Foundation

public enum CosmoPd101FfiStatus: Int32 {
	case ok = 0
	case nullPointer = 1
	case invalidArgument = 2
	case bufferTooSmall = 3
	case jsonError = 4
	case queueFull = 5
	case concurrentRender = 6
}

public typealias CosmoPd101FfiEngineRef = OpaquePointer

@_silgen_name("cosmo_pd101_ffi_engine_create")
func cosmo_pd101_ffi_engine_create(_ sampleRate: Float, _ maxFrames: Int) -> CosmoPd101FfiEngineRef?

@_silgen_name("cosmo_pd101_ffi_engine_destroy")
func cosmo_pd101_ffi_engine_destroy(_ engine: CosmoPd101FfiEngineRef?)

@_silgen_name("cosmo_pd101_ffi_engine_retain")
func cosmo_pd101_ffi_engine_retain(_ engine: CosmoPd101FfiEngineRef?)

@_silgen_name("cosmo_pd101_ffi_reset_audio_state")
func cosmo_pd101_ffi_reset_audio_state(_ engine: CosmoPd101FfiEngineRef?) -> Int32

@_silgen_name("cosmo_pd101_ffi_set_voice_limit")
func cosmo_pd101_ffi_set_voice_limit(_ engine: CosmoPd101FfiEngineRef?, _ limit: Int) -> Int32

@_silgen_name("cosmo_pd101_ffi_set_params_json")
func cosmo_pd101_ffi_set_params_json(_ engine: CosmoPd101FfiEngineRef?, _ json: UnsafePointer<CChar>?) -> Int32

@_silgen_name("cosmo_pd101_ffi_set_params_json_raw")
func cosmo_pd101_ffi_set_params_json_raw(_ engine: CosmoPd101FfiEngineRef?, _ json: UnsafePointer<CChar>?) -> Int32

@_silgen_name("cosmo_pd101_ffi_get_params_json")
func cosmo_pd101_ffi_get_params_json(_ engine: CosmoPd101FfiEngineRef?, _ output: UnsafeMutablePointer<UInt8>?, _ outputLen: Int) -> Int

@_silgen_name("cosmo_pd101_ffi_get_runtime_voice_states_json")
func cosmo_pd101_ffi_get_runtime_voice_states_json(_ engine: CosmoPd101FfiEngineRef?, _ output: UnsafeMutablePointer<UInt8>?, _ outputLen: Int) -> Int

@_silgen_name("cosmo_pd101_ffi_get_runtime_mod_sources_json")
func cosmo_pd101_ffi_get_runtime_mod_sources_json(_ engine: CosmoPd101FfiEngineRef?, _ output: UnsafeMutablePointer<UInt8>?, _ outputLen: Int) -> Int

@_silgen_name("cosmo_pd101_ffi_get_factory_preset_count")
func cosmo_pd101_ffi_get_factory_preset_count() -> Int

@_silgen_name("cosmo_pd101_ffi_get_factory_preset_name")
func cosmo_pd101_ffi_get_factory_preset_name(_ index: Int, _ output: UnsafeMutablePointer<UInt8>?, _ outputLen: Int) -> Int

@_silgen_name("cosmo_pd101_ffi_get_factory_preset_params_json")
func cosmo_pd101_ffi_get_factory_preset_params_json(_ index: Int, _ output: UnsafeMutablePointer<UInt8>?, _ outputLen: Int) -> Int

@_silgen_name("cosmo_pd101_ffi_get_parameter_value")
func cosmo_pd101_ffi_get_parameter_value(_ engine: CosmoPd101FfiEngineRef?, _ id: UInt32, _ outValue: UnsafeMutablePointer<Float>?) -> Int32

@_silgen_name("cosmo_pd101_ffi_set_parameter_value")
func cosmo_pd101_ffi_set_parameter_value(_ engine: CosmoPd101FfiEngineRef?, _ id: UInt32, _ value: Float) -> Int32

@_silgen_name("cosmo_pd101_ffi_note_on")
func cosmo_pd101_ffi_note_on(_ engine: CosmoPd101FfiEngineRef?, _ note: UInt8, _ frequency: Float, _ velocity: Float) -> Int32

@_silgen_name("cosmo_pd101_ffi_note_off")
func cosmo_pd101_ffi_note_off(_ engine: CosmoPd101FfiEngineRef?, _ note: UInt8) -> Int32

@_silgen_name("cosmo_pd101_ffi_all_notes_off")
func cosmo_pd101_ffi_all_notes_off(_ engine: CosmoPd101FfiEngineRef?) -> Int32

@_silgen_name("cosmo_pd101_ffi_cut_voices")
func cosmo_pd101_ffi_cut_voices(_ engine: CosmoPd101FfiEngineRef?) -> Int32

@_silgen_name("cosmo_pd101_ffi_set_sustain")
func cosmo_pd101_ffi_set_sustain(_ engine: CosmoPd101FfiEngineRef?, _ on: Bool) -> Int32

@_silgen_name("cosmo_pd101_ffi_set_pitch_bend")
func cosmo_pd101_ffi_set_pitch_bend(_ engine: CosmoPd101FfiEngineRef?, _ value: Float) -> Int32

@_silgen_name("cosmo_pd101_ffi_set_mod_wheel")
func cosmo_pd101_ffi_set_mod_wheel(_ engine: CosmoPd101FfiEngineRef?, _ value: Float) -> Int32

@_silgen_name("cosmo_pd101_ffi_set_aftertouch")
func cosmo_pd101_ffi_set_aftertouch(_ engine: CosmoPd101FfiEngineRef?, _ value: Float) -> Int32
@_silgen_name("cosmo_pd101_ffi_set_poly_aftertouch")
func cosmo_pd101_ffi_set_poly_aftertouch(_ engine: CosmoPd101FfiEngineRef?, _ note: UInt8, _ value: Float) -> Int32

@_silgen_name("cosmo_pd101_ffi_render_stereo")
func cosmo_pd101_ffi_render_stereo(_ engine: CosmoPd101FfiEngineRef?, _ left: UnsafeMutablePointer<Float>?, _ right: UnsafeMutablePointer<Float>?, _ frames: Int) -> Int32

@_silgen_name("cosmo_pd101_ffi_copy_scope_i8")
func cosmo_pd101_ffi_copy_scope_i8(_ engine: CosmoPd101FfiEngineRef?, _ output: UnsafeMutablePointer<Int8>?, _ outputLen: Int, _ outSampleRate: UnsafeMutablePointer<Float>?, _ outHz: UnsafeMutablePointer<Float>?) -> Int

@_silgen_name("cosmo_pd101_ffi_copy_scope_f32")
func cosmo_pd101_ffi_copy_scope_f32(_ engine: CosmoPd101FfiEngineRef?, _ output: UnsafeMutablePointer<Float>?, _ outputLen: Int, _ outSampleRate: UnsafeMutablePointer<Float>?, _ outHz: UnsafeMutablePointer<Float>?) -> Int

@_silgen_name("cosmo_pd101_ffi_copy_scope_f32_tail")
func cosmo_pd101_ffi_copy_scope_f32_tail(_ engine: CosmoPd101FfiEngineRef?, _ output: UnsafeMutablePointer<Float>?, _ outputLen: Int, _ outSampleRate: UnsafeMutablePointer<Float>?, _ outHz: UnsafeMutablePointer<Float>?) -> Int

@_silgen_name("cosmo_pd101_ffi_library")
func cosmo_pd101_ffi_library(_ root: UnsafePointer<CChar>, _ request: UnsafePointer<CChar>) -> UnsafeMutablePointer<CChar>?

@_silgen_name("cosmo_pd101_ffi_free_library_response")
func cosmo_pd101_ffi_free_library_response(_ response: UnsafeMutablePointer<CChar>)

@_silgen_name("cosmo_pd101_ffi_factory_id")
func cosmo_pd101_ffi_factory_id(_ index: Int) -> UnsafeMutablePointer<CChar>?

@_silgen_name("cosmo_pd101_ffi_render_events")
func cosmo_pd101_ffi_render_events(_ engine: CosmoPd101FfiEngineRef, _ left: UnsafeMutablePointer<Float>, _ right: UnsafeMutablePointer<Float>, _ frames: Int, _ context: UnsafeMutableRawPointer, _ deliver: @convention(c) (UnsafeMutableRawPointer, OpaquePointer) -> Void) -> Int32

@_silgen_name("cosmo_pd101_ffi_timed_parameter")
func cosmo_pd101_ffi_timed_parameter(_ timeline: OpaquePointer, _ offset: Int, _ id: UInt32, _ value: Float, _ duration: UInt32)

@_silgen_name("cosmo_pd101_ffi_timed_midi")
func cosmo_pd101_ffi_timed_midi(_ timeline: OpaquePointer, _ offset: Int, _ status: UInt8, _ a: UInt8, _ b: UInt8)

@_silgen_name("cosmo_pd101_ffi_transport")
func cosmo_pd101_ffi_transport(_ timeline: OpaquePointer, _ tempo: Double, _ playing: Bool, _ beats: Double) -> Double

@_silgen_name("cosmo_pd101_ffi_params_revision")
func cosmo_pd101_ffi_params_revision(_ engine: CosmoPd101FfiEngineRef?) -> UInt64
@_silgen_name("cosmo_pd101_ffi_edit_params_json")
func cosmo_pd101_ffi_edit_params_json(_ engine: CosmoPd101FfiEngineRef?, _ json: UnsafePointer<CChar>, _ baseline: UnsafePointer<CChar>) -> Int32

@_silgen_name("cosmo_pd101_ffi_midi_bind")
func cosmo_pd101_ffi_midi_bind(_ engine: CosmoPd101FfiEngineRef?, _ id: UInt32, _ channel: Int32, _ cc: Int32) -> Int32
@_silgen_name("cosmo_pd101_ffi_midi_binding")
func cosmo_pd101_ffi_midi_binding(_ engine: CosmoPd101FfiEngineRef?, _ id: UInt32) -> Int32
