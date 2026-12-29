import { useCallback, useEffect, useRef, useState } from "react";
import {
	ATTACK_WIDTH_SCALE,
	clamp01,
	clientToSvgPoint,
	DECAY_WIDTH_SCALE,
	type EnvelopeHandle,
	MOD_ENV_X_MAX,
	type ModEnvPreviewMode,
	RELEASE_WIDTH_SCALE,
	widthToSeconds,
} from "./modEnvelopePreview";

type UseModEnvelopePreviewDragOptions = {
	envGeometry: {
		x0: number;
		x1: number;
		x2: number;
		x3: number;
		x4: number;
		top: number;
		bottom: number;
	};
	previewSvgRef: React.RefObject<SVGSVGElement | null>;
	mode: ModEnvPreviewMode;
	setModEnvAttack: (value: number) => void;
	setModEnvDecay: (value: number) => void;
	setModEnvSustain: (value: number) => void;
	setModEnvRelease: (value: number) => void;
};

const MOD_ENV_SUSTAIN_SPAN = (56 - 8) * 0.78;

export function useModEnvelopePreviewDrag({
	envGeometry,
	previewSvgRef,
	mode,
	setModEnvAttack,
	setModEnvDecay,
	setModEnvSustain,
	setModEnvRelease,
}: UseModEnvelopePreviewDragOptions) {
	const [dragHandle, setDragHandleState] = useState<EnvelopeHandle | null>(
		null,
	);
	const activePointerIdRef = useRef<number | null>(null);

	const setDragHandle = useCallback(
		(handle: EnvelopeHandle | null, pointerId?: number) => {
			if (handle === null) {
				activePointerIdRef.current = null;
				setDragHandleState(null);
				return;
			}
			if (activePointerIdRef.current !== null) {
				return;
			}
			activePointerIdRef.current = pointerId ?? null;
			setDragHandleState(handle);
		},
		[],
	);

	useEffect(() => {
		if (!dragHandle) {
			return;
		}

		const onPointerMove = (event: PointerEvent) => {
			if (
				activePointerIdRef.current !== null &&
				event.pointerId !== activePointerIdRef.current
			) {
				return;
			}
			const svg = previewSvgRef.current;
			if (!svg) {
				return;
			}

			const point = clientToSvgPoint(event, svg);
			const geo = envGeometry;

			if (dragHandle === "attack") {
				const x = Math.max(geo.x0, Math.min(geo.x2 - 2, point.x));
				setModEnvAttack(widthToSeconds(x - geo.x0, ATTACK_WIDTH_SCALE));
				return;
			}

			if (dragHandle === "decaySustain") {
				const x = Math.max(geo.x1 + 2, Math.min(geo.x4 - 2, point.x));
				setModEnvDecay(widthToSeconds(x - geo.x1, DECAY_WIDTH_SCALE));
				if (mode === "adsr") {
					const y = Math.max(geo.top, Math.min(geo.bottom, point.y));
					setModEnvSustain(clamp01((geo.bottom - y) / MOD_ENV_SUSTAIN_SPAN));
				}
				return;
			}

			const x = Math.max(geo.x3 + 2, Math.min(MOD_ENV_X_MAX, point.x));
			setModEnvRelease(widthToSeconds(x - geo.x3, RELEASE_WIDTH_SCALE));
		};

		const onPointerUp = (event: PointerEvent) => {
			if (
				activePointerIdRef.current !== null &&
				event.pointerId !== activePointerIdRef.current
			) {
				return;
			}
			activePointerIdRef.current = null;
			setDragHandleState(null);
		};

		window.addEventListener("pointermove", onPointerMove);
		window.addEventListener("pointerup", onPointerUp);
		window.addEventListener("pointercancel", onPointerUp);
		return () => {
			window.removeEventListener("pointermove", onPointerMove);
			window.removeEventListener("pointerup", onPointerUp);
			window.removeEventListener("pointercancel", onPointerUp);
		};
	}, [
		dragHandle,
		envGeometry,
		mode,
		previewSvgRef,
		setModEnvAttack,
		setModEnvDecay,
		setModEnvRelease,
		setModEnvSustain,
	]);

	return {
		dragHandle,
		setDragHandle,
	};
}
