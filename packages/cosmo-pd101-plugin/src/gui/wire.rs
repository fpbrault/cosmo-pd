// Private per-editor socket. Keep scope samples binary, and preserve the web
// bridge's existing JSON messages without embedding them in another JSON string.
use std::io::{self, Read, Write};

pub const IPC: u8 = 1;
pub const SCOPE: u8 = 2;
pub const SCRIPT: u8 = 3;
pub const SIZE: u8 = 4;
pub const READY: u8 = 5;
const LIMIT: usize = 32 * 1024 * 1024;

pub type Packet = (u8, Vec<u8>);

pub fn send(mut stream: impl Write, tag: u8, data: &[u8]) -> io::Result<()> {
    if data.len() > LIMIT {
        return Err(io::ErrorKind::InvalidInput.into());
    }
    stream.write_all(&[tag])?;
    stream.write_all(&(data.len() as u32).to_le_bytes())?;
    stream.write_all(data)
}

pub fn receive(mut stream: impl Read) -> io::Result<Packet> {
    let mut header = [0; 5];
    stream.read_exact(&mut header)?;
    let size = u32::from_le_bytes(header[1..].try_into().unwrap()) as usize;
    if size > LIMIT {
        return Err(io::ErrorKind::InvalidData.into());
    }
    let mut data = vec![0; size];
    stream.read_exact(&mut data)?;
    Ok((header[0], data))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn preserves_frames_and_rejects_invalid_lengths() {
        let mut bytes = Vec::new();
        send(&mut bytes, IPC, b"a\nb").unwrap();
        send(&mut bytes, SCOPE, &[0, 255]).unwrap();
        let mut input = bytes.as_slice();
        assert_eq!(receive(&mut input).unwrap(), (IPC, b"a\nb".to_vec()));
        assert_eq!(receive(&mut input).unwrap(), (SCOPE, vec![0, 255]));
        assert!(receive(&[0xff; 5][..]).is_err());
        assert!(receive(&[IPC, 1, 0, 0, 0][..]).is_err());
    }
}
