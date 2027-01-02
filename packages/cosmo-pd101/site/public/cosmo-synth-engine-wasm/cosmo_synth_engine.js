let wasm_bindgen = (function(exports) {
    let script_src;
    if (typeof document !== 'undefined' && document.currentScript !== null) {
        script_src = new URL(document.currentScript.src, location.href).toString();
    }

    /**
     * WebAssembly wrapper around [`CosmoProcessor`].
     *
     * All public methods map 1-to-1 to the messages the AudioWorklet receives
     * from the main thread so the JS worklet shim stays minimal.
     */
    class CzSynthProcessor {
        __destroy_into_raw() {
            const ptr = this.__wbg_ptr;
            this.__wbg_ptr = 0;
            CzSynthProcessorFinalization.unregister(this);
            return ptr;
        }
        free() {
            const ptr = this.__destroy_into_raw();
            wasm.__wbg_czsynthprocessor_free(ptr, 0);
        }
        /**
         * Apply a named module preset directly in the engine.
         *
         * Returns `true` when the module/preset pair is recognized.
         * @param {string} module
         * @param {string} preset
         * @returns {boolean}
         */
        applyModulePreset(module, preset) {
            let ptr0, len0, ptr1, len1;
            try {
                ptr0 = passStringToWasm0(module, wasm.__wbindgen_export, wasm.__wbindgen_export2);
                len0 = WASM_VECTOR_LEN;
                ptr1 = passStringToWasm0(preset, wasm.__wbindgen_export, wasm.__wbindgen_export2);
                len1 = WASM_VECTOR_LEN;
            } catch (e) {
                if (ptr1) { wasm.__wbindgen_export3(ptr1, len1 * 1, 1); }
                if (ptr0) { wasm.__wbindgen_export3(ptr0, len0 * 1, 1); }
                throw e;
            }
            const ret = wasm.czsynthprocessor_applyModulePreset(this.__wbg_ptr, ptr0, len0, ptr1, len1);
            return ret !== 0;
        }
        /**
         * Return the current FX slot layout as a JSON array of camelCase strings.
         * @returns {string}
         */
        getFxSlotTypes() {
            let deferred1_0;
            let deferred1_1;
            try {
                const retptr = wasm.__wbindgen_add_to_stack_pointer(-16) >>> 0;
                wasm.czsynthprocessor_getFxSlotTypes(retptr, this.__wbg_ptr);
                var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
                var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
                deferred1_0 = r0;
                deferred1_1 = r1;
                return getStringFromWasm0(r0, r1);
            } finally {
                wasm.__wbindgen_add_to_stack_pointer(16);
                wasm.__wbindgen_export3(deferred1_0, deferred1_1, 1);
            }
        }
        /**
         * Return the latest runtime modulation-source values as JSON for UI telemetry.
         * @returns {string}
         */
        getRuntimeModSources() {
            let deferred1_0;
            let deferred1_1;
            try {
                const retptr = wasm.__wbindgen_add_to_stack_pointer(-16) >>> 0;
                wasm.czsynthprocessor_getRuntimeModSources(retptr, this.__wbg_ptr);
                var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
                var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
                deferred1_0 = r0;
                deferred1_1 = r1;
                return getStringFromWasm0(r0, r1);
            } finally {
                wasm.__wbindgen_add_to_stack_pointer(16);
                wasm.__wbindgen_export3(deferred1_0, deferred1_1, 1);
            }
        }
        /**
         * Return the latest per-voice envelope state as JSON for UI telemetry.
         * @returns {string}
         */
        getRuntimeVoiceStates() {
            let deferred1_0;
            let deferred1_1;
            try {
                const retptr = wasm.__wbindgen_add_to_stack_pointer(-16) >>> 0;
                wasm.czsynthprocessor_getRuntimeVoiceStates(retptr, this.__wbg_ptr);
                var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
                var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
                deferred1_0 = r0;
                deferred1_1 = r1;
                return getStringFromWasm0(r0, r1);
            } finally {
                wasm.__wbindgen_add_to_stack_pointer(16);
                wasm.__wbindgen_export3(deferred1_0, deferred1_1, 1);
            }
        }
        /**
         * Create a new processor at the given sample rate.
         * @param {number} sample_rate
         */
        constructor(sample_rate) {
            const ret = wasm.czsynthprocessor_new(sample_rate);
            this.__wbg_ptr = ret;
            CzSynthProcessorFinalization.register(this, this.__wbg_ptr, this);
            return this;
        }
        /**
         * Trigger a note-off event.
         * @param {number} note
         */
        noteOff(note) {
            wasm.czsynthprocessor_noteOff(this.__wbg_ptr, note);
        }
        /**
         * Trigger a note-on event.
         *
         * * `note`      — MIDI note number (0-127)
         * * `frequency` — Hz; pass `0.0` to auto-compute from the MIDI note number
         * * `velocity`  — normalised 0.0-1.0
         * @param {number} note
         * @param {number} frequency
         * @param {number} velocity
         */
        noteOn(note, frequency, velocity) {
            wasm.czsynthprocessor_noteOn(this.__wbg_ptr, note, frequency, velocity);
        }
        /**
         * Fill `output` with mono samples rendered by the DSP engine.
         *
         * The caller passes a `Float32Array` slice backed by WASM linear memory.
         * The entire slice is filled; returns nothing — same as the JS worklet
         * `process()` contract.
         * @param {Float32Array} output
         */
        process(output) {
            var ptr0 = passArrayF32ToWasm0(output, wasm.__wbindgen_export);
            var len0 = WASM_VECTOR_LEN;
            wasm.czsynthprocessor_process(this.__wbg_ptr, ptr0, len0, output);
        }
        /**
         * Hard reset runtime voice and FX state while preserving current params.
         */
        resetAudioState() {
            wasm.czsynthprocessor_resetAudioState(this.__wbg_ptr);
        }
        /**
         * Set aftertouch/channel pressure value. `value` is normalised [0.0, 1.0].
         * @param {number} value
         */
        setAftertouch(value) {
            wasm.czsynthprocessor_setAftertouch(this.__wbg_ptr, value);
        }
        /**
         * Set which effect type occupies a given FX slot (0–5).
         *
         * `type_name` is the camelCase string representation of `FxSlotType`
         * (e.g. `"chorus"`, `"reverb"`, `"compressor"`, `"eq5Band"`, …).
         * Returns `true` on success, `false` when `slot ≥ 6` or type is unknown.
         * @param {number} slot
         * @param {string} type_name
         * @returns {boolean}
         */
        setFxSlotType(slot, type_name) {
            const val2 = +slot;
            const ptr0 = passStringToWasm0(type_name, wasm.__wbindgen_export, wasm.__wbindgen_export2);
            const len0 = WASM_VECTOR_LEN;
            const ret = wasm.czsynthprocessor_setFxSlotType(this.__wbg_ptr, val2, ptr0, len0);
            return ret !== 0;
        }
        /**
         * Set a macro knob value. `index` is 0–3, `value` is normalised [0.0, 1.0].
         * @param {number} index
         * @param {number} value
         */
        setMacro(index, value) {
            wasm.czsynthprocessor_setMacro(this.__wbg_ptr, index, value);
        }
        /**
         * Set mod wheel value. `value` is normalised [0.0, 1.0] (CC1 / 127).
         * @param {number} value
         */
        setModWheel(value) {
            wasm.czsynthprocessor_setModWheel(this.__wbg_ptr, value);
        }
        /**
         * Replace all synthesis parameters from a JSON string.
         *
         * The caller serializes `SynthParams` with `JSON.stringify` and passes
         * the result here; we parse it with `serde_json` on the Rust side.
         * @param {string} json
         */
        setParams(json) {
            const ptr0 = passStringToWasm0(json, wasm.__wbindgen_export, wasm.__wbindgen_export2);
            const len0 = WASM_VECTOR_LEN;
            wasm.czsynthprocessor_setParams(this.__wbg_ptr, ptr0, len0);
        }
        /**
         * Set pitch bend. `value` is normalised [-1.0, 1.0] (MIDI 14-bit mapped to this range).
         * Actual pitch shift in semitones = value * params.pitchBendRange.
         * @param {number} value
         */
        setPitchBend(value) {
            wasm.czsynthprocessor_setPitchBend(this.__wbg_ptr, value);
        }
        /**
         * Set polyphonic aftertouch for a specific MIDI note.
         * `note` is MIDI note number (0–127), `value` is normalised [0.0, 1.0].
         * @param {number} note
         * @param {number} value
         */
        setPolyAftertouch(note, value) {
            wasm.czsynthprocessor_setPolyAftertouch(this.__wbg_ptr, note, value);
        }
        /**
         * Set the sustain (damper) pedal state.
         * @param {boolean} on
         */
        setSustain(on) {
            wasm.czsynthprocessor_setSustain(this.__wbg_ptr, on);
        }
        /**
         * Set the global keyboard/MIDI velocity curve in [-1.0, 1.0].
         * Positive values soften light touches; negative values require harder strikes.
         * @param {number} curve
         */
        setVelocityCurve(curve) {
            wasm.czsynthprocessor_setVelocityCurve(this.__wbg_ptr, curve);
        }
    }
    if (Symbol.dispose) CzSynthProcessor.prototype[Symbol.dispose] = CzSynthProcessor.prototype.free;
    exports.CzSynthProcessor = CzSynthProcessor;

    /**
     * Returns the Rust build profile this WASM binary was compiled with:
     * `"release"` when built with `--release`, `"debug"` otherwise.
     * @returns {string}
     */
    function engineBuildProfile() {
        let deferred1_0;
        let deferred1_1;
        try {
            const retptr = wasm.__wbindgen_add_to_stack_pointer(-16) >>> 0;
            wasm.engineBuildProfile(retptr);
            var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
            var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
            deferred1_0 = r0;
            deferred1_1 = r1;
            return getStringFromWasm0(r0, r1);
        } finally {
            wasm.__wbindgen_add_to_stack_pointer(16);
            wasm.__wbindgen_export3(deferred1_0, deferred1_1, 1);
        }
    }
    exports.engineBuildProfile = engineBuildProfile;
    function __wbg_get_imports() {
        const import0 = {
            __proto__: null,
            __wbg___wbindgen_copy_to_typed_array_f1ac5a4b5ff2361f: function(arg0, arg1, arg2) {
                new Uint8Array(arg2.buffer, arg2.byteOffset, arg2.byteLength).set(getArrayU8FromWasm0(arg0, arg1));
            },
            __wbg___wbindgen_throw_a69a1cfc42edeaa0: function(arg0, arg1) {
                throw new Error(getStringFromWasm0(arg0, arg1));
            },
            __wbg_error_bdcb7487ee87101c: function(arg0) {
                console.error(arg0);
            },
            __wbindgen_generic_0000000000000001: function(arg0, arg1) {
                // Cast intrinsic for `Ref(String) -> Externref`.
                const ret = getStringFromWasm0(arg0, arg1);
                return ret;
            },
            __wbindgen_init_externref_table: function() {
                const table = wasm.__wbindgen_externrefs;
                table.set(0, undefined);
                table.set(1024, undefined);
                table.set(1025, null);
                table.set(1026, true);
                table.set(1027, false);
            },
        };
        return {
            __proto__: null,
            "./cosmo_synth_engine_bg.js": import0,
        };
    }

    const CzSynthProcessorFinalization = (typeof FinalizationRegistry === 'undefined')
        ? { register: () => {}, unregister: () => {} }
        : new FinalizationRegistry(ptr => wasm.__wbg_czsynthprocessor_free(ptr, 1));

    function getArrayU8FromWasm0(ptr, len) {
        ptr = ptr >>> 0;
        return getUint8ArrayMemory0().subarray(ptr / 1, ptr / 1 + len);
    }

    let cachedDataViewMemory0 = null;
    function getDataViewMemory0() {
        if (cachedDataViewMemory0 === null || cachedDataViewMemory0.buffer.detached === true || (cachedDataViewMemory0.buffer.detached === undefined && cachedDataViewMemory0.buffer !== wasm.memory.buffer)) {
            cachedDataViewMemory0 = new DataView(wasm.memory.buffer);
        }
        return cachedDataViewMemory0;
    }

    let cachedFloat32ArrayMemory0 = null;
    function getFloat32ArrayMemory0() {
        if (cachedFloat32ArrayMemory0 === null || cachedFloat32ArrayMemory0.byteLength === 0) {
            cachedFloat32ArrayMemory0 = new Float32Array(wasm.memory.buffer);
        }
        return cachedFloat32ArrayMemory0;
    }

    function getStringFromWasm0(ptr, len) {
        ptr = ptr >>> 0;
        if (len <= 12) {
            const mem = getUint8ArrayMemory0();
            const end = ptr + len;
            let str = '';
            let i = ptr;
            for (; i + 4 <= end; i += 4) {
                const a = mem[i], b = mem[i + 1], c = mem[i + 2], d = mem[i + 3];
                if ((a | b | c | d) > 0x7F) break;
                str += String.fromCharCode(a, b, c, d);
            }
            for (; i < end; i++) {
                if (mem[i] > 0x7F) break;
                str += String.fromCharCode(mem[i]);
            }
            if (i === end) return str;
        }
        return decodeText(getUint8ArrayMemory0().subarray(ptr, ptr + len));
    }

    let cachedUint8ArrayMemory0 = null;
    function getUint8ArrayMemory0() {
        if (cachedUint8ArrayMemory0 === null || cachedUint8ArrayMemory0.byteLength === 0) {
            cachedUint8ArrayMemory0 = new Uint8Array(wasm.memory.buffer);
        }
        return cachedUint8ArrayMemory0;
    }

    function passArrayF32ToWasm0(arg, malloc) {
        const ptr = malloc(arg.length * 4, 4) >>> 0;
        getFloat32ArrayMemory0().set(arg, ptr / 4);
        WASM_VECTOR_LEN = arg.length;
        return ptr;
    }

    function passStringToWasm0(arg, malloc, realloc) {
        if (realloc === undefined) {
            const buf = cachedTextEncoder.encode(arg);
            const ptr = malloc(buf.length, 1) >>> 0;
            getUint8ArrayMemory0().subarray(ptr, ptr + buf.length).set(buf);
            WASM_VECTOR_LEN = buf.length;
            return ptr;
        }

        let len = arg.length;
        let ptr = malloc(len, 1) >>> 0;

        const mem = getUint8ArrayMemory0();

        let offset = 0;

        for (; offset < len; offset++) {
            const code = arg.charCodeAt(offset);
            if (code > 0x7F) break;
            mem[ptr + offset] = code;
        }
        if (offset !== len) {
            if (offset !== 0) {
                arg = arg.slice(offset);
            }
            ptr = realloc(ptr, len, len = offset + arg.length * 3, 1) >>> 0;
            const view = getUint8ArrayMemory0().subarray(ptr + offset, ptr + len);
            const ret = cachedTextEncoder.encodeInto(arg, view);

            offset += ret.written;
            ptr = realloc(ptr, len, offset, 1) >>> 0;
        }

        WASM_VECTOR_LEN = offset;
        return ptr;
    }

    let cachedTextDecoder = new TextDecoder('utf-8', { ignoreBOM: true });
    cachedTextDecoder.decode();
    function decodeText(bytes) {
        return cachedTextDecoder.decode(bytes);
    }

    const cachedTextEncoder = new TextEncoder();

    if (!('encodeInto' in cachedTextEncoder)) {
        cachedTextEncoder.encodeInto = function (arg, view) {
            const buf = cachedTextEncoder.encode(arg);
            view.set(buf);
            return {
                read: arg.length,
                written: buf.length
            };
        };
    }

    let WASM_VECTOR_LEN = 0;

    let wasmModule, wasmInstance, wasm;
    function __wbg_finalize_init(instance, module) {
        wasmInstance = instance;
        wasm = instance.exports;
        wasmModule = module;
        cachedDataViewMemory0 = null;
        cachedFloat32ArrayMemory0 = null;
        cachedUint8ArrayMemory0 = null;
        wasm.__wbindgen_start();
        return wasm;
    }

    async function __wbg_load(module, imports) {
        if (typeof Response === 'function' && module instanceof Response) {
            if (!module.ok) {
                throw new Error(`failed to fetch Wasm: ${module.status} ${module.statusText} fetching '${module.url}'`);
            }

            if (typeof WebAssembly.instantiateStreaming === 'function') {
                try {
                    return await WebAssembly.instantiateStreaming(module, imports);
                } catch (e) {
                    const validResponse = expectedResponseType(module.type);

                    if (validResponse && module.headers.get('Content-Type') !== 'application/wasm') {
                        console.warn("`WebAssembly.instantiateStreaming` failed because your server does not serve Wasm with `application/wasm` MIME type. Falling back to `WebAssembly.instantiate` which is slower. Original error:\n", e);

                    } else { throw e; }
                }
            }

            const bytes = await module.arrayBuffer();
            return await WebAssembly.instantiate(bytes, imports);
        } else {
            const instance = await WebAssembly.instantiate(module, imports);

            if (instance instanceof WebAssembly.Instance) {
                return { instance, module };
            } else {
                return instance;
            }
        }

        function expectedResponseType(type) {
            switch (type) {
                case 'basic': case 'cors': case 'default': return true;
            }
            return false;
        }
    }

    function initSync(module) {
        if (wasm !== undefined) return wasm;


        if (module !== undefined) {
            if (Object.getPrototypeOf(module) === Object.prototype) {
                ({module} = module)
            } else {
                console.warn('using deprecated parameters for `initSync()`; pass a single object instead')
            }
        }

        const imports = __wbg_get_imports();
        if (!(module instanceof WebAssembly.Module)) {
            module = new WebAssembly.Module(module);
        }
        const instance = new WebAssembly.Instance(module, imports);
        return __wbg_finalize_init(instance, module);
    }

    let __wbg_init_promise;
    async function __wbg_init(module_or_path) {
        if (wasm !== undefined) return wasm;
        if (__wbg_init_promise === undefined) {
            __wbg_init_promise = __wbg_init_once(module_or_path);
            __wbg_init_promise.catch(() => { __wbg_init_promise = undefined; });
        }
        return __wbg_init_promise;
    }

    async function __wbg_init_once(module_or_path) {

        if (module_or_path !== undefined) {
            if (Object.getPrototypeOf(module_or_path) === Object.prototype) {
                ({module_or_path} = module_or_path)
            } else {
                console.warn('using deprecated parameters for the initialization function; pass a single object instead')
            }
        }

        if (module_or_path === undefined && script_src !== undefined) {
            module_or_path = script_src.replace(/\.js$/, "_bg.wasm");
        }
        const imports = __wbg_get_imports();

        if (typeof module_or_path === 'string' || (typeof Request === 'function' && module_or_path instanceof Request) || (typeof URL === 'function' && module_or_path instanceof URL)) {
            module_or_path = fetch(module_or_path);
        }

        const { instance, module } = await __wbg_load(await module_or_path, imports);

        return __wbg_finalize_init(instance, module);
    }

    return Object.assign(__wbg_init, { initSync }, exports);
})({ __proto__: null });
