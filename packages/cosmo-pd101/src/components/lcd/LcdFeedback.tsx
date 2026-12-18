import { createContext, type ReactNode, useContext, useRef } from "react";
import {
	type KnobCurve,
	normalizeValueCurved,
} from "../controls/knob/knobGeometry";

export interface Readout {
	title?: string;
	status?: string;
	label: string;
	value?: string;
	highlight?: string | { start: number; length: number };
	meter?: number;
	bipolar?: boolean;
	duration?: number;
}

type Listener = (message: Readout | null) => void;
const LcdContext = createContext<{
	show: Listener;
	subscribe: (fn: Listener) => () => void;
} | null>(null);

// One channel per instrument. Only the display subscribes to rapid edits.
export function LcdProvider({ children }: { children: ReactNode }) {
	const listener = useRef<Listener | null>(null);
	const channel = useRef({
		show: (message: Readout | null) => listener.current?.(message),
		subscribe: (fn: Listener) => {
			listener.current = fn;
			return () => {
				listener.current = null;
			};
		},
	});
	return (
		<LcdContext.Provider value={channel.current}>
			{children}
		</LcdContext.Provider>
	);
}
export function useLcd() {
	return useContext(LcdContext);
}

export function parameterReadout(
	label: string,
	value: string,
	n: number,
	min: number,
	max: number,
	title?: string,
	bipolar = false,
	curve: KnobCurve = "linear",
): Readout {
	const centered = bipolar && min < 0 && max > 0;
	const ratio = centered
		? 0.5 + (0.5 * n) / (n < 0 ? -min : max)
		: normalizeValueCurved(n, min, max, curve);
	return {
		title,
		label,
		value: value.replace("−", "-"),
		meter: Math.max(0, Math.min(1, ratio)),
		bipolar: centered,
	};
}
