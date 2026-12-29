import { useEffect } from "react";
import { installIpadTouchPress } from "@/lib/ipadTouchPress";

export function useIpadTouchPress(): void {
	useEffect(() => {
		if (typeof document === "undefined") {
			return;
		}
		return installIpadTouchPress(document);
	}, []);
}
