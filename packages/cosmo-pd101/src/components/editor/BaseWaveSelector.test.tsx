import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { BaseWaveSelector } from "./BaseWaveSelector";

vi.mock("./BaseWaveformIcon", () => ({
	BaseWaveformIcon: () => <div data-testid="wave-icon" />,
}));

describe("BaseWaveSelector", () => {
	it("changes waveform when enabled", () => {
		const onChange = vi.fn();
		render(
			<BaseWaveSelector
				title="Wave"
				waveSlot="1A"
				value="sine"
				onChange={onChange}
				disabled={false}
			/>,
		);
		const lock = screen.getByRole("button", { name: /Lock Wave/i });
		fireEvent.click(lock);
		expect(lock).toHaveAttribute("aria-pressed", "true");
		fireEvent.click(screen.getByRole("button", { name: /saw/i }));
		fireEvent.click(lock);
		expect(onChange).toHaveBeenCalledWith("saw");
	});
});
