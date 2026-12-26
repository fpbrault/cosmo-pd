import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getMidiLearnTargetRegistration } from "../midiLearnRegistry";
import { useMidiLearnStore } from "../midiLearnStore";
import { useMidiLearnTarget } from "./useMidiLearnTarget";

describe("useMidiLearnTarget", () => {
	beforeEach(() => {
		useMidiLearnStore.setState({
			learnMode: false,
			bindings: [],
			pendingLearnParam: null,
		});
	});

	it("does not offer unsupported AU targets", () => {
		window.__czAuv3MidiTargets = ["macro1"];
		try {
			useMidiLearnStore.setState({ learnMode: true });
			const { result, unmount } = renderHook(() =>
				useMidiLearnTarget({ targetKey: "macro2" }),
			);
			expect(result.current.midiLearnState).toBeNull();
			act(() => result.current.onClick());
			expect(useMidiLearnStore.getState().pendingLearnParam).toBeNull();
			unmount();
		} finally {
			delete window.__czAuv3MidiTargets;
		}
	});

	it("returns null state with no target key", () => {
		const { result } = renderHook(() => useMidiLearnTarget({}));
		expect(result.current.midiLearnState).toBeNull();
	});

	it("switches available/targeted/mapped visual states", () => {
		act(() => {
			useMidiLearnStore.getState().setLearnMode(true);
		});
		const { result } = renderHook(() =>
			useMidiLearnTarget({ targetKey: "macro1", apply: vi.fn() }),
		);
		expect(result.current.midiLearnState).toBe("available");

		act(() => result.current.onClick());
		expect(result.current.midiLearnState).toBe("targeted");

		act(() => {
			useMidiLearnStore.setState({
				bindings: [{ paramKey: "macro1", channel: 0, cc: 18 }],
			});
		});
		expect(result.current.midiLearnState).toBe("mapped");
		act(() => {
			useMidiLearnStore.setState({ pendingLearnParam: "macro2" });
		});
		expect(result.current.midiLearnState).toBe("mapped");
	});

	it("registers and unregisters custom apply targets", () => {
		const apply = vi.fn();
		const { unmount } = renderHook(() =>
			useMidiLearnTarget({
				targetKey: "custom-target",
				label: "Custom",
				apply,
			}),
		);
		expect(getMidiLearnTargetRegistration("custom-target")).toBeDefined();
		unmount();
		expect(getMidiLearnTargetRegistration("custom-target")).toBeUndefined();
	});

	it("passes mode and threshold to the registration", () => {
		const apply = vi.fn();
		renderHook(() =>
			useMidiLearnTarget({
				targetKey: "edge-target",
				label: "Edge",
				mode: "edge-trigger",
				threshold: 64,
				apply,
			}),
		);
		const registration = getMidiLearnTargetRegistration("edge-target");
		expect(registration).toBeDefined();
		expect(registration?.mode).toBe("edge-trigger");
		expect(registration?.threshold).toBe(64);
	});
});
