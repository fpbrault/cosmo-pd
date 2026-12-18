import type { ReactNode } from "react";

type MiniKeyboardShellProps = {
	children: ReactNode;
};

export default function MiniKeyboardShell({
	children,
}: MiniKeyboardShellProps) {
	return (
		<div
			data-testid="mini-keyboard-overlay"
			className="border-cz-border bg-cz-body flex h-full w-full flex-col overflow-hidden border-t"
		>
			{children}
		</div>
	);
}
