import { fireEvent, render } from "@testing-library/react";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import MiniKeyboardOverlay from "./MiniKeyboardOverlay";

const uiState = {
	keyboardOctaves: 3,
	keyboardRange: 0,
	keyboardHeight: 128,
};

const globalSettingsState: {
	keyboardInputMode: "velocity" | "aftertouch";
	pcKeyboardOverlayVisible: boolean;
} = {
	keyboardInputMode: "velocity",
	pcKeyboardOverlayVisible: true,
};

let polyModeValue: "poly8" | "mono" = "poly8";

vi.mock("@/features/synth/synthUiStore", () => ({
	useSynthUiStore: vi.fn((selector: (state: typeof uiState) => unknown) =>
		selector(uiState),
	),
}));

vi.mock("@/features/synth/globalSynthSettingsStore", () => ({
	useGlobalSynthSettings: vi.fn(
		(selector: (state: typeof globalSettingsState) => unknown) =>
			selector(globalSettingsState),
	),
}));

vi.mock("@/features/synth/synthStore", () => ({
	useSynthStore: vi.fn(
		(selector?: (state: { polyMode: "poly8" | "mono" }) => unknown) => {
			const state = { polyMode: polyModeValue };
			return typeof selector === "function" ? selector(state) : state;
		},
	),
}));

describe("MiniKeyboardOverlay", () => {
	beforeAll(() => {
		Object.defineProperty(HTMLElement.prototype, "setPointerCapture", {
			configurable: true,
			value: vi.fn(),
		});
	});

	beforeEach(() => {
		polyModeValue = "poly8";
		globalSettingsState.keyboardInputMode = "velocity";
		globalSettingsState.pcKeyboardOverlayVisible = true;
		vi.restoreAllMocks();
	});

	function renderOverlay(overrides?: {
		activeNotes?: number[];
		noteVelocities?: Record<number, number>;
		noteAftertouch?: Record<number, number>;
	}) {
		const onNoteOn = vi.fn();
		const onNoteOff = vi.fn();
		const onPolyAftertouch = vi.fn();

		const result = render(
			<MiniKeyboardOverlay
				activeNotes={overrides?.activeNotes ?? []}
				noteVelocities={overrides?.noteVelocities}
				noteAftertouch={overrides?.noteAftertouch}
				pitchBend={0}
				modWheel={0}
				onNoteOn={onNoteOn}
				onNoteOff={onNoteOff}
				onPitchBend={vi.fn()}
				onModWheel={vi.fn()}
				onPolyAftertouch={onPolyAftertouch}
			/>,
		);

		return { ...result, onNoteOn, onNoteOff, onPolyAftertouch };
	}

	function getKey(container: HTMLElement, note: number) {
		const key = container.querySelector<HTMLElement>(
			`[data-mini-note="${note}"]`,
		);
		expect(key).not.toBeNull();
		return key as HTMLElement;
	}

	function startPointer(key: HTMLElement, pointerId = 1) {
		fireEvent.pointerDown(key, {
			buttons: 1,
			clientX: 10,
			clientY: 20,
			pointerId,
			pointerType: "mouse",
		});
	}

	function movePointerTo(target: HTMLElement, pointerId = 1) {
		vi.spyOn(document, "elementFromPoint").mockReturnValue(target);
		fireEvent.pointerMove(window, {
			buttons: 1,
			clientX: 30,
			clientY: 40,
			pointerId,
			pointerType: "mouse",
		});
	}

	function releasePointer(pointerId = 1) {
		fireEvent.pointerUp(window, {
			clientX: 30,
			clientY: 40,
			pointerId,
			pointerType: "mouse",
		});
	}

	it("slides in poly mode with noteOff before the next noteOn", () => {
		const { container, onNoteOn, onNoteOff } = renderOverlay();
		const firstKey = getKey(container, 36);
		const secondKey = getKey(container, 38);

		startPointer(firstKey);
		movePointerTo(secondKey);

		expect(onNoteOn).toHaveBeenNthCalledWith(1, 36, expect.any(Number));
		expect(onNoteOff).toHaveBeenCalledTimes(1);
		expect(onNoteOff).toHaveBeenCalledWith(36);
		expect(onNoteOn).toHaveBeenNthCalledWith(2, 38, 100);
		expect(onNoteOff.mock.invocationCallOrder[0]).toBeLessThan(
			onNoteOn.mock.invocationCallOrder[1],
		);
	});

	it("slides in mono mode with noteOn before noteOff for a seamless handoff", () => {
		polyModeValue = "mono";
		const { container, onNoteOn, onNoteOff } = renderOverlay();
		const firstKey = getKey(container, 36);
		const secondKey = getKey(container, 38);

		startPointer(firstKey);
		movePointerTo(secondKey);

		expect(onNoteOn).toHaveBeenNthCalledWith(1, 36, expect.any(Number));
		expect(onNoteOn).toHaveBeenNthCalledWith(2, 38, 100);
		expect(onNoteOff).toHaveBeenCalledTimes(1);
		expect(onNoteOff).toHaveBeenCalledWith(36);
		expect(onNoteOn.mock.invocationCallOrder[1]).toBeLessThan(
			onNoteOff.mock.invocationCallOrder[0],
		);
	});

	it("releases only the current note after a mono slide", () => {
		polyModeValue = "mono";
		const { container, onNoteOff, onPolyAftertouch } = renderOverlay();
		const firstKey = getKey(container, 36);
		const secondKey = getKey(container, 38);

		startPointer(firstKey);
		movePointerTo(secondKey);
		releasePointer();

		expect(onPolyAftertouch).toHaveBeenCalledWith(38, 0);
		expect(onNoteOff).toHaveBeenCalledTimes(2);
		expect(onNoteOff).toHaveBeenCalledWith(36);
		expect(onNoteOff).toHaveBeenCalledWith(38);
	});

	it("renders octave markers separately from PC key labels", () => {
		const { container } = renderOverlay();
		const c2Key = getKey(container, 36);
		const c3Key = getKey(container, 48);

		expect(
			c2Key.querySelector('[data-mini-note-label="36"]')?.textContent,
		).toBe("C2");
		expect(c2Key.querySelector('[data-mini-pc-label="36"]')?.textContent).toBe(
			"Z",
		);
		expect(
			c3Key.querySelector('[data-mini-note-label="48"]')?.textContent,
		).toBe("C3");
		expect(c3Key.querySelector('[data-mini-pc-label="48"]')?.textContent).toBe(
			",",
		);
	});

	it("hides PC key labels when disabled", () => {
		globalSettingsState.pcKeyboardOverlayVisible = false;
		const { container } = renderOverlay();

		expect(container.querySelectorAll("[data-mini-pc-label]")).toHaveLength(0);
	});

	it("marks key labels as non-interactible and prevents touch selection events on the keybed", () => {
		const { container } = renderOverlay();
		const c2Key = getKey(container, 36);
		const pcLabel = c2Key.querySelector('[data-mini-pc-label="36"]');
		const noteLabel = c2Key.querySelector('[data-mini-note-label="36"]');

		expect(pcLabel).toHaveAttribute("aria-hidden", "true");
		expect(pcLabel).toHaveClass("pointer-events-none", "select-none");
		expect(noteLabel).toHaveAttribute("aria-hidden", "true");
		expect(noteLabel).toHaveClass("pointer-events-none", "select-none");

		const touchStartEvent = new Event("touchstart", {
			bubbles: true,
			cancelable: true,
		});
		c2Key.dispatchEvent(touchStartEvent);
		expect(touchStartEvent.defaultPrevented).toBe(true);

		const selectStartEvent = new Event("selectstart", {
			bubbles: true,
			cancelable: true,
		});
		c2Key.dispatchEvent(selectStartEvent);
		expect(selectStartEvent.defaultPrevented).toBe(true);

		const contextMenuEvent = new MouseEvent("contextmenu", {
			bubbles: true,
			cancelable: true,
		});
		c2Key.dispatchEvent(contextMenuEvent);
		expect(contextMenuEvent.defaultPrevented).toBe(true);
	});

	it("scales held key color opacity from velocity in velocity mode", () => {
		const { container } = renderOverlay({
			activeNotes: [36, 37, 38],
			noteVelocities: { 36: 0, 37: 0.5, 38: 1 },
		});

		const softFill = container.querySelector<HTMLElement>(
			'[data-mini-key-fill="36"]',
		);
		const midFill = container.querySelector<HTMLElement>(
			'[data-mini-key-fill="37"]',
		);
		const hardFill = container.querySelector<HTMLElement>(
			'[data-mini-key-fill="38"]',
		);
		const inactiveFill = container.querySelector<HTMLElement>(
			'[data-mini-key-fill="40"]',
		);

		expect(softFill).toHaveStyle({ opacity: "0.35" });
		expect(midFill).toHaveStyle({ opacity: "0.675" });
		expect(hardFill).toHaveStyle({ opacity: "1" });
		expect(inactiveFill).toBeNull();
	});

	it("scales held key color opacity from aftertouch in aftertouch mode", () => {
		globalSettingsState.keyboardInputMode = "aftertouch";
		const { container } = renderOverlay({
			activeNotes: [36, 38],
			noteVelocities: { 36: 1, 38: 1 },
			noteAftertouch: { 36: 0, 38: 0.8 },
		});

		const idleFill = container.querySelector<HTMLElement>(
			'[data-mini-key-fill="36"]',
		);
		const pressedFill = container.querySelector<HTMLElement>(
			'[data-mini-key-fill="38"]',
		);

		expect(idleFill).toHaveStyle({ opacity: "0.35" });
		expect(pressedFill).toHaveStyle({ opacity: "0.87" });
	});
});
