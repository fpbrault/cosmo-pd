import { act, render, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { ModMatrixProvider } from "@/context/ModMatrixContext";
import { ScopeProvider } from "@/context/ScopeContext";
import { SynthParamControllerProvider } from "@/features/synth/SynthParamController";
import { useSynthStore } from "@/features/synth/synthStore";
import type { ModDestination } from "@/lib/synth/bindings/synth";
import { fxTarget } from "@/lib/synth/fxRouting";
import FxTrace from "./FxTrace";

afterEach(() => useSynthStore.setState(useSynthStore.getInitialState()));
function view(destination: ModDestination, enabled = true) {
	return (
		<ModMatrixProvider
			modMatrix={{
				routes: [
					{
						source: "lfo1",
						destination: fxTarget(
							useSynthStore.getState().fxInstanceIds[0],
							destination,
						),
						amount: 0.5,
						enabled,
					},
				],
			}}
			setModMatrix={vi.fn()}
		>
			<SynthParamControllerProvider>
				<FxTrace slot={0} compact />
				<FxTrace slot={0} compact={false} />
			</SynthParamControllerProvider>
		</ModMatrixProvider>
	);
}
function emit(lfo1: number) {
	act(() => {
		window.dispatchEvent(
			new CustomEvent("cz-runtime-mod-sources", { detail: { lfo1 } }),
		);
	});
}
it.each([
	["loFi", "loFiFlutter"],
	["phaseMod", "intPmRatio"],
	["eq8Band", "eqGainBand1"],
] as const)(
	"tracks live %s routes in both views without patch edits",
	async (type, destination) => {
		const store = useSynthStore.getState();
		store.setFxSlotType(0, type);
		if (type === "phaseMod") store.setFxSlotParams(0, { amount: 0.3 });
		const saved = structuredClone(useSynthStore.getState().fxSlots);
		const { container, rerender } = render(view(destination));
		const paths = () =>
			Array.from(container.querySelectorAll("polyline"), (p) =>
				p.getAttribute("points"),
			);
		const base = paths();
		expect(base).toHaveLength(2);
		emit(1);
		await waitFor(() => expect(paths()[0]).not.toEqual(base[0]));
		expect(paths()[1]).not.toEqual(base[1]);
		expect(useSynthStore.getState().fxSlots).toEqual(saved);
		rerender(view(destination, false));
		expect(paths()).toEqual(base);
	},
);

it("tracks threshold modulation on both compressor curves", async () => {
	useSynthStore.getState().setFxSlotType(0, "compressor");
	const { getAllByRole } = render(
		<ScopeProvider
			analyserNodeRef={{ current: null }}
			audioCtxRef={{ current: null }}
			effectivePitchHz={440}
		>
			{view("compressorThreshold")}
		</ScopeProvider>,
	);
	const paths = () =>
		getAllByRole("img", { name: "Compressor transfer curve" }).map((svg) =>
			svg.querySelector("path:last-child")?.getAttribute("d"),
		);
	const before = paths();
	emit(-0.5);
	await waitFor(() => expect(paths()[0]).not.toEqual(before[0]));
	expect(paths()[1]).not.toEqual(before[1]);
	emit(0);
	await waitFor(() => expect(paths()).toEqual(before));
});
