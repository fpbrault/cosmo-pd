import {
	type ScopeColorTheme,
	useGlobalSynthSettings,
} from "@/features/synth/globalSynthSettingsStore";

const palette: Record<ScopeColorTheme, string> = {
	vintage: "bg-[var(--lcd-glass)] [--lcd-glass:#b8cec5] text-[#20352f]",
	plasma: "bg-[var(--lcd-glass)] [--lcd-glass:#bdd2db] text-[#253e50]",
	amber: "bg-[var(--lcd-glass)] [--lcd-glass:#e5af59] text-[#402a12]",
	jade: "bg-[var(--lcd-glass)] [--lcd-glass:#182c29] text-[#a8d6bd]",
};

export function useLcdPalette(): string {
	return useGlobalSynthSettings((state) => palette[state.scopeColorTheme]);
}
