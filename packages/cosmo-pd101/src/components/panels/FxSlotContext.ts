import { createContext, useContext } from "react";
export const FxSlotContext = createContext<
	"compact" | "focus" | "inline-split" | null
>(null);
export const FxEditorHeaderSlotContext = createContext<HTMLElement | null>(
	null,
);
export function useFxSlotContext() {
	return useContext(FxSlotContext);
}
export function useFxEditorHeaderSlot() {
	return useContext(FxEditorHeaderSlotContext);
}
