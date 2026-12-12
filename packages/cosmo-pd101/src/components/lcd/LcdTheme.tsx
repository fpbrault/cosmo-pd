import { createContext, type ReactNode, useContext, useState } from "react";

const palette = {
	Classic: "bg-[var(--lcd-glass)] [--lcd-glass:#b8cec5] text-[#20352f]",
	"Blue Ice": "bg-[var(--lcd-glass)] [--lcd-glass:#bdd2db] text-[#253e50]",
	Olive: "bg-[var(--lcd-glass)] [--lcd-glass:#b6ba87] text-[#30351b]",
	Amber: "bg-[var(--lcd-glass)] [--lcd-glass:#e5af59] text-[#402a12]",
	Negative: "bg-[var(--lcd-glass)] [--lcd-glass:#182c29] text-[#a8d6bd]",
};
const key = "cosmo-pd101-lcd";
type Theme = keyof typeof palette;
function valid(name: string | null): name is Theme {
	return !!name && Object.hasOwn(palette, name);
}
const ThemeContext = createContext<{
	name: Theme;
	choose: (name: string) => void;
} | null>(null);
export function LcdThemeProvider({ children }: { children: ReactNode }) {
	const [name, setName] = useState<Theme>(() => {
		try {
			const saved = localStorage.getItem(key);
			if (valid(saved)) return saved;
		} catch {}
		return "Classic";
	});
	function choose(next: string) {
		if (!valid(next)) return;
		setName(next);
		try {
			localStorage.setItem(key, next);
		} catch {
			// Private webviews may disable storage. Keep the session preference.
		}
	}
	return (
		<ThemeContext.Provider value={{ name, choose }}>
			{children}
		</ThemeContext.Provider>
	);
}
export function useLcdPalette() {
	return palette[useContext(ThemeContext)?.name ?? "Classic"];
}
export function LcdThemePicker() {
	const theme = useContext(ThemeContext);
	if (!theme) return null;
	return (
		<label className="text-cz-cream flex items-center justify-between font-mono text-xs">
			LCD
			<select
				className="select select-sm w-32"
				value={theme.name}
				onChange={(e) => theme.choose(e.target.value)}
			>
				{Object.keys(palette).map((name) => (
					<option key={name}>{name}</option>
				))}
			</select>
		</label>
	);
}
