import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import MiniKeyboardKeybed from "@/components/layout/MiniKeyboardKeybed";
import { useMiniKeyboardInteraction } from "@/components/layout/useMiniKeyboardInteraction";
import BadgeToggle from "@/components/primitives/BadgeToggle";
import CzButton from "@/components/primitives/CzButton";
import CzTabButton from "@/components/primitives/CzTabButton";
import { installIpadTouchPress, isIpadDevice } from "./ipadTouchPress";

const originalPlatform = Object.getOwnPropertyDescriptor(
	Navigator.prototype,
	"platform",
);
const originalUserAgent = Object.getOwnPropertyDescriptor(
	Navigator.prototype,
	"userAgent",
);
const originalMaxTouchPoints = Object.getOwnPropertyDescriptor(
	Navigator.prototype,
	"maxTouchPoints",
);

function setNavigatorProps({
	userAgent = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
	platform = "MacIntel",
	maxTouchPoints = 0,
}: {
	userAgent?: string;
	platform?: string;
	maxTouchPoints?: number;
}) {
	Object.defineProperty(window.navigator, "userAgent", {
		configurable: true,
		value: userAgent,
	});
	Object.defineProperty(window.navigator, "platform", {
		configurable: true,
		value: platform,
	});
	Object.defineProperty(window.navigator, "maxTouchPoints", {
		configurable: true,
		value: maxTouchPoints,
	});
}

function restoreNavigatorProps() {
	if (originalPlatform) {
		Object.defineProperty(Navigator.prototype, "platform", originalPlatform);
	}
	if (originalUserAgent) {
		Object.defineProperty(Navigator.prototype, "userAgent", originalUserAgent);
	}
	if (originalMaxTouchPoints) {
		Object.defineProperty(
			Navigator.prototype,
			"maxTouchPoints",
			originalMaxTouchPoints,
		);
	}
	// Remove instance overrides created by setNavigatorProps
	Reflect.deleteProperty(window.navigator, "userAgent");
	Reflect.deleteProperty(window.navigator, "platform");
	Reflect.deleteProperty(window.navigator, "maxTouchPoints");
}

function MultiTouchKeyboardHarness({
	onNoteOn,
	onNoteOff,
	onToggleRing,
}: {
	onNoteOn: (note: number, velocity?: number) => void;
	onNoteOff: (note: number) => void;
	onToggleRing: () => void;
}) {
	const { handleKeyPointerDown } = useMiniKeyboardInteraction({
		visible: true,
		keyboardInputMode: "velocity",
		polyMode: "poly8",
		onNoteOn,
		onNoteOff,
		resizeActiveRef: null,
	});

	return (
		<div>
			<CzButton onClick={onToggleRing}>RING</CzButton>
			<MiniKeyboardKeybed
				whiteKeys={[{ note: 60, label: "C", black: false }]}
				blackKeys={[]}
				blackKeyWidth={60}
				activeNotes={new Set()}
				onKeyPointerDown={handleKeyPointerDown}
			/>
		</div>
	);
}

function PopoverOverlapHarness({
	onSelectPreset,
	onUnderlyingClick,
}: {
	onSelectPreset: () => void;
	onUnderlyingClick: () => void;
}) {
	const [open, setOpen] = useState(true);
	return (
		<div>
			<button type="button" onClick={onUnderlyingClick}>
				Envelope Preview
			</button>
			{open ? (
				<button
					type="button"
					role="option"
					onClick={() => {
						onSelectPreset();
						setOpen(false);
					}}
				>
					Pluck Preset
				</button>
			) : null}
		</div>
	);
}

describe("isIpadDevice", () => {
	afterEach(() => {
		delete window.__czHostPlatform;
		restoreNavigatorProps();
	});

	it("returns true when AUv3 iOS host platform is set", () => {
		setNavigatorProps({ platform: "MacIntel", maxTouchPoints: 0 });
		window.__czHostPlatform = "ios";
		expect(isIpadDevice()).toBe(true);
	});

	it("returns true for explicit iPad user agent", () => {
		setNavigatorProps({
			userAgent:
				"Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15",
			platform: "iPad",
			maxTouchPoints: 5,
		});
		expect(isIpadDevice()).toBe(true);
	});

	it("returns true for iPadOS desktop-class Safari (MacIntel + maxTouchPoints > 1)", () => {
		setNavigatorProps({
			userAgent:
				"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15",
			platform: "MacIntel",
			maxTouchPoints: 5,
		});
		expect(isIpadDevice()).toBe(true);
	});

	it("returns false on desktop macOS", () => {
		window.__czHostPlatform = "macos";
		setNavigatorProps({ platform: "MacIntel", maxTouchPoints: 0 });
		expect(isIpadDevice()).toBe(false);
	});

	it("returns false on Windows touchscreens", () => {
		setNavigatorProps({
			userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
			platform: "Win32",
			maxTouchPoints: 10,
		});
		expect(isIpadDevice()).toBe(false);
	});
});

describe("installIpadTouchPress", () => {
	let uninstall: (() => void) | null = null;

	beforeEach(() => {
		setNavigatorProps({ platform: "MacIntel", maxTouchPoints: 0 });
		delete window.__czHostPlatform;
		uninstall = installIpadTouchPress(document);
	});

	afterEach(() => {
		uninstall?.();
		uninstall = null;
		cleanup();
		delete window.__czHostPlatform;
		restoreNavigatorProps();
	});

	it("triggers buttons on pointerdown on iPad and suppresses follow-up synthetic click", () => {
		window.__czHostPlatform = "ios";
		const onClick = vi.fn();
		render(<CzButton onClick={onClick}>RING</CzButton>);
		const button = screen.getByRole("button");

		fireEvent.pointerDown(button, { pointerId: 1, pointerType: "touch" });
		expect(onClick).toHaveBeenCalledTimes(1);

		fireEvent.pointerUp(button, { pointerId: 1, pointerType: "touch" });
		fireEvent.click(button);
		expect(onClick).toHaveBeenCalledTimes(1);
	});

	it("supports rapid consecutive touch taps without dropping presses", () => {
		window.__czHostPlatform = "ios";
		const onClick = vi.fn();
		render(<BadgeToggle active={false} label="Ring" onClick={onClick} />);
		const button = screen.getByRole("button");

		fireEvent.pointerDown(button, { pointerId: 1, pointerType: "touch" });
		fireEvent.pointerUp(button, { pointerId: 1, pointerType: "touch" });
		fireEvent.click(button);

		fireEvent.pointerDown(button, { pointerId: 2, pointerType: "touch" });
		fireEvent.pointerUp(button, { pointerId: 2, pointerType: "touch" });
		fireEvent.click(button);

		expect(onClick).toHaveBeenCalledTimes(2);
	});

	it("triggers checkboxes on pointerdown on iPad without double-toggling", () => {
		window.__czHostPlatform = "ios";
		const onChange = vi.fn();
		render(
			<input
				type="checkbox"
				aria-label="Sync"
				defaultChecked={false}
				onChange={(e) => onChange(e.target.checked)}
			/>,
		);
		const checkbox = screen.getByRole("checkbox");

		fireEvent.pointerDown(checkbox, { pointerId: 3, pointerType: "touch" });
		expect(onChange).toHaveBeenCalledTimes(1);
		expect(onChange).toHaveBeenLastCalledWith(true);

		fireEvent.pointerUp(checkbox, { pointerId: 3, pointerType: "touch" });
		fireEvent.click(checkbox);
		expect(onChange).toHaveBeenCalledTimes(1);
	});

	it("does NOT trigger on pointerdown on desktop (release-only click)", () => {
		setNavigatorProps({ platform: "MacIntel", maxTouchPoints: 0 });
		const onClick = vi.fn();
		render(<CzButton onClick={onClick}>RING</CzButton>);
		const button = screen.getByRole("button");

		fireEvent.pointerDown(button, { pointerId: 1, pointerType: "touch" });
		expect(onClick).not.toHaveBeenCalled();

		fireEvent.pointerUp(button, { pointerId: 1, pointerType: "touch" });
		fireEvent.click(button);
		expect(onClick).toHaveBeenCalledTimes(1);
	});

	it("does NOT trigger on pointerdown for mouse pointers on iPad", () => {
		window.__czHostPlatform = "ios";
		const onClick = vi.fn();
		render(<CzButton onClick={onClick}>RING</CzButton>);
		const button = screen.getByRole("button");

		fireEvent.pointerDown(button, { pointerId: 1, pointerType: "mouse" });
		expect(onClick).not.toHaveBeenCalled();

		fireEvent.pointerUp(button, { pointerId: 1, pointerType: "mouse" });
		fireEvent.click(button);
		expect(onClick).toHaveBeenCalledTimes(1);
	});

	it("preserves keyboard click activation on iPad", () => {
		window.__czHostPlatform = "ios";
		const onClick = vi.fn();
		render(<CzButton onClick={onClick}>RING</CzButton>);
		const button = screen.getByRole("button");

		fireEvent.click(button);
		expect(onClick).toHaveBeenCalledTimes(1);
	});

	it("ignores disabled controls and data-press-on-down='ignore' controls", () => {
		window.__czHostPlatform = "ios";
		const disabledClick = vi.fn();
		const ignoredClick = vi.fn();
		const longPressClick = vi.fn();

		render(
			<div>
				<button type="button" disabled onClick={disabledClick}>
					Disabled
				</button>
				<button
					type="button"
					data-press-on-down="ignore"
					onClick={ignoredClick}
				>
					Ignored
				</button>
				<CzTabButton
					topLabel="DCO"
					bottomLabel="ENV"
					onClick={longPressClick}
					onLongPress={vi.fn()}
				/>
			</div>,
		);

		fireEvent.pointerDown(screen.getByText("Disabled"), {
			pointerId: 1,
			pointerType: "touch",
		});
		fireEvent.pointerDown(screen.getByText("Ignored"), {
			pointerId: 2,
			pointerType: "touch",
		});
		fireEvent.pointerDown(screen.getByText("DCO"), {
			pointerId: 3,
			pointerType: "touch",
		});

		expect(disabledClick).not.toHaveBeenCalled();
		expect(ignoredClick).not.toHaveBeenCalled();
		expect(longPressClick).not.toHaveBeenCalled();
	});

	it("allows activating controls on iPad while holding notes on the mini keyboard", () => {
		window.__czHostPlatform = "ios";
		const onNoteOn = vi.fn();
		const onNoteOff = vi.fn();
		const onToggleRing = vi.fn();

		render(
			<MultiTouchKeyboardHarness
				onNoteOn={onNoteOn}
				onNoteOff={onNoteOff}
				onToggleRing={onToggleRing}
			/>,
		);

		const keyC4 = screen.getByRole("button", { name: "Play C" });
		const ringButton = screen.getAllByRole("button")[0];

		// Finger 1 holds C4
		fireEvent.pointerDown(keyC4, {
			pointerId: 10,
			pointerType: "touch",
			clientY: 20,
		});
		expect(onNoteOn).toHaveBeenCalledTimes(1);
		expect(onNoteOn).toHaveBeenCalledWith(60, expect.any(Number));
		expect(onNoteOff).not.toHaveBeenCalled();

		// Finger 2 taps RING while C4 is still held (WebKit does not synthesize click)
		fireEvent.pointerDown(ringButton, { pointerId: 11, pointerType: "touch" });
		expect(onToggleRing).toHaveBeenCalledTimes(1);
		expect(onNoteOff).not.toHaveBeenCalled();

		// Finger 2 lifts -> note remains held
		fireEvent.pointerUp(ringButton, { pointerId: 11, pointerType: "touch" });
		expect(onNoteOff).not.toHaveBeenCalled();

		// Finger 1 lifts -> note releases
		fireEvent.pointerUp(window, { pointerId: 10, pointerType: "touch" });
		expect(onNoteOff).toHaveBeenCalledTimes(1);
		expect(onNoteOff).toHaveBeenCalledWith(60);
	});

	it("suppresses ghost clicks on controls underneath a popover option that unmounts on pointerdown", () => {
		window.__czHostPlatform = "ios";
		const onSelectPreset = vi.fn();
		const onUnderlyingClick = vi.fn();

		render(
			<PopoverOverlapHarness
				onSelectPreset={onSelectPreset}
				onUnderlyingClick={onUnderlyingClick}
			/>,
		);

		const presetOption = screen.getByRole("option", { name: "Pluck Preset" });
		const previewButton = screen.getByRole("button", {
			name: "Envelope Preview",
		});

		fireEvent.pointerDown(presetOption, {
			pointerId: 21,
			pointerType: "touch",
			clientX: 120,
			clientY: 80,
		});
		expect(onSelectPreset).toHaveBeenCalledTimes(1);
		expect(screen.queryByRole("option")).not.toBeInTheDocument();

		// Release + follow-up browser click lands on the preview button underneath
		fireEvent.pointerUp(previewButton, {
			pointerId: 21,
			pointerType: "touch",
			clientX: 120,
			clientY: 80,
		});
		fireEvent.click(previewButton, { clientX: 120, clientY: 80 });
		expect(onUnderlyingClick).not.toHaveBeenCalled();
	});
});
