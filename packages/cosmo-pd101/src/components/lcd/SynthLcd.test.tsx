import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LcdProvider, parameterReadout, useLcd } from "./LcdFeedback";
import { LcdGlass } from "./LcdGlass";
import { SynthLcd } from "./SynthLcd";

function Harness({ id = "Brass" }: { id?: string }) {
	const lcd = useLcd();
	return (
		<div data-theme="cosmo">
			<SynthLcd idle={{ title: id, label: "INT FACTORY" }} presetId={id} />
			<button
				type="button"
				onClick={() =>
					lcd?.show(parameterReadout("Brightness", "75", 75, 0, 100))
				}
			>
				Edit
			</button>
			<button
				type="button"
				onClick={() =>
					lcd?.show({ title: "WRITE ERROR", label: "FAILED", duration: 0 })
				}
			>
				Fail
			</button>
		</div>
	);
}
describe("two-line instrument display", () => {
	afterEach(() => vi.useRealTimers());
	it("retains edits through a held drag and restores the preset after release", () => {
		vi.useFakeTimers();
		render(
			<LcdProvider>
				<Harness />
			</LcdProvider>,
		);
		const edit = screen.getByText("Edit");
		fireEvent.pointerEnter(edit);
		expect(screen.getByRole("status")).toHaveTextContent("Brass INT FACTORY");
		fireEvent.gotPointerCapture(edit);
		fireEvent.click(edit);
		act(() => {
			vi.advanceTimersByTime(2000);
		});
		expect(screen.getByRole("status")).toHaveTextContent("Brass Brightness 75");
		fireEvent.lostPointerCapture(edit);
		act(() => {
			vi.advanceTimersByTime(1499);
		});
		expect(screen.getByRole("status")).toHaveTextContent("Brightness 75");
		act(() => {
			vi.advanceTimersByTime(1);
		});
		expect(screen.getByRole("status")).toHaveTextContent("Brass INT FACTORY");
	});
	it("keeps errors visible until replaced and resets on preset selection", () => {
		vi.useFakeTimers();
		const { rerender } = render(
			<LcdProvider>
				<Harness />
			</LcdProvider>,
		);
		fireEvent.click(screen.getByText("Fail"));
		act(() => {
			vi.advanceTimersByTime(10000);
		});
		expect(screen.getByRole("status")).toHaveTextContent("WRITE ERROR");
		rerender(
			<LcdProvider>
				<Harness id="Bass" />
			</LcdProvider>,
		);
		expect(screen.getByRole("status")).toHaveTextContent("Bass INT FACTORY");
	});
	it("places zero in the middle even for asymmetric detune ranges", () => {
		expect(
			parameterReadout("Fine", "0", 0, -64, 63, undefined, true).meter,
		).toBe(0.5);
	});

	it.each(["9.1Hz", "10.0Hz", "200.0Hz", "1200ms", "-12.5dB"])(
		"keeps the meter alongside %s",
		(value) => {
			const { container } = render(
				<LcdGlass label="Rate" value={value} meter={0.5} />,
			);
			expect(container.querySelectorAll("svg > rect")).toHaveLength(16);
			expect(
				container.querySelectorAll('svg > rect[opacity="1"]'),
			).toHaveLength(8);
		},
	);
	it("tracks the knob arc for a logarithmic frequency", () => {
		expect(
			parameterReadout(
				"Cutoff",
				"1kHz",
				1000,
				100,
				10000,
				undefined,
				false,
				"exponential2",
			).meter,
		).toBeCloseTo(0.5);
	});
});
