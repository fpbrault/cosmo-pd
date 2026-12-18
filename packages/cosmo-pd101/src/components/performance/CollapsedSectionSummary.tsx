import type { PropsWithChildren } from "react";
import SimpleSectionHeader from "./SimpleSectionHeader";

type CollapsedSectionSummaryProps = PropsWithChildren<{
	title: string;
	ariaLabel: string;
	testId: string;
	onExpand: () => void;
	className?: string;
	headerClassName?: string;
}>;

export default function CollapsedSectionSummary({
	title,
	ariaLabel,
	testId,
	onExpand,
	className = "",
	headerClassName = "",
	children,
}: CollapsedSectionSummaryProps) {
	return (
		<div
			className={`group bg-cz-surface/80 text-cz-cream hover:bg-cz-inset relative flex h-full w-full min-w-0 flex-col items-center p-0 transition-colors ${className}`}
			data-testid={testId}
		>
			<button
				type="button"
				onClick={onExpand}
				aria-label={ariaLabel}
				className="focus:ring-cz-light-blue absolute inset-0 z-10 focus:ring-1 focus:outline-none focus:ring-inset"
			/>
			<SimpleSectionHeader
				className={`px-0 transition-[filter] group-hover:brightness-125 ${headerClassName}`}
			>
				{title}
			</SimpleSectionHeader>
			{children}
		</div>
	);
}
