import {
	createContext,
	type ReactNode,
	type RefObject,
	useContext,
	useMemo,
} from "react";
import type { ScopeFrame } from "@/features/synth/runtime/synthRuntime";

type ScopeFrameCallback = (frame: ScopeFrame) => void;

interface ScopeContextType {
	analyserNodeRef: RefObject<AnalyserNode | null>;
	audioCtxRef: RefObject<AudioContext | null>;
	effectivePitchHz: number;
	scopePerformanceMode?: "standard" | "constrained";
	subscribeScopeFrames?: (onFrame: ScopeFrameCallback) => () => void;
}

const ScopeContext = createContext<ScopeContextType | undefined>(undefined);

export const ScopeProvider = ({
	children,
	analyserNodeRef,
	audioCtxRef,
	effectivePitchHz,
	scopePerformanceMode,
	subscribeScopeFrames,
}: {
	children: ReactNode;
	analyserNodeRef: RefObject<AnalyserNode | null>;
	audioCtxRef: RefObject<AudioContext | null>;
	effectivePitchHz: number;
	scopePerformanceMode?: "standard" | "constrained";
	subscribeScopeFrames?: (onFrame: ScopeFrameCallback) => () => void;
}) => {
	const value = useMemo(
		() => ({
			analyserNodeRef,
			audioCtxRef,
			effectivePitchHz,
			scopePerformanceMode,
			subscribeScopeFrames,
		}),
		[
			analyserNodeRef,
			audioCtxRef,
			effectivePitchHz,
			scopePerformanceMode,
			subscribeScopeFrames,
		],
	);

	return (
		<ScopeContext.Provider value={value}>{children}</ScopeContext.Provider>
	);
};

export const useScopeContext = () => {
	const context = useContext(ScopeContext);
	if (!context) {
		throw new Error("useScopeContext must be used within a ScopeProvider");
	}
	return context;
};
