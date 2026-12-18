import CzButton from "@/components/primitives/CzButton";

const paths = {
	lowPass: "M1 3 H10 Q14 3 16 7 L22 14",
	highPass: "M2 14 L8 7 Q10 3 14 3 H23",
	bandPass: "M1 14 L7 6 Q12 -1 17 6 L23 14",
	sine: "M1 8 C4 0 9 0 12 8 S20 16 23 8",
	triangle: "M1 14 L7 2 L17 14 L23 2",
	saw: "M1 14 L12 2 V14 L23 2 V14",
	invertedSaw: "M1 2 L12 14 V2 L23 14 V2",
	square: "M1 14 V2 H12 V14 H23 V2",
};
export type SelectorIcon = keyof typeof paths;

interface SelectorProps<T extends string | number> {
	label: string;
	value: unknown;
	options: ReadonlyArray<{
		value: T;
		label: string;
		tooltip: string;
		preserveCase?: boolean;
		shape?: SelectorIcon;
	}>;
	onChange: (value: T) => void;
}

export default function CzSelector<T extends string | number>({
	label,
	value,
	options,
	onChange,
}: SelectorProps<T>) {
	return (
		<fieldset
			aria-label={label}
			className="text-cz-cream flex w-full min-w-0 flex-wrap items-start justify-evenly gap-x-1 gap-y-2"
		>
			{options.map((option) => (
				<CzButton
					key={option.value}
					active={option.value === value}
					ariaPressed={option.value === value}
					ariaLabel={option.label}
					tooltip={option.tooltip}
					className="max-w-full min-w-9 text-center wrap-anywhere [&_button]:relative [&_button]:after:absolute [&_button]:after:-inset-x-0.5 [&_button]:after:-top-3 [&_button]:after:-bottom-5"
					onClick={() => onChange(option.value)}
				>
					{option.shape ? (
						<svg
							aria-hidden="true"
							className="mt-0.5 h-3.5 w-5"
							viewBox="0 0 24 16"
							stroke="currentColor"
							strokeWidth="1.8"
							strokeLinejoin="round"
							strokeLinecap="round"
							fill="none"
						>
							<path d={paths[option.shape]} />
						</svg>
					) : option.preserveCase ? (
						<span className="normal-case">{option.label}</span>
					) : (
						option.label
					)}
				</CzButton>
			))}
		</fieldset>
	);
}
