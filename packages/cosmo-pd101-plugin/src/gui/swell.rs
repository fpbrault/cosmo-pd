//! SWELL owns the global GDK event handler. Let it install GTK's handler
//! and then restore its own dispatcher before initializing the Rust bindings.
//! See WDL/swell/swell-generic-gdk.cpp (SWELL_load_gtk) and swell.cpp.
use std::ffi::{CString, c_char, c_void};
use std::ptr::null_mut;

type GetFunc = unsafe extern "C" fn(*const c_char) -> *mut c_void;
type ExtendedApi = unsafe extern "C" fn(*const c_char, *mut c_void) -> *mut c_void;

#[derive(Debug, PartialEq)]
pub(super) enum Host {
    Other,
    Swell,
    UnsupportedSwell,
}

pub(super) fn prepare() -> Host {
    // SWELL can be loaded with RTLD_LOCAL. Look beside the host binary
    // as SWELL's own module stub does, but never load a new library.
    let path = std::env::current_exe().ok().and_then(|exe| {
        CString::new(
            exe.with_file_name("libSwell.so")
                .as_os_str()
                .as_encoded_bytes(),
        )
        .ok()
    });
    // SAFETY: The path and function names are NUL-terminated. Keep the
    // borrowed API alive until the last call and balance the dlopen handle.
    unsafe {
        let handle = path.map_or(null_mut(), |path| {
            libc::dlopen(path.as_ptr(), libc::RTLD_LAZY | libc::RTLD_NOLOAD)
        });
        let scope = if handle.is_null() {
            libc::RTLD_DEFAULT
        } else {
            handle
        };
        let symbol = libc::dlsym(scope, c"SWELLAPI_GetFunc".as_ptr());
        let host = if !symbol.is_null() {
            request_gtk(std::mem::transmute::<*mut c_void, GetFunc>(symbol))
        } else if handle.is_null() {
            Host::Other
        } else {
            Host::UnsupportedSwell
        };
        if !handle.is_null() {
            libc::dlclose(handle);
        }
        host
    }
}

fn request_gtk(get: GetFunc) -> Host {
    // SAFETY: SWELLAPI_GetFunc(NULL) returns its ABI version. The extended
    // API takes a NUL-terminated key and LOAD_GTK needs no payload.
    unsafe {
        if get(std::ptr::null()).addr() != 0x100 {
            return Host::UnsupportedSwell;
        }
        let api = get(c"SWELL_ExtendedAPI".as_ptr());
        if api.is_null() {
            return Host::UnsupportedSwell;
        }
        let extended = std::mem::transmute::<*mut c_void, ExtendedApi>(api);
        if extended(c"LOAD_GTK".as_ptr(), null_mut()).is_null() {
            Host::UnsupportedSwell
        } else {
            Host::Swell
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::ffi::CStr;

    unsafe extern "C" fn extended(key: *const c_char, arg: *mut c_void) -> *mut c_void {
        if arg.is_null() && unsafe { CStr::from_ptr(key) } == c"LOAD_GTK" {
            c"OK".as_ptr().cast_mut().cast()
        } else {
            null_mut()
        }
    }

    unsafe extern "C" fn lookup(name: *const c_char) -> *mut c_void {
        if name.is_null() {
            0x100usize as *mut c_void
        } else if unsafe { CStr::from_ptr(name) } == c"SWELL_ExtendedAPI" {
            extended as *mut c_void
        } else {
            null_mut()
        }
    }

    #[test]
    fn requests_gtk_through_host() {
        assert_eq!(request_gtk(lookup), Host::Swell);
    }

    #[test]
    fn rejects_hosts_without_gtk_support() {
        unsafe extern "C" fn unsupported(_: *const c_char, _: *mut c_void) -> *mut c_void {
            null_mut()
        }
        unsafe extern "C" fn old_host(name: *const c_char) -> *mut c_void {
            if name.is_null() {
                0x100usize as *mut c_void
            } else {
                unsupported as *mut c_void
            }
        }
        assert_eq!(request_gtk(old_host), Host::UnsupportedSwell);
    }
}
