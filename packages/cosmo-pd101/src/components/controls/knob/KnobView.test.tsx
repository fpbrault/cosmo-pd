import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import KnobView from "./KnobView";

describe("KnobView", () => {
	it.each(["default", "muted", "light", "dark"] as const)(
		"uses the graphite face and ivory pointer for %s",
		(variant) => {
			const { container } = render(
				<KnobView
					normalizedValue={0.5}
					variant={variant}
					colorOverride="#ff0000"
				/>,
			);
			expect(container.querySelector("linearGradient stop")).toHaveAttribute(
				"stop-color",
				"#424245",
			);
			expect(container.querySelector("g line")).toHaveAttribute(
				"stroke",
				"#fff9eb",
			);
			expect(
				container.querySelector('path[stroke="var(--knob-value-color)"]'),
			).toBeInTheDocument();
		},
	);
	it("tints both face stops on accent controls while keeping the pointer ivory", () => {
		const { container } = render(
			<KnobView normalizedValue={0} variant="accent" colorOverride="#e45b61" />,
		);
		const stops = container.querySelectorAll(
			"linearGradient:first-of-type stop",
		);
		expect(stops).toHaveLength(2);
		for (const stop of stops)
			expect(stop.getAttribute("stop-color")).toContain(
				"var(--knob-value-color)",
			);
		expect(container.querySelector("g line")).toHaveAttribute(
			"stroke",
			"#fff9eb",
		);
	});
	it("renders thin track by default and thicker track on hover", () => {
		const { container, rerender } = render(
			<KnobView normalizedValue={0.5} hovered={false} />,
		);

		const track = container.querySelector(
			'path[stroke="var(--knob-track-color)"]',
		);
		expect(track).toHaveAttribute("stroke-width", "2");

		rerender(<KnobView normalizedValue={0.5} hovered={true} />);
		expect(track).toHaveAttribute("stroke-width", "3");
	});

	it("renders modulation trail as smooth arc segments", () => {
		const { container } = render(
			<KnobView
				normalizedValue={0.45}
				modulatedNorm={0.8}
				modTrailDuration={240}
			/>,
		);

		expect(
			container.querySelector('path[stroke-opacity="0.55"]'),
		).toBeInTheDocument();
		expect(
			container.querySelector(
				'circle[fill="var(--knob-value-color)"][fill-opacity="0.95"]',
			),
		).toBeInTheDocument();
	});

	it("does not render modulation trail when modulatedNorm is absent", () => {
		const { container } = render(<KnobView normalizedValue={0.5} />);

		expect(container.querySelector('path[stroke-opacity="0.35"]')).toBeNull();
		expect(container.querySelector('circle[fill-opacity="0.95"]')).toBeNull();
	});

	it("applies color override CSS variables", () => {
		const { container } = render(
			<KnobView normalizedValue={0.4} colorOverride="#00ffff" />,
		);

		const root = container.firstElementChild as HTMLElement;
		expect(root.style.getPropertyValue("--knob-value-color")).toBe("#00ffff");
		expect(root.style.getPropertyValue("--knob-indicator-color")).toBe(
			"#00ffff",
		);
	});

	it("guards against invalid numeric inputs without undefined SVG attributes", () => {
		const { container } = render(
			<KnobView normalizedValue={Number.NaN} modulatedNorm={Number.NaN} />,
		);

		expect(container.innerHTML).not.toContain("undefined");
		expect(container.querySelector("svg")).toBeInTheDocument();
	});
});
