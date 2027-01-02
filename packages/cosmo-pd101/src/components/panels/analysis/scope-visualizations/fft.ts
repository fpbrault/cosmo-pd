type FftPlan = {
	size: number;
	hann: Float32Array;
	cosTable: Float32Array;
	sinTable: Float32Array;
	bitRev: Uint16Array;
	real: Float32Array;
	imag: Float32Array;
	magnitudes: Float32Array;
};

const fftPlanCache = new Map<number, FftPlan>();

export function nearestPowerOfTwo(value: number, min = 32, max = 2048): number {
	const clamped = Math.max(min, Math.min(max, value));
	let size = min;
	while (size * 2 <= clamped) {
		size *= 2;
	}
	return size;
}

function getFftPlan(size: number): FftPlan {
	const existing = fftPlanCache.get(size);
	if (existing) return existing;

	const hann = new Float32Array(size);
	const denom = Math.max(1, size - 1);
	for (let i = 0; i < size; i++) {
		hann[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / denom);
	}

	const half = size >> 1;
	const cosTable = new Float32Array(half);
	const sinTable = new Float32Array(half);
	for (let i = 0; i < half; i++) {
		const angle = (-2 * Math.PI * i) / size;
		cosTable[i] = Math.cos(angle);
		sinTable[i] = Math.sin(angle);
	}

	const bits = Math.round(Math.log2(size));
	const bitRev = new Uint16Array(size);
	for (let i = 0; i < size; i++) {
		let reversed = 0;
		let value = i;
		for (let bit = 0; bit < bits; bit++) {
			reversed = (reversed << 1) | (value & 1);
			value >>= 1;
		}
		bitRev[i] = reversed;
	}

	const plan: FftPlan = {
		size,
		hann,
		cosTable,
		sinTable,
		bitRev,
		real: new Float32Array(size),
		imag: new Float32Array(size),
		magnitudes: new Float32Array(half),
	};
	fftPlanCache.set(size, plan);
	return plan;
}

/**
 * Computes normalized linear magnitudes for bins `[0 .. fftSize / 2)` from the
 * tail of `samples` using a cached Radix-2 Cooley-Tukey FFT.
 *
 * Returns a shared scratch `Float32Array` owned by the plan — consume before
 * the next call with the same `fftSize`.
 */
export function computeFftMagnitudes(
	samples: Float32Array | Uint8Array,
	requestedSize: number,
): Float32Array {
	const size = nearestPowerOfTwo(Math.min(requestedSize, samples.length));
	const plan = getFftPlan(size);
	const { hann, cosTable, sinTable, bitRev, real, imag, magnitudes } = plan;

	if (samples.length < size) {
		magnitudes.fill(0);
		return magnitudes;
	}

	const offset = samples.length - size;
	if (samples instanceof Uint8Array) {
		for (let i = 0; i < size; i++) {
			const rev = bitRev[i];
			real[rev] = (((samples[offset + i] ?? 128) - 128) / 128) * hann[i];
			imag[rev] = 0;
		}
	} else {
		for (let i = 0; i < size; i++) {
			const rev = bitRev[i];
			real[rev] = (samples[offset + i] ?? 0) * hann[i];
			imag[rev] = 0;
		}
	}

	for (let step = 2; step <= size; step <<= 1) {
		const halfStep = step >> 1;
		const tableStride = size / step;
		for (let group = 0; group < size; group += step) {
			for (let k = 0; k < halfStep; k++) {
				const twiddleIndex = k * tableStride;
				const wr = cosTable[twiddleIndex];
				const wi = sinTable[twiddleIndex];
				const even = group + k;
				const odd = even + halfStep;
				const oddR = real[odd];
				const oddI = imag[odd];
				const tr = wr * oddR - wi * oddI;
				const ti = wr * oddI + wi * oddR;
				real[odd] = real[even] - tr;
				imag[odd] = imag[even] - ti;
				real[even] += tr;
				imag[even] += ti;
			}
		}
	}

	const invSize = 1 / size;
	const half = size >> 1;
	for (let i = 0; i < half; i++) {
		const r = real[i];
		const im = imag[i];
		magnitudes[i] = Math.sqrt(r * r + im * im) * invSize;
	}

	return magnitudes;
}
