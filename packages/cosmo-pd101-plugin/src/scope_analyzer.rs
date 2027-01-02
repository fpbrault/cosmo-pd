use std::f32::consts::PI;
use std::sync::atomic::{AtomicU32, AtomicU64, Ordering};

/// Magic 4-byte prefix `"CS02"` identifying Binary Scope Frame v2.
pub const SCOPE_V2_MAGIC: [u8; 4] = *b"CS02";
pub const SCOPE_V2_HEADER_BYTES: usize = 32;

pub const SCOPE_V2_FLAG_SILENT: u32 = 1 << 0;
pub const SCOPE_V2_FLAG_LOCKED: u32 = 1 << 1;
pub const SCOPE_V2_FLAG_HOLD: u32 = 1 << 2;
pub const SCOPE_V2_FLAG_PREWINDOWED: u32 = 1 << 3;

pub const SCOPE_REQ_WAVEFORM: u32 = 1 << 0;
pub const SCOPE_REQ_SPECTRUM: u32 = 1 << 1;

pub const SCOPE_TAP_CAPACITY: usize = 8192;
const SCOPE_TAP_MASK: usize = SCOPE_TAP_CAPACITY - 1;
pub const SCOPE_ANALYSIS_WINDOW: usize = 4096;

const FFT_SIZE: usize = 1024;
const FFT_HALF: usize = FFT_SIZE / 2;
const TEMPLATE_SIZE: usize = 64;
const MIN_PERIOD_SAMPLES: f32 = 8.0;
const MIN_SIGNAL_RANGE: f32 = 0.0001;
const MIN_LOCK_SCORE: f32 = 0.58;
const MIN_PERIOD_CORRELATION: f32 = 0.25;
const HOLD_FRAMES: u32 = 3;
const MAX_TEMPLATE_CANDIDATES: usize = 64;

/// Lock-free, allocation-free audio-thread scope tap.
///
/// The audio thread writes only the samples in the current render block
/// (typically 64–512 samples) instead of copying a full 4,096-sample ring.
pub struct ScopeAudioTap {
    ring: Box<[AtomicU32]>,
    write_pos: AtomicU64,
    sample_rate_bits: AtomicU32,
    hz_bits: AtomicU32,
    seq: AtomicU32,
}

impl ScopeAudioTap {
    pub fn new(sample_rate: f32) -> Self {
        let mut ring = Vec::with_capacity(SCOPE_TAP_CAPACITY);
        for _ in 0..SCOPE_TAP_CAPACITY {
            ring.push(AtomicU32::new(0.0f32.to_bits()));
        }
        Self {
            ring: ring.into_boxed_slice(),
            write_pos: AtomicU64::new(0),
            sample_rate_bits: AtomicU32::new(sample_rate.to_bits()),
            hz_bits: AtomicU32::new(220.0f32.to_bits()),
            seq: AtomicU32::new(0),
        }
    }

    /// RT-safe: zero allocations, zero locks, O(mono.len()).
    pub fn push_block(&self, mono: &[f32], sample_rate: f32, hz: f32) {
        if mono.is_empty() {
            return;
        }
        let mut pos = self.write_pos.load(Ordering::Relaxed);
        for &sample in mono {
            let slot = (pos as usize) & SCOPE_TAP_MASK;
            self.ring[slot].store(sample.to_bits(), Ordering::Relaxed);
            pos = pos.wrapping_add(1);
        }
        self.sample_rate_bits
            .store(sample_rate.to_bits(), Ordering::Relaxed);
        self.hz_bits.store(hz.to_bits(), Ordering::Relaxed);
        self.write_pos.store(pos, Ordering::Release);
        self.seq.fetch_add(1, Ordering::Release);
    }

    pub fn seq(&self) -> u32 {
        self.seq.load(Ordering::Acquire)
    }

    pub fn sample_rate(&self) -> f32 {
        f32::from_bits(self.sample_rate_bits.load(Ordering::Relaxed))
    }

    pub fn hz(&self) -> f32 {
        f32::from_bits(self.hz_bits.load(Ordering::Relaxed))
    }

    pub fn available_len(&self) -> usize {
        (self.write_pos.load(Ordering::Acquire) as usize).min(SCOPE_ANALYSIS_WINDOW)
    }

    /// Copy the newest `output.len().min(available)` samples chronologically.
    /// Returns `(copied_len, sample_rate, hz, seq)`.
    pub fn snapshot_tail(&self, output: &mut [f32]) -> (usize, f32, f32, u32) {
        let seq = self.seq.load(Ordering::Acquire);
        let write_pos = self.write_pos.load(Ordering::Acquire);
        let sample_rate = f32::from_bits(self.sample_rate_bits.load(Ordering::Relaxed));
        let hz = f32::from_bits(self.hz_bits.load(Ordering::Relaxed));
        let available = (write_pos as usize).min(SCOPE_ANALYSIS_WINDOW);
        let count = output.len().min(available);
        if count == 0 {
            return (0, sample_rate, hz, seq);
        }
        let start = write_pos.wrapping_sub(count as u64);
        for (i, dest) in output[..count].iter_mut().enumerate() {
            let slot = (start.wrapping_add(i as u64) as usize) & SCOPE_TAP_MASK;
            let sample = f32::from_bits(self.ring[slot].load(Ordering::Relaxed));
            *dest = if sample.is_finite() {
                sample.clamp(-1.0, 1.0)
            } else {
                0.0
            };
        }
        (count, sample_rate, hz, seq)
    }
}

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct ScopeRequest {
    pub cycles: f32,
    pub need_waveform: bool,
    pub need_spectrum: bool,
    pub waveform_points: u16,
    pub spectrum_bins: u16,
}

impl Default for ScopeRequest {
    fn default() -> Self {
        Self {
            cycles: 2.0,
            need_waveform: true,
            need_spectrum: true,
            waveform_points: 512,
            spectrum_bins: 64,
        }
    }
}

impl ScopeRequest {
    pub fn sanitized(self) -> Self {
        Self {
            cycles: if self.cycles.is_finite() {
                self.cycles.clamp(0.25, 16.0)
            } else {
                2.0
            },
            need_waveform: self.need_waveform,
            need_spectrum: self.need_spectrum,
            waveform_points: self.waveform_points.clamp(64, 1024),
            spectrum_bins: self.spectrum_bins.clamp(16, 128),
        }
    }

    pub fn from_ffi(cycles: f32, flags: u32, waveform_points: u16, spectrum_bins: u16) -> Self {
        let need_waveform = (flags & SCOPE_REQ_WAVEFORM) != 0;
        let need_spectrum = (flags & SCOPE_REQ_SPECTRUM) != 0;
        Self {
            cycles,
            need_waveform: need_waveform || !need_spectrum,
            need_spectrum,
            waveform_points: if waveform_points == 0 {
                512
            } else {
                waveform_points
            },
            spectrum_bins: if spectrum_bins == 0 {
                64
            } else {
                spectrum_bins
            },
        }
        .sanitized()
    }

    pub fn from_query(query: Option<&str>) -> Self {
        let mut req = Self::default();
        let Some(query) = query else {
            return req;
        };
        for pair in query.split('&') {
            let Some((key, value)) = pair.split_once('=') else {
                continue;
            };
            match key {
                "cycles" => {
                    if let Ok(parsed) = value.parse::<f32>() {
                        req.cycles = parsed;
                    }
                }
                "need" => match value {
                    "wave" => {
                        req.need_waveform = true;
                        req.need_spectrum = false;
                    }
                    "spec" => {
                        req.need_waveform = false;
                        req.need_spectrum = true;
                    }
                    "both" => {
                        req.need_waveform = true;
                        req.need_spectrum = true;
                    }
                    _ => {}
                },
                "points" => {
                    if let Ok(parsed) = value.parse::<u16>() {
                        req.waveform_points = parsed;
                    }
                }
                "bins" => {
                    if let Ok(parsed) = value.parse::<u16>() {
                        req.spectrum_bins = parsed;
                    }
                }
                _ => {}
            }
        }
        req.sanitized()
    }
}

struct Radix2Fft1024 {
    hann: [f32; FFT_SIZE],
    cos_table: [f32; FFT_HALF],
    sin_table: [f32; FFT_HALF],
    bit_rev: [u16; FFT_SIZE],
    real: [f32; FFT_SIZE],
    imag: [f32; FFT_SIZE],
    magnitudes: [f32; FFT_HALF],
}

impl Radix2Fft1024 {
    fn new() -> Self {
        let mut hann = [0.0f32; FFT_SIZE];
        let denom = (FFT_SIZE - 1) as f32;
        for (i, slot) in hann.iter_mut().enumerate() {
            *slot = 0.5 - 0.5 * (2.0 * PI * i as f32 / denom).cos();
        }
        let mut cos_table = [0.0f32; FFT_HALF];
        let mut sin_table = [0.0f32; FFT_HALF];
        for i in 0..FFT_HALF {
            let angle = -2.0 * PI * i as f32 / FFT_SIZE as f32;
            cos_table[i] = angle.cos();
            sin_table[i] = angle.sin();
        }
        let mut bit_rev = [0u16; FFT_SIZE];
        for (i, slot) in bit_rev.iter_mut().enumerate() {
            let mut reversed = 0u16;
            let mut v = i as u16;
            for _ in 0..10 {
                reversed = (reversed << 1) | (v & 1);
                v >>= 1;
            }
            *slot = reversed;
        }
        Self {
            hann,
            cos_table,
            sin_table,
            bit_rev,
            real: [0.0; FFT_SIZE],
            imag: [0.0; FFT_SIZE],
            magnitudes: [0.0; FFT_HALF],
        }
    }

    fn compute_log_bins(
        &mut self,
        samples: &[f32],
        sample_rate: f32,
        bin_count: usize,
        out: &mut Vec<u8>,
    ) {
        out.clear();
        if bin_count == 0 {
            return;
        }
        if samples.len() < 32 || !sample_rate.is_finite() || sample_rate <= 0.0 {
            out.resize(bin_count, 0);
            return;
        }

        // Zero-pad front if fewer than FFT_SIZE samples have been rendered yet.
        let copy_len = samples.len().min(FFT_SIZE);
        let src_start = samples.len() - copy_len;
        let pad = FFT_SIZE - copy_len;
        for i in 0..FFT_SIZE {
            let rev = self.bit_rev[i] as usize;
            let sample = if i < pad {
                0.0
            } else {
                samples[src_start + (i - pad)]
            };
            self.real[rev] = sample * self.hann[i];
            self.imag[rev] = 0.0;
        }

        let mut step = 2usize;
        while step <= FFT_SIZE {
            let half_step = step >> 1;
            let table_stride = FFT_SIZE / step;
            let mut group = 0usize;
            while group < FFT_SIZE {
                for k in 0..half_step {
                    let twiddle = k * table_stride;
                    let wr = self.cos_table[twiddle];
                    let wi = self.sin_table[twiddle];
                    let even = group + k;
                    let odd = even + half_step;
                    let odd_r = self.real[odd];
                    let odd_i = self.imag[odd];
                    let tr = wr * odd_r - wi * odd_i;
                    let ti = wr * odd_i + wi * odd_r;
                    self.real[odd] = self.real[even] - tr;
                    self.imag[odd] = self.imag[even] - ti;
                    self.real[even] += tr;
                    self.imag[even] += ti;
                }
                group += step;
            }
            step <<= 1;
        }

        let inv_size = 1.0 / FFT_SIZE as f32;
        for i in 0..FFT_HALF {
            let r = self.real[i];
            let im = self.imag[i];
            self.magnitudes[i] = (r * r + im * im).sqrt() * inv_size;
        }

        let min_freq = 20.0f32;
        let max_freq = (sample_rate * 0.5).min(20_000.0).max(min_freq + 1.0);
        let ratio_span = max_freq / min_freq;
        let bin_scale = FFT_SIZE as f32 / sample_rate;
        let max_bin = FFT_HALF - 1;
        let denom = (bin_count.saturating_sub(1)).max(1) as f32;

        for band in 0..bin_count {
            let t0 = if bin_count <= 1 {
                0.0
            } else {
                band as f32 / denom
            };
            let t_prev = ((band as f32 - 0.5) / denom).max(0.0);
            let t_next = ((band as f32 + 0.5) / denom).min(1.0);
            let freq_lo = min_freq * ratio_span.powf(t_prev);
            let freq_hi = min_freq * ratio_span.powf(t_next);
            let freq_center = min_freq * ratio_span.powf(t0);
            let bin_center = freq_center * bin_scale;
            let bin_start = ((freq_lo * bin_scale).floor() as usize).clamp(1, max_bin);
            let bin_end = ((freq_hi * bin_scale).ceil() as usize).clamp(1, max_bin);

            let peak_mag = if bin_end <= bin_start {
                let lo = (bin_center.floor() as usize).clamp(1, max_bin);
                let hi = (lo + 1).min(max_bin);
                let frac = (bin_center - lo as f32).clamp(0.0, 1.0);
                self.magnitudes[lo] * (1.0 - frac) + self.magnitudes[hi] * frac
            } else {
                let mut peak = 0.0f32;
                for &mag in &self.magnitudes[bin_start..=bin_end] {
                    if mag > peak {
                        peak = mag;
                    }
                }
                peak
            };

            let db = 20.0 * peak_mag.max(1e-6).log10();
            let normalized = ((db + 72.0) / 72.0).clamp(0.0, 1.0);
            out.push((normalized * 255.0).round() as u8);
        }
    }
}

struct PhaseLockOutcome {
    start: usize,
    count: usize,
    actual_cycles: f32,
    locked: bool,
    held: bool,
}

struct RustPhaseLock {
    has_template: bool,
    template: [f32; TEMPLATE_SIZE],
    candidate_scratch: [f32; TEMPLATE_SIZE],
    period: Option<f32>,
    missed_frames: u32,
    held_samples: Vec<f32>,
    held_cycles: f32,
    crossings: Vec<usize>,
    spaced: Vec<usize>,
    limited: Vec<usize>,
}

impl RustPhaseLock {
    fn new() -> Self {
        Self {
            has_template: false,
            template: [0.0; TEMPLATE_SIZE],
            candidate_scratch: [0.0; TEMPLATE_SIZE],
            period: None,
            missed_frames: 0,
            held_samples: Vec::with_capacity(SCOPE_ANALYSIS_WINDOW),
            held_cycles: 2.0,
            crossings: Vec::with_capacity(256),
            spaced: Vec::with_capacity(MAX_TEMPLATE_CANDIDATES * 2),
            limited: Vec::with_capacity(MAX_TEMPLATE_CANDIDATES),
        }
    }

    fn reset(&mut self) {
        self.has_template = false;
        self.period = None;
        self.missed_frames = 0;
        self.held_samples.clear();
    }

    fn resolve(
        &mut self,
        samples: &[f32],
        hz: f32,
        sample_rate: f32,
        cycles: f32,
    ) -> PhaseLockOutcome {
        let sample_count = samples.len();
        let hinted_period = (sample_rate / hz.max(1.0)).max(MIN_PERIOD_SAMPLES);
        let requested_count = (hinted_period * cycles).round().max(16.0) as usize;
        let window_count = requested_count
            .clamp(8, sample_count.saturating_sub(2).max(8))
            .min(sample_count);
        let default_start = sample_count.saturating_sub(window_count) / 2;
        let actual_cycles = (window_count as f32 / hinted_period).max(0.25);

        if sample_count < MIN_PERIOD_SAMPLES as usize + 3 {
            self.reset();
            return PhaseLockOutcome {
                start: 0,
                count: sample_count,
                actual_cycles,
                locked: false,
                held: false,
            };
        }

        let (mean, range) = signal_stats(samples);
        if range < MIN_SIGNAL_RANGE {
            self.reset();
            return PhaseLockOutcome {
                start: default_start,
                count: window_count,
                actual_cycles,
                locked: false,
                held: false,
            };
        }

        let max_estimable_lag = (sample_count.saturating_sub(2)) / 2;
        if hinted_period > max_estimable_lag as f32 {
            self.reset();
            let start =
                self.choose_fallback_start(samples, mean, range, window_count, hinted_period);
            return PhaseLockOutcome {
                start,
                count: window_count,
                actual_cycles,
                locked: false,
                held: false,
            };
        }

        let Some((est_period, correlation)) =
            estimate_period_coarse_to_fine(samples, mean, hinted_period)
        else {
            self.has_template = false;
            self.period = Some(hinted_period);
            self.missed_frames = 0;
            let start =
                self.choose_fallback_start(samples, mean, range, window_count, hinted_period);
            return PhaseLockOutcome {
                start,
                count: window_count,
                actual_cycles,
                locked: false,
                held: false,
            };
        };

        if correlation < MIN_PERIOD_CORRELATION {
            self.has_template = false;
            self.period = Some(hinted_period);
            self.missed_frames = 0;
            let start =
                self.choose_fallback_start(samples, mean, range, window_count, hinted_period);
            return PhaseLockOutcome {
                start,
                count: window_count,
                actual_cycles,
                locked: false,
                held: false,
            };
        }

        let period_changed_sharply = self
            .period
            .is_some_and(|prev| (est_period / prev).ln().abs() > 1.35f32.ln());
        if period_changed_sharply {
            self.has_template = false;
        }
        let tracked_period = match self.period {
            Some(prev) if !period_changed_sharply => prev + 0.28 * (est_period - prev),
            _ => est_period,
        };
        self.period = Some(tracked_period);

        let max_template_start = sample_count
            .saturating_sub(tracked_period.ceil() as usize + 1)
            .min(sample_count.saturating_sub(window_count + 1));

        find_rising_crossings(samples, mean, max_template_start, &mut self.crossings);

        if !self.has_template {
            let start = choose_strongest_landmark(
                samples,
                range,
                &self.crossings,
                max_template_start,
                tracked_period,
            );
            capture_template_into(samples, start, tracked_period, mean, &mut self.template);
            self.has_template = true;
            self.missed_frames = 0;
            self.capture_held(samples, start, window_count, actual_cycles);
            return PhaseLockOutcome {
                start,
                count: window_count,
                actual_cycles,
                locked: true,
                held: false,
            };
        }

        limit_template_candidates(
            &self.crossings,
            tracked_period,
            &mut self.spaced,
            &mut self.limited,
        );
        let candidates: &[usize] = if self.crossings.len() <= MAX_TEMPLATE_CANDIDATES {
            &self.crossings
        } else if self.spaced.len() <= MAX_TEMPLATE_CANDIDATES {
            &self.spaced
        } else {
            &self.limited
        };

        let mut best_start: Option<usize> = None;
        let mut best_score = f32::NEG_INFINITY;
        if !candidates.is_empty() {
            for &start in candidates {
                capture_template_into(
                    samples,
                    start,
                    tracked_period,
                    mean,
                    &mut self.candidate_scratch,
                );
                let score = template_correlation(&self.template, &self.candidate_scratch);
                if score > best_score {
                    best_score = score;
                    best_start = Some(start);
                }
            }
        } else {
            let stride = ((tracked_period / 24.0).round() as usize).max(1);
            let mut start = 1usize;
            while start <= max_template_start {
                capture_template_into(
                    samples,
                    start,
                    tracked_period,
                    mean,
                    &mut self.candidate_scratch,
                );
                let score = template_correlation(&self.template, &self.candidate_scratch);
                if score > best_score {
                    best_score = score;
                    best_start = Some(start);
                }
                start += stride;
            }
        }

        if let Some(start) = best_start
            && best_score >= MIN_LOCK_SCORE
        {
            capture_template_into(
                samples,
                start,
                tracked_period,
                mean,
                &mut self.candidate_scratch,
            );
            let blend = if correlation > 0.8 { 0.12 } else { 0.04 };
            for i in 0..TEMPLATE_SIZE {
                self.template[i] += (self.candidate_scratch[i] - self.template[i]) * blend;
            }
            self.missed_frames = 0;
            self.capture_held(samples, start, window_count, actual_cycles);
            return PhaseLockOutcome {
                start,
                count: window_count,
                actual_cycles,
                locked: true,
                held: false,
            };
        }

        self.missed_frames += 1;
        if self.missed_frames <= HOLD_FRAMES && !self.held_samples.is_empty() {
            return PhaseLockOutcome {
                start: 0,
                count: self.held_samples.len(),
                actual_cycles: self.held_cycles,
                locked: false,
                held: true,
            };
        }

        self.reset();
        self.period = Some(hinted_period);
        let start = self.choose_fallback_start(samples, mean, range, window_count, hinted_period);
        PhaseLockOutcome {
            start,
            count: window_count,
            actual_cycles,
            locked: false,
            held: false,
        }
    }

    fn capture_held(&mut self, samples: &[f32], start: usize, count: usize, cycles: f32) {
        self.held_samples.clear();
        let end = (start + count).min(samples.len());
        self.held_samples.extend_from_slice(&samples[start..end]);
        self.held_cycles = cycles;
    }

    fn choose_fallback_start(
        &mut self,
        samples: &[f32],
        mean: f32,
        range: f32,
        window_count: usize,
        period: f32,
    ) -> usize {
        let max_start = samples.len().saturating_sub(window_count + 1).max(1);
        find_rising_crossings(samples, mean, max_start, &mut self.crossings);
        choose_strongest_landmark(samples, range, &self.crossings, max_start, period)
    }
}

fn signal_stats(samples: &[f32]) -> (f32, f32) {
    let mut sum = 0.0f32;
    let mut min = f32::INFINITY;
    let mut max = f32::NEG_INFINITY;
    for &sample in samples {
        sum += sample;
        if sample < min {
            min = sample;
        }
        if sample > max {
            max = sample;
        }
    }
    (sum / samples.len().max(1) as f32, max - min)
}

fn lag_correlation(samples: &[f32], mean: f32, lag: usize) -> f32 {
    let available = samples.len().saturating_sub(lag);
    if available == 0 {
        return -1.0;
    }
    let stride = (available / 128).max(1);
    let mut product = 0.0f32;
    let mut energy_a = 0.0f32;
    let mut energy_b = 0.0f32;
    let mut index = 0usize;
    while index < available {
        let a = samples[index] - mean;
        let b = samples[index + lag] - mean;
        product += a * b;
        energy_a += a * a;
        energy_b += b * b;
        index += stride;
    }
    let denom = (energy_a * energy_b).sqrt();
    if denom > 1e-9 { product / denom } else { -1.0 }
}

fn estimate_period_coarse_to_fine(
    samples: &[f32],
    mean: f32,
    hinted_period: f32,
) -> Option<(f32, f32)> {
    let max_lag =
        ((hinted_period * 2.0).floor() as usize).min((samples.len().saturating_sub(2)) / 2);
    let min_lag = ((hinted_period * 0.5).floor() as usize).max(MIN_PERIOD_SAMPLES as usize);
    if min_lag > max_lag {
        return None;
    }
    let coarse_step = ((max_lag - min_lag) / 48).max(1);
    let mut best_period = (hinted_period.round() as usize).clamp(min_lag, max_lag);
    let mut best_corr = -1.0f32;
    let mut best_score = f32::NEG_INFINITY;
    let mut second_period = best_period;
    let mut second_score = f32::NEG_INFINITY;

    let score_lag = |lag: usize| -> (f32, f32) {
        let corr = lag_correlation(samples, mean, lag);
        let penalty = (lag as f32 / hinted_period).ln().abs() * 0.055;
        (corr, corr - penalty)
    };

    let mut lag = min_lag;
    while lag <= max_lag {
        let (corr, score) = score_lag(lag);
        if score > best_score {
            if lag.abs_diff(best_period) > coarse_step {
                second_score = best_score;
                second_period = best_period;
            }
            best_score = score;
            best_corr = corr;
            best_period = lag;
        } else if score > second_score && lag.abs_diff(best_period) > coarse_step {
            second_score = score;
            second_period = lag;
        }
        lag += coarse_step;
    }
    let hint_lag = (hinted_period.round() as usize).clamp(min_lag, max_lag);
    let (hint_corr, hint_score) = score_lag(hint_lag);
    if hint_score > best_score {
        if hint_lag.abs_diff(best_period) > coarse_step {
            second_period = best_period;
        }
        best_score = hint_score;
        best_corr = hint_corr;
        best_period = hint_lag;
    } else if hint_score > second_score && hint_lag.abs_diff(best_period) > coarse_step {
        second_period = hint_lag;
    }

    if coarse_step > 1 {
        let peaks = [best_period, second_period];
        let count = if second_period != best_period { 2 } else { 1 };
        for &center in &peaks[..count] {
            let start = center.saturating_sub(coarse_step).max(min_lag);
            let end = (center + coarse_step).min(max_lag);
            for refine_lag in start..=end {
                let (corr, score) = score_lag(refine_lag);
                if score > best_score {
                    best_score = score;
                    best_corr = corr;
                    best_period = refine_lag;
                }
            }
        }
    }

    Some((best_period as f32, best_corr))
}

fn find_rising_crossings(samples: &[f32], mean: f32, max_start: usize, out: &mut Vec<usize>) {
    out.clear();
    let limit = max_start.min(samples.len().saturating_sub(1));
    for idx in 1..=limit {
        if samples[idx - 1] < mean && samples[idx] >= mean {
            out.push(idx);
        }
    }
}

fn choose_strongest_landmark(
    samples: &[f32],
    range: f32,
    candidates: &[usize],
    max_start: usize,
    period: f32,
) -> usize {
    if candidates.is_empty() {
        return (max_start / 2).max(1).min(samples.len().saturating_sub(1));
    }
    let slope_span = ((period / 24.0).round() as usize).clamp(1, 8);
    let inv_range = 1.0 / range.max(MIN_SIGNAL_RANGE);
    let half_max = (max_start as f32 * 0.5).max(1.0);
    let mut best_start = candidates[0];
    let mut best_score = f32::NEG_INFINITY;
    for &candidate in candidates {
        let before = samples[candidate.saturating_sub(slope_span)];
        let after = samples[(candidate + slope_span).min(samples.len() - 1)];
        let slope = (after - before) * inv_range;
        let center_pref = 1.0 - (candidate as f32 - half_max).abs() / half_max;
        let score = slope + center_pref * 0.015;
        if score > best_score {
            best_score = score;
            best_start = candidate;
        }
    }
    best_start
}

fn limit_template_candidates(
    candidates: &[usize],
    period: f32,
    spaced: &mut Vec<usize>,
    limited: &mut Vec<usize>,
) {
    if candidates.len() <= MAX_TEMPLATE_CANDIDATES {
        return;
    }
    let min_spacing = ((period / 8.0).round() as usize).max(1);
    spaced.clear();
    for &c in candidates {
        if spaced.last().is_none_or(|&last| c - last >= min_spacing) {
            spaced.push(c);
        }
    }
    if spaced.len() <= MAX_TEMPLATE_CANDIDATES {
        return;
    }
    limited.clear();
    let last_idx = spaced.len() - 1;
    for i in 0..MAX_TEMPLATE_CANDIDATES {
        let src =
            (i * last_idx + (MAX_TEMPLATE_CANDIDATES - 1) / 2) / (MAX_TEMPLATE_CANDIDATES - 1);
        let candidate = spaced[src];
        if limited.last().copied() != Some(candidate) {
            limited.push(candidate);
        }
    }
}

fn capture_template_into(
    samples: &[f32],
    start: usize,
    period: f32,
    mean: f32,
    out: &mut [f32; TEMPLATE_SIZE],
) {
    let step = period / TEMPLATE_SIZE as f32;
    let max_idx = samples.len().saturating_sub(1);
    for (i, slot) in out.iter_mut().enumerate() {
        let pos = start as f32 + i as f32 * step;
        let lo = (pos.floor() as usize).min(max_idx);
        let hi = (lo + 1).min(max_idx);
        let frac = (pos - lo as f32).clamp(0.0, 1.0);
        *slot = samples[lo] + (samples[hi] - samples[lo]) * frac - mean;
    }
}

fn template_correlation(a: &[f32; TEMPLATE_SIZE], b: &[f32; TEMPLATE_SIZE]) -> f32 {
    let mut product = 0.0f32;
    let mut energy_a = 0.0f32;
    let mut energy_b = 0.0f32;
    for i in 0..TEMPLATE_SIZE {
        product += a[i] * b[i];
        energy_a += a[i] * a[i];
        energy_b += b[i] * b[i];
    }
    let denom = (energy_a * energy_b).sqrt();
    if denom > 1e-9 { product / denom } else { -1.0 }
}

fn resample_window(samples: &[f32], target_points: usize, out: &mut Vec<f32>) {
    out.clear();
    if samples.is_empty() || target_points == 0 {
        return;
    }
    if samples.len() <= target_points {
        out.extend_from_slice(samples);
        return;
    }
    // Linearly resample to `target_points` when window is moderately larger,
    // or peak-preserving min/max pairs when heavily decimated (> 2x).
    if samples.len() <= target_points * 2 {
        let max_idx = samples.len() - 1;
        let denom = (target_points - 1).max(1) as f32;
        for i in 0..target_points {
            let pos = (i as f32 / denom) * max_idx as f32;
            let lo = (pos.floor() as usize).min(max_idx);
            let hi = (lo + 1).min(max_idx);
            let frac = pos - lo as f32;
            out.push(samples[lo] + (samples[hi] - samples[lo]) * frac);
        }
    } else {
        let buckets = (target_points / 2).max(1);
        let samples_per_bucket = samples.len() as f32 / buckets as f32;
        for bucket in 0..buckets {
            let b_start = (bucket as f32 * samples_per_bucket) as usize;
            let b_end = (((bucket + 1) as f32 * samples_per_bucket) as usize)
                .max(b_start + 1)
                .min(samples.len());
            let mut min_v = samples[b_start];
            let mut max_v = min_v;
            let mut min_i = b_start;
            let mut max_i = b_start;
            for (offset, &v) in samples[b_start..b_end].iter().enumerate() {
                let idx = b_start + offset;
                if v < min_v {
                    min_v = v;
                    min_i = idx;
                }
                if v > max_v {
                    max_v = v;
                    max_i = idx;
                }
            }
            if min_i <= max_i {
                out.push(min_v);
                out.push(max_v);
            } else {
                out.push(max_v);
                out.push(min_v);
            }
        }
    }
}

/// Off-audio-thread scope analyzer producing compact Binary Scope Frame v2 payloads.
pub struct ScopeAnalyzer {
    linear_scratch: Box<[f32]>,
    phase_lock: RustPhaseLock,
    fft: Box<Radix2Fft1024>,
    waveform_out: Vec<f32>,
    spectrum_out: Vec<u8>,
    encoded: Vec<u8>,
    last_seq: u32,
    last_request: ScopeRequest,
    has_cache: bool,
}

impl Default for ScopeAnalyzer {
    fn default() -> Self {
        Self::new()
    }
}

impl ScopeAnalyzer {
    pub fn new() -> Self {
        Self {
            linear_scratch: vec![0.0f32; SCOPE_ANALYSIS_WINDOW].into_boxed_slice(),
            phase_lock: RustPhaseLock::new(),
            fft: Box::new(Radix2Fft1024::new()),
            waveform_out: Vec::with_capacity(1024),
            spectrum_out: Vec::with_capacity(128),
            encoded: Vec::with_capacity(SCOPE_V2_HEADER_BYTES + 1024 * 4 + 128),
            last_seq: 0,
            last_request: ScopeRequest::default(),
            has_cache: false,
        }
    }

    /// Analyze the latest audio from `tap` and return a compact Binary Scope Frame v2 slice.
    pub fn encode_v2(&mut self, tap: &ScopeAudioTap, req: ScopeRequest) -> &[u8] {
        let req = req.sanitized();
        let current_seq = tap.seq();
        if self.has_cache && current_seq == self.last_seq && self.last_request == req {
            return &self.encoded;
        }

        let (count, sample_rate, hz, seq) = tap.snapshot_tail(&mut self.linear_scratch);
        let safe_sr = if sample_rate.is_finite() && sample_rate > 0.0 {
            sample_rate
        } else {
            44_100.0
        };
        let safe_hz = if hz.is_finite() && hz > 0.0 {
            hz
        } else {
            220.0
        };

        let samples = &self.linear_scratch[..count];
        // Compute recent peak across the newest ~20ms window for snappy metering.
        let peak_window = samples.len().min(1024);
        let peak = samples[samples.len().saturating_sub(peak_window)..]
            .iter()
            .fold(0.0f32, |acc, &s| acc.max(s.abs()));
        let is_silent = peak < 1e-5;

        let mut flags = if is_silent { SCOPE_V2_FLAG_SILENT } else { 0 };
        let mut waveform_cycles = req.cycles;
        self.waveform_out.clear();
        self.spectrum_out.clear();

        if req.need_waveform && count >= 2 {
            if is_silent {
                self.phase_lock.reset();
                self.waveform_out.resize(req.waveform_points as usize, 0.0);
                flags |= SCOPE_V2_FLAG_PREWINDOWED;
            } else {
                let outcome = self
                    .phase_lock
                    .resolve(samples, safe_hz, safe_sr, req.cycles);
                waveform_cycles = outcome.actual_cycles;
                if outcome.locked {
                    flags |= SCOPE_V2_FLAG_LOCKED;
                }
                if outcome.held {
                    flags |= SCOPE_V2_FLAG_HOLD;
                }
                flags |= SCOPE_V2_FLAG_PREWINDOWED;
                let source: &[f32] = if outcome.held {
                    &self.phase_lock.held_samples
                } else {
                    let end = (outcome.start + outcome.count).min(count);
                    &samples[outcome.start..end]
                };
                resample_window(source, req.waveform_points as usize, &mut self.waveform_out);
            }
        }

        if req.need_spectrum {
            if is_silent {
                self.spectrum_out.resize(req.spectrum_bins as usize, 0);
            } else {
                self.fft.compute_log_bins(
                    samples,
                    safe_sr,
                    req.spectrum_bins as usize,
                    &mut self.spectrum_out,
                );
            }
        }

        let waveform_len = self.waveform_out.len().min(u16::MAX as usize) as u16;
        let spectrum_len = self.spectrum_out.len().min(u16::MAX as usize) as u16;

        self.encoded.clear();
        self.encoded.extend_from_slice(&SCOPE_V2_MAGIC);
        self.encoded.extend_from_slice(&seq.to_le_bytes());
        self.encoded.extend_from_slice(&safe_sr.to_le_bytes());
        self.encoded.extend_from_slice(&safe_hz.to_le_bytes());
        self.encoded.extend_from_slice(&peak.to_le_bytes());
        self.encoded.extend_from_slice(&flags.to_le_bytes());
        self.encoded.extend_from_slice(&waveform_len.to_le_bytes());
        self.encoded.extend_from_slice(&spectrum_len.to_le_bytes());
        self.encoded
            .extend_from_slice(&waveform_cycles.to_le_bytes());

        for &sample in &self.waveform_out[..waveform_len as usize] {
            self.encoded.extend_from_slice(&sample.to_le_bytes());
        }
        self.encoded
            .extend_from_slice(&self.spectrum_out[..spectrum_len as usize]);

        self.last_seq = seq;
        self.last_request = req;
        self.has_cache = true;
        &self.encoded
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn scope_tap_push_and_snapshot_preserve_chronological_order() {
        let tap = ScopeAudioTap::new(48_000.0);
        let block1: Vec<f32> = (0..100).map(|i| (i as f32) / 100.0).collect();
        tap.push_block(&block1, 48_000.0, 220.0);
        let block2 = [0.25f32, -0.5, 0.75];
        tap.push_block(&block2, 48_000.0, 440.0);

        let mut out = [0.0f32; 5];
        let (len, sr, hz, seq) = tap.snapshot_tail(&mut out);
        assert_eq!(len, 5);
        assert_eq!(sr, 48_000.0);
        assert_eq!(hz, 440.0);
        assert_eq!(seq, 2);
        assert!((out[0] - 0.98).abs() < 1e-5);
        assert!((out[1] - 0.99).abs() < 1e-5);
        assert_eq!(&out[2..5], &[0.25, -0.5, 0.75]);
    }

    #[test]
    fn analyzer_encodes_v2_waveform_and_spectrum_compactly() {
        let tap = ScopeAudioTap::new(48_000.0);
        let samples: Vec<f32> = (0..2048)
            .map(|i| (2.0 * PI * 440.0 * i as f32 / 48_000.0).sin() * 0.8)
            .collect();
        tap.push_block(&samples, 48_000.0, 440.0);

        let mut analyzer = ScopeAnalyzer::new();
        let req = ScopeRequest::from_query(Some("v=2&cycles=2&need=both&points=256&bins=64"));
        let bytes = analyzer.encode_v2(&tap, req);

        assert_eq!(&bytes[0..4], b"CS02");
        let seq = u32::from_le_bytes(bytes[4..8].try_into().unwrap());
        let sr = f32::from_le_bytes(bytes[8..12].try_into().unwrap());
        let hz = f32::from_le_bytes(bytes[12..16].try_into().unwrap());
        let peak = f32::from_le_bytes(bytes[16..20].try_into().unwrap());
        let flags = u32::from_le_bytes(bytes[20..24].try_into().unwrap());
        let wave_len = u16::from_le_bytes(bytes[24..26].try_into().unwrap()) as usize;
        let spec_len = u16::from_le_bytes(bytes[26..28].try_into().unwrap()) as usize;

        assert_eq!(seq, 1);
        assert_eq!(sr, 48_000.0);
        assert_eq!(hz, 440.0);
        assert!(peak > 0.75);
        assert_eq!(flags & SCOPE_V2_FLAG_SILENT, 0);
        assert_ne!(flags & SCOPE_V2_FLAG_PREWINDOWED, 0);
        assert!(wave_len > 0 && wave_len <= 256);
        assert_eq!(spec_len, 64);
        assert_eq!(bytes.len(), SCOPE_V2_HEADER_BYTES + wave_len * 4 + spec_len);

        let spectrum = &bytes[SCOPE_V2_HEADER_BYTES + wave_len * 4..];
        let max_bin = spectrum.iter().copied().max().unwrap_or(0);
        assert!(
            max_bin > 150,
            "expected strong 440Hz FFT peak, got {max_bin}"
        );
    }

    #[test]
    fn analyzer_reports_silence_and_caches_unchanged_sequence() {
        let tap = ScopeAudioTap::new(48_000.0);
        tap.push_block(&[0.0; 256], 48_000.0, 220.0);

        let mut analyzer = ScopeAnalyzer::new();
        let req = ScopeRequest::from_query(Some("v=2&need=spec&bins=32"));
        let first = analyzer.encode_v2(&tap, req).to_vec();
        let flags = u32::from_le_bytes(first[20..24].try_into().unwrap());
        assert_ne!(flags & SCOPE_V2_FLAG_SILENT, 0);
        assert_eq!(first.len(), SCOPE_V2_HEADER_BYTES + 32);

        let second = analyzer.encode_v2(&tap, req);
        assert_eq!(first.as_slice(), second);
    }

    #[test]
    fn analyzer_emits_zero_waveform_when_recent_tail_is_silent() {
        let tap = ScopeAudioTap::new(48_000.0);
        let tone: Vec<f32> = (0..3072)
            .map(|i| (2.0 * PI * 400.0 * i as f32 / 48_000.0).sin())
            .collect();
        tap.push_block(&tone, 48_000.0, 400.0);

        let mut analyzer = ScopeAnalyzer::new();
        let req = ScopeRequest::from_query(Some("v=2&cycles=2&need=both&points=256&bins=32"));
        let active = analyzer.encode_v2(&tap, req);
        assert_eq!(
            u32::from_le_bytes(active[20..24].try_into().unwrap()) & SCOPE_V2_FLAG_SILENT,
            0
        );

        // Push 1,024 silent samples while the 4,096-sample ring still holds earlier tone.
        tap.push_block(&[0.0f32; 1024], 48_000.0, 400.0);
        let silent_frame = analyzer.encode_v2(&tap, req);
        let peak = f32::from_le_bytes(silent_frame[16..20].try_into().unwrap());
        let flags = u32::from_le_bytes(silent_frame[20..24].try_into().unwrap());
        let wave_len = u16::from_le_bytes(silent_frame[24..26].try_into().unwrap()) as usize;
        assert_eq!(peak, 0.0);
        assert_ne!(flags & SCOPE_V2_FLAG_SILENT, 0);
        assert_ne!(flags & SCOPE_V2_FLAG_PREWINDOWED, 0);
        assert_eq!(wave_len, 256);
        let wave_bytes = &silent_frame[SCOPE_V2_HEADER_BYTES..SCOPE_V2_HEADER_BYTES + wave_len * 4];
        let max_wave = wave_bytes
            .chunks_exact(4)
            .map(|c| f32::from_le_bytes(c.try_into().unwrap()).abs())
            .fold(0.0f32, f32::max);
        assert_eq!(max_wave, 0.0, "silent frame must not carry loud waveform");
    }

    #[cfg(debug_assertions)]
    #[test]
    fn scope_tap_push_block_does_not_allocate() {
        let tap = ScopeAudioTap::new(48_000.0);
        let block = [0.25f32; 128];
        assert_no_alloc::assert_no_alloc(|| {
            tap.push_block(&block, 48_000.0, 220.0);
        });
    }
}
