"""Exercise native plugin discovery in an isolated process."""
import ctypes
import sys
from pathlib import Path

path = Path(sys.argv[2]).resolve(strict=True)
plugin = ctypes.CDLL(str(path))
if sys.argv[1] == "clap":
    class Entry(ctypes.Structure):
        _fields_ = [
            ("version", ctypes.c_uint32 * 3),
            ("init", ctypes.CFUNCTYPE(ctypes.c_bool, ctypes.c_char_p)),
            ("deinit", ctypes.CFUNCTYPE(None)),
            ("factory", ctypes.CFUNCTYPE(ctypes.c_void_p, ctypes.c_char_p)),
        ]

    entry = Entry.in_dll(plugin, "clap_entry")
    if not entry.init(str(path).encode()):
        raise RuntimeError("CLAP initialization failed")
    try:
        factory = entry.factory(b"clap.plugin-factory")
        if not factory:
            raise RuntimeError("Missing CLAP factory")
        get_count = ctypes.CFUNCTYPE(ctypes.c_uint32, ctypes.c_void_p)
        count = ctypes.cast(factory, ctypes.POINTER(get_count))[0](factory)
        if not count:
            raise RuntimeError("No CLAP plugins registered")
        print(f"Discovered {count} CLAP plugins")
    finally:
        entry.deinit()
    sys.exit(0)

if sys.platform == "win32":
    start, stop = plugin.InitDll, plugin.ExitDll
else:
    start, stop = plugin.ModuleEntry, plugin.ModuleExit
    start.argtypes = [ctypes.c_void_p]
start.restype = ctypes.c_bool
stop.restype = ctypes.c_bool
plugin.GetPluginFactory.restype = ctypes.c_void_p

if not start(*([] if sys.platform == "win32" else [plugin._handle])):
    raise RuntimeError("InitDll failed")
try:
    factory = plugin.GetPluginFactory()
    if not factory:
        raise RuntimeError("GetPluginFactory returned null")
    # IPluginFactory inherits FUnknown (queryInterface, addRef, release).
    vtable = ctypes.cast(factory, ctypes.POINTER(ctypes.POINTER(ctypes.c_void_p)))[0]
    method = ctypes.CFUNCTYPE(ctypes.c_int32, ctypes.c_void_p)
    try:
        count = method(vtable[4])(factory)
        if count < 1:
            raise RuntimeError("No VST3 classes registered")
        print(f"Discovered {count} VST3 classes")
    finally:
        method(vtable[2])(factory)
finally:
    if not stop():
        raise RuntimeError("ExitDll failed")
