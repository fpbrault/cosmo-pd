import { fireEvent, render } from "@testing-library/react";
import { createRef } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
	DEFAULT_GLOBAL_SYNTH_SETTINGS,
	useGlobalSynthSettings,
} from "@/features/synth/globalSynthSettingsStore";
import { KeyboardSettingsPopover } from "./KeyboardSettingsPopover";

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => key,
	}),
}));

vi.mock("../panels/voice/GlobalVoicePanel", () => ({
	default: () => <div data-testid="global-voice-panel" />,
}));

describe("KeyboardSettingsPopover", () => {
	beforeEach(() => {
		useGlobalSynthSettings.setState({ ...DEFAULT_GLOBAL_SYNTH_SETTINGS });
	});

	it("updates global velocityCurve from preset buttons and range slider", () => {
		const triggerRef = createRef<Element>();
		const { getByRole, getByText } = render(
			<KeyboardSettingsPopover
				open
				triggerRef={triggerRef}
				onClose={() => {}}
			/>,
		);

		expect(getByText("Velocity Curve")).toBeInstanceOf(HTMLElement);
		expect(getByText("Linear")).toBeInstanceOf(HTMLElement);

		fireEvent.click(getByRole("button", { name: "Soft" }));
		expect(useGlobalSynthSettings.getState().velocityCurve).toBe(0.5);
		expect(getByText("Soft +50%")).toBeInstanceOf(HTMLElement);

		fireEvent.click(getByRole("button", { name: "Hard" }));
		expect(useGlobalSynthSettings.getState().velocityCurve).toBe(-0.5);
		expect(getByText("Hard -50%")).toBeInstanceOf(HTMLElement);

		const slider = getByRole("slider", { name: "Velocity Curve" });
		fireEvent.change(slider, { target: { value: "0.75" } });
		expect(useGlobalSynthSettings.getState().velocityCurve).toBe(0.75);
		expect(getByText("Soft +75%")).toBeInstanceOf(HTMLElement);

		fireEvent.click(getByRole("button", { name: "Medium" }));
		expect(useGlobalSynthSettings.getState().velocityCurve).toBe(0);
		expect(getByText("Linear")).toBeInstanceOf(HTMLElement);
	});
});
