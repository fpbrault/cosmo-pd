import { fireEvent, render, screen } from "@testing-library/react";

import { beforeEach, describe, expect, it, vi } from "vitest";
import SynthParamSlider from "./SynthParamSlider";

const { mockUseSynthParamControl } = vi.hoisted(() => ({
	mockUseSynthParamControl: vi.fn(),
}));

const { mockUseOptionalSynthController } = vi.hoisted(() => ({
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
		useSynthParamControl: (options: unknown) =>
			mockUseSynthParamControl(options),
	};
});

describe("SynthParamSlider", () => {
	beforeEach(() => {
		mockUseSynthParamControl.mockReset();
		mockUseOptionalSynthController.mockReset();
		mockUseOptionalSynthController.mockReturnValue(null);
		mockUseSynthParamControl.mockReturnValue({
			syncConfig: null,
			syncMode: false,
			syncTooltip: "",
			boundTooltip: "",
			valueFormatter: (value: number) => `${value.toFixed(1)}`,
			midiLearn: {
				onClick: vi.fn(),
				onContextMenu: vi.fn(),
				interactionLocked: false,
				midiLearnState: null,
			},
			displayedValue: 0,
			controlMin: -12,
			controlMax: 12,
			controlStep: 0.1,
			controlDefaultValue: 0,
			controlBipolar: true,
			controlCurve: "linear",
			modDestinationResolved: undefined,
			handleControlChange: vi.fn(),
			setSyncMode: vi.fn(),
		});
	});

	it("renders vertical slider semantics", () => {
		render(
			<SynthParamSlider
				paramKey="volume"
				orientation="vertical"
				label="80"
				showTicks
			/>,
		);

		expect(screen.getByRole("slider", { name: "80" })).toBeInTheDocument();
	});

	it("snaps to center when center detent is enabled", () => {
		const handleControlChange = vi.fn();
		mockUseSynthParamControl.mockReturnValue({
			syncConfig: null,
			syncMode: false,
			syncTooltip: "",
			boundTooltip: "",
			valueFormatter: (value: number) => `${value.toFixed(1)}`,
			midiLearn: {
				onClick: vi.fn(),
				onContextMenu: vi.fn(),
				interactionLocked: false,
				midiLearnState: null,
			},
			handleControlChange,
			displayedValue: 2,
			controlMin: -12,
			controlMax: 12,
			controlStep: 0.1,
			controlDefaultValue: 0,
			controlBipolar: true,
			controlCurve: "linear",
			modDestinationResolved: undefined,
			setSyncMode: vi.fn(),
		});

		render(
			<SynthParamSlider
				paramKey="volume"
				orientation="vertical"
				label="80"
				centerDetent
				centerDetentThreshold={0.5}
			/>,
		);

		const slider = screen.getByRole("slider", { name: "80" });
		fireEvent.keyDown(slider, { key: "ArrowDown" });
		expect(handleControlChange).toHaveBeenCalled();
	});

	it("uses fine adjust with shift key", () => {
		const handleControlChange = vi.fn();
		mockUseSynthParamControl.mockReturnValue({
			syncConfig: null,
			syncMode: false,
			syncTooltip: "",
			boundTooltip: "",
			valueFormatter: (value: number) => `${value.toFixed(1)}`,
			midiLearn: {
				onClick: vi.fn(),
				onContextMenu: vi.fn(),
				interactionLocked: false,
				midiLearnState: null,
			},
			handleControlChange,
			displayedValue: 0,
			controlMin: -12,
			controlMax: 12,
			controlStep: 1,
			controlDefaultValue: 0,
			controlBipolar: true,
			controlCurve: "linear",
			modDestinationResolved: undefined,
			setSyncMode: vi.fn(),
		});

		render(
			<SynthParamSlider paramKey="volume" orientation="vertical" label="80" />,
		);

		fireEvent.keyDown(screen.getByRole("slider", { name: "80" }), {
			key: "ArrowUp",
			shiftKey: true,
		});
		expect(handleControlChange).toHaveBeenCalledWith(0);
	});

	it("keeps a modulated slider directly editable", () => {
		mockUseSynthParamControl.mockReturnValue({
			syncConfig: null,
			syncMode: false,
			syncTooltip: "",
			boundTooltip: "",
			valueFormatter: (value: number) => `${value.toFixed(1)}`,
			midiLearn: {
				onClick: vi.fn(),
				onContextMenu: vi.fn(),
				interactionLocked: false,
				midiLearnState: null,
			},
			displayedValue: 0,
			controlMin: -12,
			controlMax: 12,
			controlStep: 0.1,
			controlDefaultValue: 0,
			controlBipolar: true,
			controlCurve: "linear",
			modDestinationResolved: "eqGain80",
			handleControlChange: vi.fn(),
			setSyncMode: vi.fn(),
		});
		render(<SynthParamSlider paramKey="volume" orientation="vertical" />);
		expect(screen.getByRole("slider")).toBeInTheDocument();
	});

	it("renders MIDI learn overlay when midiLearnState is available", () => {
		mockUseSynthParamControl.mockReturnValue({
			syncConfig: null,
			syncMode: false,
			syncTooltip: "",
			boundTooltip: "",
			valueFormatter: (value: number) => `${value.toFixed(1)}`,
			midiLearn: {
				onClick: vi.fn(),
				onContextMenu: vi.fn(),
				interactionLocked: false,
				midiLearnState: "available",
			},
			displayedValue: 0,
			controlMin: 0,
			controlMax: 1,
			controlStep: 0.1,
			controlDefaultValue: 0,
			controlBipolar: false,
			controlCurve: "linear",
			modDestinationResolved: undefined,
			handleControlChange: vi.fn(),
			setSyncMode: vi.fn(),
		});

		const { container } = render(
			<SynthParamSlider paramKey="volume" orientation="horizontal" />,
		);

		const overlays = container.querySelectorAll(
			".pointer-events-none.absolute.inset-0",
		);
		expect(overlays.length).toBeGreaterThanOrEqual(1);
	});

	it("renders MIDI learn overlay when midiLearnState is mapped", () => {
		mockUseSynthParamControl.mockReturnValue({
			syncConfig: null,
			syncMode: false,
			syncTooltip: "",
			boundTooltip: "",
			valueFormatter: (value: number) => `${value.toFixed(1)}`,
			midiLearn: {
				onClick: vi.fn(),
				onContextMenu: vi.fn(),
				interactionLocked: false,
				midiLearnState: "mapped",
			},
			displayedValue: 0,
			controlMin: 0,
			controlMax: 1,
			controlStep: 0.1,
			controlDefaultValue: 0,
			controlBipolar: false,
			controlCurve: "linear",
			modDestinationResolved: undefined,
			handleControlChange: vi.fn(),
			setSyncMode: vi.fn(),
		});

		const { container } = render(
			<SynthParamSlider paramKey="volume" orientation="horizontal" />,
		);

		const overlays = container.querySelectorAll(
			".pointer-events-none.absolute.inset-0",
		);
		expect(overlays.length).toBeGreaterThanOrEqual(1);
	});

	it("does not render MIDI learn overlay when midiLearnState is null", () => {
		mockUseSynthParamControl.mockReturnValue({
			syncConfig: null,
			syncMode: false,
			syncTooltip: "",
			boundTooltip: "",
			valueFormatter: (value: number) => `${value.toFixed(1)}`,
			midiLearn: {
				onClick: vi.fn(),
				onContextMenu: vi.fn(),
				interactionLocked: false,
				midiLearnState: null,
			},
			displayedValue: 0,
			controlMin: 0,
			controlMax: 1,
			controlStep: 0.1,
			controlDefaultValue: 0,
			controlBipolar: false,
			controlCurve: "linear",
			modDestinationResolved: undefined,
			handleControlChange: vi.fn(),
			setSyncMode: vi.fn(),
		});

		const { container } = render(
			<SynthParamSlider paramKey="volume" orientation="horizontal" />,
		);

		const overlays = container.querySelectorAll(
			".pointer-events-none.absolute.inset-0",
		);
		expect(overlays.length).toBe(0);
	});

	it("renders modulation marker and trail when runtime modulation differs", () => {
		mockUseOptionalSynthController.mockReturnValue({
			hasActiveRoutes: vi.fn().mockReturnValue(true),
			getModulatedValue: vi.fn().mockReturnValue(8),
		});
		mockUseSynthParamControl.mockReturnValue({
			syncConfig: null,
			syncMode: false,
			syncTooltip: "",
			boundTooltip: "",
			valueFormatter: (value: number) => `${value.toFixed(1)}`,
			midiLearn: {
				onClick: vi.fn(),
				onContextMenu: vi.fn(),
				interactionLocked: false,
				midiLearnState: null,
			},
			displayedValue: 2,
			controlMin: -12,
			controlMax: 12,
			controlStep: 0.1,
			controlDefaultValue: 0,
			controlBipolar: true,
			controlCurve: "linear",
			modDestinationResolved: "eqGain80",
			handleControlChange: vi.fn(),
			setSyncMode: vi.fn(),
		});

		render(<SynthParamSlider paramKey="volume" orientation="horizontal" />);

		expect(screen.getByTestId("slider-modulated-trail")).toBeInTheDocument();
		expect(screen.getByTestId("slider-modulated-marker")).toBeInTheDocument();
	});

	it("insets and clamps modulation indicator within horizontal fader min/max bounds", () => {
		const getModulatedValue = vi.fn().mockReturnValue(1.5);
		mockUseOptionalSynthController.mockReturnValue({
			hasActiveRoutes: vi.fn().mockReturnValue(true),
			getModulatedValue,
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
			displayedValue: 1,
			controlMin: 0,
			controlMax: 1,
			controlStep: 0.01,
			controlDefaultValue: 0,
			controlBipolar: false,
			controlCurve: "linear",
			modDestinationResolved: "line1AlgoBlend",
			handleControlChange: vi.fn(),
			setSyncMode: vi.fn(),
		});

		const { rerender } = render(
			<SynthParamSlider
				paramKey="algoBlendA"
				orientation="horizontal"
				appearance="fader"
				modDestination="line1AlgoBlend"
				showTicks={false}
				className="w-full"
			/>,
		);

		const trail = screen.getByTestId("slider-modulated-trail");
		const marker = screen.getByTestId("slider-modulated-marker");
		const indicatorTrack = trail.parentElement;

		expect(indicatorTrack).toHaveClass("mx-auto");
		expect(indicatorTrack).toHaveStyle({ width: "calc(100% - 52px)" });
		expect(trail).toHaveStyle({
			left: "clamp(0px, 100%, calc(100% - 1px))",
			width: "max(0%, 1px)",
		});
		expect(marker).toHaveStyle({
			left: "clamp(0px, calc(100% - 3.5px), calc(100% - 7px))",
		});

		getModulatedValue.mockReturnValue(-0.5);
		rerender(
			<SynthParamSlider
				paramKey="algoBlendA"
				orientation="horizontal"
				appearance="fader"
				modDestination="line1AlgoBlend"
				showTicks={false}
				className="w-full"
			/>,
		);

		expect(screen.getByTestId("slider-modulated-trail")).toHaveStyle({
			left: "clamp(0px, 0%, calc(100% - 1px))",
			width: "max(100%, 1px)",
		});
		expect(screen.getByTestId("slider-modulated-marker")).toHaveStyle({
			left: "clamp(0px, calc(0% - 3.5px), calc(100% - 7px))",
		});
	});
});
