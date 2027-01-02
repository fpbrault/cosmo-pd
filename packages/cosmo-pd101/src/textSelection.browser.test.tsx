import { render, screen } from "@testing-library/react";
import { useRef } from "react";
import { describe, expect, it } from "vitest";
import "@/index.css";
import rawIndexCss from "@/index.css?raw";
import Popover from "./components/primitives/Popover";

function PopoverTestFixture() {
	const triggerRef = useRef<HTMLButtonElement>(null);
	return (
		<div>
			<button type="button" ref={triggerRef}>
				Trigger
			</button>
			<Popover
				open
				onClose={() => {}}
				triggerRef={triggerRef}
				ariaLabel="Portal test"
			>
				<span data-testid="portal-label">Portal label</span>
				<input type="text" data-testid="portal-input" defaultValue="abc" />
			</Popover>
		</div>
	);
}

describe("iOS text selection policy", () => {
	it("disables selection on document roots, UI labels, non-text inputs, and portals", () => {
		render(
			<div>
				<label data-testid="ui-label" htmlFor="range-input">
					Cutoff
				</label>
				<span data-testid="ui-span">ENV 1</span>
				<button type="button" data-testid="ui-button">
					DCO
				</button>
				<input id="range-input" type="range" data-testid="range-input" />
				<input type="checkbox" data-testid="checkbox-input" />
				<input type="radio" data-testid="radio-input" />
				<PopoverTestFixture />
			</div>,
		);

		expect(getComputedStyle(document.documentElement).userSelect).toBe("none");
		expect(getComputedStyle(document.body).userSelect).toBe("none");

		for (const testId of [
			"ui-label",
			"ui-span",
			"ui-button",
			"range-input",
			"checkbox-input",
			"radio-input",
			"portal-label",
		]) {
			const element = screen.getByTestId(testId);
			expect(getComputedStyle(element).userSelect, testId).toBe("none");
		}

		const dialog = screen.getByRole("dialog", { name: "Portal test" });
		expect(dialog).toHaveClass("select-none");
		expect(getComputedStyle(dialog).userSelect).toBe("none");
	});

	it("keeps text inputs, textareas, contenteditable, and allowlisted regions selectable", () => {
		render(
			<div>
				<input data-testid="default-input" defaultValue="patch" />
				<input type="text" data-testid="text-input" defaultValue="name" />
				<input type="search" data-testid="search-input" defaultValue="bass" />
				<textarea data-testid="textarea" defaultValue="notes" />
				<div
					contentEditable
					suppressContentEditableWarning
					data-testid="contenteditable-true"
				>
					editable
				</div>
				<div
					contentEditable="plaintext-only"
					suppressContentEditableWarning
					data-testid="contenteditable-plaintext"
				>
					plain
				</div>
				<div contentEditable={false} data-testid="contenteditable-false">
					locked
				</div>
				<pre data-testid="allow-selection" data-allow-selection="true">
					<span data-testid="allow-selection-child">copyable notice</span>
				</pre>
				<PopoverTestFixture />
			</div>,
		);

		for (const testId of [
			"default-input",
			"text-input",
			"search-input",
			"textarea",
			"contenteditable-true",
			"contenteditable-plaintext",
			"allow-selection",
			"allow-selection-child",
			"portal-input",
		]) {
			const element = screen.getByTestId(testId);
			expect(getComputedStyle(element).userSelect, testId).toBe("text");
		}

		expect(
			getComputedStyle(screen.getByTestId("contenteditable-false")).userSelect,
		).toBe("none");
	});

	it("declares -webkit-touch-callout and -webkit-user-select rules for iOS WebKit", () => {
		// Chromium drops/aliases these WebKit properties in CSSOM, so assert against source CSS.
		expect(rawIndexCss).toContain("-webkit-user-select: none");
		expect(rawIndexCss).toContain("-webkit-user-select: text");
		expect(rawIndexCss).toContain("-webkit-touch-callout: none");
		expect(rawIndexCss).toContain("-webkit-touch-callout: default");
	});
});
