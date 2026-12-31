import { Children, Fragment, type ReactNode } from "react";
import SimpleSectionHeader from "./SimpleSectionHeader";

export default function PerformanceVoiceRack({
	children,
	spacious = false,
}: {
	children: ReactNode;
	spacious?: boolean;
}) {
	let hasPreviousSection = false;
	return (
		<section
			className="bg-cz-surface/80 flex min-w-0 flex-1 flex-col overflow-hidden"
			data-testid="simple-voice-rack"
		>
			<SimpleSectionHeader className="text-[0.5rem]">VOICE</SimpleSectionHeader>
			<div
				className={`grid min-h-0 flex-1 ${
					spacious
						? "grid-cols-[minmax(0,1fr)_16rem_minmax(0,2fr)_16rem_minmax(0,2fr)_10.5rem_minmax(0,2fr)_10rem_minmax(0,1fr)]"
						: "grid-cols-[minmax(0,1fr)_12.5rem_minmax(0,2fr)_12.5rem_minmax(0,2fr)_9rem_minmax(0,2fr)_8.5rem_minmax(0,1fr)]"
				}`}
			>
				<span aria-hidden="true" className="min-w-0" />
				{Children.map(children, (section) => {
					const showDivider = hasPreviousSection;
					hasPreviousSection = true;
					return (
						<Fragment>
							{showDivider ? (
								<span
									aria-hidden="true"
									className="bg-cz-border/80 my-1 w-px justify-self-center"
								/>
							) : null}
							{section}
						</Fragment>
					);
				})}
				<span aria-hidden="true" className="min-w-0" />
			</div>
		</section>
	);
}
