import { createContext, useContext } from "react";
export const FxSlotContext = createContext<"compact" | "focus" | null>(null);
export function useFxSlotContext() {
	return useContext(FxSlotContext);
}
