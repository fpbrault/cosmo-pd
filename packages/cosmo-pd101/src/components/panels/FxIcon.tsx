import type { FxSlotType } from "@/lib/synth/bindings/synth";
import { FX_UI_META } from "./drawer-modules/fxSlotModuleConfig";
import { FX_TYPE_ICONS } from "./fxTypeCategories";
export default function FxIcon({ type }: { type: FxSlotType }) {
	return (
		<svg
			aria-hidden="true"
			className="size-5 shrink-0"
			viewBox="0 0 24 24"
			fill="none"
			stroke={FX_UI_META[type].color}
			strokeWidth="1.7"
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			<path d={FX_TYPE_ICONS[type]} />
		</svg>
	);
}
