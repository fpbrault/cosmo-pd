import { create } from "zustand";
import type { LineIndex } from "@/components/controls/algo/algoControlTypes";

export type WaveSlot = `${LineIndex}${"A" | "B"}`;

// Editor state only. Recalling a patch always takes all four waves from the patch.
export const useBaseWaveLocks = create<{
	locked: Partial<Record<WaveSlot, boolean>>;
	clear: () => void;
	toggle: (slot: WaveSlot) => void;
}>()((set) => ({
	locked: {},
	clear: () => set({ locked: {} }),
	toggle: (slot) =>
		set(({ locked }) => ({ locked: { ...locked, [slot]: !locked[slot] } })),
}));
