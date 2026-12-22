import { fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import CzControlSelect from "./CzControlSelect";

vi.mock("@/components/controls/Button", () => ({
	default: ({
		children,
		...props
	}: {
		children?: ReactNode;
		[key: string]: unknown;
	}) => (
		<button type="button" {...props}>
			{children}
		</button>
	),
}));

vi.mock("@/components/layout/HoverInfo", () => ({
	HoverInfoTrigger: ({
		children,
	}: {
		children: (props: Record<string, unknown>) => unknown;
	}) => children({}),
}));

vi.mock("@/lib/synth/i18nAlgo", () => ({
	useAlgoControl: () => ({ label: "Waveform", description: "" }),
	getAlgoControlOptionLabel: (
		_algo: string,
		_controlId: string,
		value: string,
	) => value,
}));

describe("CzControlSelect", () => {
	it("exposes the selected waveform and sends the tapped option index", () => {
		const setNumber = vi.fn();
		render(
			<CzControlSelect
				control={{
					id: "waveform1",
					kind: "select",
					algo: "cz101",
					options: [
						{ value: "czSaw", label: "Saw", set: [] },
						{ value: "czSquare", label: "Square", set: [] },
					],
				}}
				binding={{ setNumber }}
				getActiveSelectOption={(control) => control.options?.[0] ?? null}
				applyOptionAssignments={() => {}}
			/>,
		);

		expect(screen.getByRole("group", { name: "Waveform" })).toBeInTheDocument();
		expect(screen.getByRole("button", { pressed: true })).toHaveAccessibleName(
			"czSaw",
		);
		fireEvent.click(screen.getByRole("button", { pressed: false }));
		expect(setNumber).toHaveBeenCalledWith(1);
	});
});
