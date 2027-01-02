import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import "../../index.css";
import SynthParamSlider from "./SynthParamSlider";

const {
	mockUseSynthParamControl,
	mockHandleControlChange,
	mockUseOptionalSynthController,
} = vi.hoisted(() => ({
	mockUseSynthParamControl: vi.fn(),
	mockHandleControlChange: vi.fn(),
	mockUseOptionalSynthController: vi.fn(),
}));

vi.mock("@/components/layout/HoverInfo", () => ({
	useHoverInfoHandlers: () => ({}),
}));

vi.mock("@/features/synth/SynthParamController", async () => {
	const actual = await vi.importActual<
		typeof import("@/features/synth/SynthParamController")
	>("@/features/synth/SynthParamController");
	return {
		...actual,
		useOptionalSynthController: () => mockUseOptionalSynthController(),
	};
});

vi.mock("./synthParamControlShared", async () => {
	const actual = await vi.importActual<
		typeof import("./synthParamControlShared")
	>("./synthParamControlShared");
	return {
		...actual,
		useSynthParamControl: () => mockUseSynthParamControl(),
	};
});

describe("SynthParamSlider (browser)", () => {
	beforeEach(() => {
		mockHandleControlChange.mockReset();
		mockUseOptionalSynthController.mockReset();
		mockUseOptionalSynthController.mockReturnValue(null);
		mockUseSynthParamControl.mockReset();
		mockUseSynthParamControl.mockReturnValue({
			syncConfig: null,
			syncMode: false,
			syncTooltip: "",
			boundTooltip: "",
			valueFormatter: (value: number) => `${value.toFixed(2)}`,
			midiLearn: {
				onClick: vi.fn(),
				onContextMenu: vi.fn(),
				interactionLocked: false,
				midiLearnState: null,
			},
			displayedValue: 0.5,
			controlMin: 0,
			controlMax: 1,
			controlStep: 0.1,
			controlDefaultValue: 0.5,
			controlBipolar: false,
			controlCurve: "linear",
			modDestinationResolved: undefined,
			handleControlChange: mockHandleControlChange,
			setSyncMode: vi.fn(),
		});
	});

	it("supports keyboard interaction for horizontal slider", () => {
		render(
			<SynthParamSlider
				paramKey="algoBlendA"
				orientation="horizontal"
				label="Morph"
			/>,
		);

		const slider = screen.getByRole("slider", { name: "Morph" });
		fireEvent.keyDown(slider, { key: "ArrowRight" });
		expect(mockHandleControlChange).toHaveBeenCalled();
	});

	it("supports wheel interaction for vertical slider", () => {
		render(
			<SynthParamSlider paramKey="volume" orientation="vertical" label="80" />,
		);

		const slider = screen.getByRole("slider", { name: "80" });
		fireEvent.wheel(slider, { deltaY: -100 });
		expect(mockHandleControlChange).toHaveBeenCalled();
	});

	it.each([
		{ base: 0.5, modulated: -0.5 },
		{ base: 0.5, modulated: 0 },
		{ base: 0.5, modulated: 0.5 },
		{ base: 0.5, modulated: 1 },
		{ base: 1, modulated: 1.5 },
	])(
		"keeps fader modulation indicator within min/max lines for base=$base modulated=$modulated",
		({ base, modulated }) => {
			mockUseOptionalSynthController.mockReturnValue({
				hasActiveRoutes: vi.fn().mockReturnValue(true),
				getModulatedValue: vi.fn().mockReturnValue(modulated),
			});
			mockUseSynthParamControl.mockReturnValue({
				syncConfig: null,
				syncMode: false,
				syncTooltip: "",
				boundTooltip: "",
				valueFormatter: (value: number) => `${value.toFixed(2)}`,
				midiLearn: {
					onClick: vi.fn(),
					onContextMenu: vi.fn(),
					interactionLocked: false,
					midiLearnState: null,
				},
				displayedValue: base,
				controlMin: 0,
				controlMax: 1,
				controlStep: 0.01,
				controlDefaultValue: 0,
				controlBipolar: false,
				controlCurve: "linear",
				modDestinationResolved: "line1AlgoBlend",
				handleControlChange: mockHandleControlChange,
				setSyncMode: vi.fn(),
			});

			render(
				<div className="phase-center flex w-[260px] flex-col">
					<SynthParamSlider
						paramKey="algoBlendA"
						orientation="horizontal"
						appearance="fader"
						label="Blend"
						labelPlacement="hidden"
						modDestination="line1AlgoBlend"
						showTicks={false}
						trackThickness={44}
						className="w-full"
					/>
				</div>,
			);

			const sliderEl = screen.getByRole("slider", { name: "Blend" });
			const sliderRect = sliderEl.getBoundingClientRect();
			const beforeWidth = Number.parseFloat(
				getComputedStyle(sliderEl, "::before").width,
			);
			const trail = screen.getByTestId("slider-modulated-trail");
			const marker = screen.getByTestId("slider-modulated-marker");
			const indicatorRect = trail.parentElement?.getBoundingClientRect();
			expect(indicatorRect).toBeDefined();
			if (!indicatorRect) return;

			const minLineX = sliderRect.left + 26;
			const maxLineX = sliderRect.right - 26;
			expect(beforeWidth).toBeCloseTo(sliderRect.width - 52, 1);
			expect(indicatorRect.width).toBeCloseTo(beforeWidth, 1);
			expect(indicatorRect.left).toBeCloseTo(minLineX, 1);
			expect(indicatorRect.right).toBeCloseTo(maxLineX, 1);

			const trailRect = trail.getBoundingClientRect();
			const markerRect = marker.getBoundingClientRect();
			expect(trailRect.left).toBeGreaterThanOrEqual(minLineX - 0.1);
			expect(trailRect.right).toBeLessThanOrEqual(maxLineX + 0.1);
			expect(markerRect.left).toBeGreaterThanOrEqual(minLineX - 0.1);
			expect(markerRect.right).toBeLessThanOrEqual(maxLineX + 0.1);

			if (modulated === 0.5) {
				const markerCenterX = (markerRect.left + markerRect.right) / 2;
				const sliderCenterX = (sliderRect.left + sliderRect.right) / 2;
				expect(markerCenterX).toBeCloseTo(sliderCenterX, 1);
			}
		},
	);
});
