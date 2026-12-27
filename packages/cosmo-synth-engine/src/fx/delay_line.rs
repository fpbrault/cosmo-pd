extern crate alloc;

use alloc::vec::Vec;
use dasp_interpolate::{Interpolator, linear::Linear};
use dasp_ring_buffer::Fixed;

// ---------------------------------------------------------------------------
// DelayLine — circular buffer for all delay-based effects
// ---------------------------------------------------------------------------

pub struct DelayLine {
    buffer: Fixed<Vec<f32>>,
    length: usize,
    valid: usize,
}

impl DelayLine {
    pub fn new(length: usize) -> Self {
        assert!(length > 0, "DelayLine length must be > 0");
        Self {
            buffer: Fixed::from(vec![0.0_f32; length]),
            length,
            valid: 0,
        }
    }

    /// Logically clear the ring without touching or releasing its storage.
    pub(super) fn clear(&mut self) {
        self.valid = 0;
    }

    /// Write a sample and advance the write pointer.
    #[inline]
    pub fn write(&mut self, value: f32) {
        let _ = self.buffer.push(value);
        self.valid = (self.valid + 1).min(self.length);
    }

    /// Read a sample at `offset` samples behind the write pointer.
    #[inline]
    pub fn read(&self, offset: usize) -> f32 {
        // `Fixed` indexes from oldest -> newest. Convert delay offset (newest-back)
        // into that ordering while preserving legacy wrap-around semantics.
        let wrapped = offset % self.length;
        // An exact multiple of length reads the oldest element.
        if self.valid < self.length && (wrapped == 0 || wrapped > self.valid) {
            return 0.0;
        }
        let idx = self.length - wrapped;
        *self.buffer.get(idx)
    }

    /// Linear-interpolated read at fractional delay `samples` (≥ 1).
    #[inline]
    pub fn read_at_fractional(&self, samples: f32) -> f32 {
        let floor = (samples).floor();
        let int_part = floor as usize;
        let frac = samples - floor;
        let a = self.read(int_part);
        let b = self.read(int_part + 1);
        let interp = Linear::new([a], [b]);
        interp.interpolate(frac as f64)[0]
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn clearing_a_wrapped_ring_hides_history_including_interpolation() {
        let mut line = DelayLine::new(4);
        for i in 0..11 {
            line.write(i as f32 + 1.0);
        }
        line.clear();
        for offset in 0..10 {
            assert_eq!(line.read(offset), 0.0);
        }
        line.write(2.0);
        assert_eq!(line.read_at_fractional(1.5), 1.0);
        assert_eq!(line.read(4), 0.0);
        for _ in 0..3 {
            line.write(4.0);
        }
        assert_eq!(line.read(4), 2.0);
    }
}
