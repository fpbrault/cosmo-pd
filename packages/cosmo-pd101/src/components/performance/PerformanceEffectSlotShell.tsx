import type { PropsWithChildren } from "react";

export default function PerformanceEffectSlotShell({
	children,
}: PropsWithChildren) {
	return (
		<div className="border-cz-border bg-cz-body/45 relative flex min-w-0 flex-1 flex-col items-center justify-center rounded-lg border px-1 shadow-inner">
			{children}
		</div>
	);
}
