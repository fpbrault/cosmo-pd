import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { useSynthUiStore } from "@/features/synth/synthUiStore";
import SynthSidebarButtons from "./SynthSidebarButtons";

it("provides four sidebar keys including all three advanced views", () => {
	render(<SynthSidebarButtons />);
	expect(screen.getAllByRole("button")).toHaveLength(4);
	expect(screen.getAllByRole("button").at(-1)).toBe(
		screen.getByRole("button", { name: /midi/i }),
	);
	for (const [name, mode] of [
		[/^fx$/i, "fx"],
		[/^mod$/i, "mod"],
		[/^main$/i, "phase"],
	] as const) {
		fireEvent.click(screen.getByRole("button", { name }));
		expect(useSynthUiStore.getState().mainPanelMode).toBe(mode);
	}
	fireEvent.click(screen.getByRole("button", { name: /midi/i }));
	expect(useSynthUiStore.getState().midiLearnOpen).toBe(true);
	expect(screen.queryByRole("button", { name: /global/i })).toBeNull();
});
