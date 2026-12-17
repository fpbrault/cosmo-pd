import type { PropsWithChildren } from "react";

export default function PerformanceEffectSlotShell({
	children,
}: PropsWithChildren) {
	return (
		<div className="relative flex min-w-0 flex-1 flex-col items-center justify-center">
			{children}
		</div>
	);
}
