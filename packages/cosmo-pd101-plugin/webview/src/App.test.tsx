import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "./App";

vi.mock("./PluginPage", () => ({
	default: () => (
		<div>
			<span data-testid="ui-label">OSCILLATOR</span>
			<input type="range" data-testid="range-input" />
			<input type="checkbox" data-testid="checkbox-input" />
			<input type="text" data-testid="text-input" defaultValue="Init" />
			<textarea data-testid="textarea" defaultValue="Notes" />
			<div
				contentEditable
				suppressContentEditableWarning
				data-testid="contenteditable"
			>
				Editable
			</div>
			<pre data-testid="copyable" data-allow-selection="true">
				Copyable notice
			</pre>
		</div>
	),
}));

vi.mock("./update/PluginUpdateNotification", () => ({
	default: () => null,
}));

function dispatchCancelableEvent(target: EventTarget, type: string): Event {
	const event = new Event(type, { bubbles: true, cancelable: true });
	target.dispatchEvent(event);
	return event;
}

describe("App selection guards", () => {
	afterEach(() => {
		window.getSelection()?.removeAllRanges();
	});

	it("prevents selectstart and dragstart on UI labels and non-text inputs", () => {
		render(<App />);

		for (const testId of ["ui-label", "range-input", "checkbox-input"]) {
			const element = screen.getByTestId(testId);
			expect(
				dispatchCancelableEvent(element, "selectstart").defaultPrevented,
				`selectstart on ${testId}`,
			).toBe(true);
			expect(
				dispatchCancelableEvent(element, "dragstart").defaultPrevented,
				`dragstart on ${testId}`,
			).toBe(true);
		}
	});

	it("allows selection on text inputs, textareas, contenteditable, and data-allow-selection nodes (including Text targets)", () => {
		render(<App />);

		for (const testId of [
			"text-input",
			"textarea",
			"contenteditable",
			"copyable",
		]) {
			const element = screen.getByTestId(testId);
			expect(
				dispatchCancelableEvent(element, "selectstart").defaultPrevented,
				`selectstart on ${testId}`,
			).toBe(false);
			expect(
				dispatchCancelableEvent(element, "dragstart").defaultPrevented,
				`dragstart on ${testId}`,
			).toBe(false);
		}

		const copyableTextNode = screen.getByTestId("copyable").firstChild;
		expect(copyableTextNode).toBeInstanceOf(Text);
		expect(
			dispatchCancelableEvent(copyableTextNode as Text, "selectstart")
				.defaultPrevented,
		).toBe(false);
	});

	it("stops keydown bubbling only on editable fields, not read-only selectable text", () => {
		render(<App />);
		const windowKeyDown = vi.fn();
		window.addEventListener("keydown", windowKeyDown);

		try {
			const copyable = screen.getByTestId("copyable");
			copyable.dispatchEvent(
				new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
			);
			expect(windowKeyDown).toHaveBeenCalledTimes(1);

			const textInput = screen.getByTestId("text-input");
			textInput.dispatchEvent(
				new KeyboardEvent("keydown", { key: "a", bubbles: true }),
			);
			expect(windowKeyDown).toHaveBeenCalledTimes(1);
		} finally {
			window.removeEventListener("keydown", windowKeyDown);
		}
	});
});
