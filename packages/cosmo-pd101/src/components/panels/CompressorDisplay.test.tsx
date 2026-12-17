import { render, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { ScopeProvider } from "@/context/ScopeContext";
import CompressorDisplay from "./CompressorDisplay";

it.each([false, true])(
	"plots real scope peaks, follows threshold and cleans up (compact %s)",
	async (compact) => {
		const stop = vi.fn();
		const subscribe = vi.fn(
			(
				send: (frame: {
					samples: Float32Array;
					sampleRate: number;
					hz: number;
				}) => void,
			) => {
				send({
					samples: new Float32Array([0.02, -0.5, 0.1]),
					sampleRate: 48000,
					hz: 440,
				});
				return stop;
			},
		);
		const analyserNodeRef = { current: null };
		const view = (thresholdDb: number) => (
			<ScopeProvider
				analyserNodeRef={analyserNodeRef}
				audioCtxRef={{ current: null }}
				effectivePitchHz={440}
				subscribeScopeFrames={subscribe}
			>
				<CompressorDisplay
					compact={compact}
					params={{ thresholdDb, ratio: 4, makeupDb: 2 }}
				/>
			</ScopeProvider>
		);
		const { getByRole, rerender, unmount } = render(view(-12));
		const bar = getByRole("img", { name: /output peak/i }).querySelector(
			"rect",
		);
		const curve = getByRole("img", { name: /transfer curve/i }).querySelector(
			"path:last-child",
		);
		const before = curve?.getAttribute("d");
		await waitFor(() =>
			expect(Number(bar?.getAttribute("height"))).toBeGreaterThan(70),
		);
		rerender(view(-30));
		expect(curve?.getAttribute("d")).not.toEqual(before);
		expect(subscribe).toHaveBeenCalledTimes(1);
		unmount();
		expect(stop).toHaveBeenCalledTimes(1);
	},
);
