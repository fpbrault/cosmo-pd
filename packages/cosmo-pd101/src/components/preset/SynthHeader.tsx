import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { usePresetManager } from "@/context/PresetManagerContext";
import MasterVolumeControl from "../controls/MasterVolumeControl";
import PresetNavigator from "./PresetNavigator";

export type SynthHeaderProps = {
	onBrandInfoClick?: () => void;
	onStepPreset: (direction: -1 | 1) => void;
	isLibraryModeOpen: boolean;
	onLibraryModeChange: (open: boolean) => void;
	trailingContent?: ReactNode;
};

export default function SynthHeader({
	onBrandInfoClick,
	onStepPreset,
	isLibraryModeOpen = false,
	onLibraryModeChange,
	trailingContent,
}: SynthHeaderProps) {
	const { t } = useTranslation("synth");
	const {
		allPresetEntries,
		libraryStatus,
		navigationEntryIds,
		navigationFilter,
		activePresetId,
		activePresetNameBase,
		activePresetName,
		isPresetDirty,
		activatePreset,
		setNavigationEntryIds,
		setPresetFavorite,
		savePreset,
		savePresetAs,
	} = usePresetManager();
	const activeEntry =
		allPresetEntries.find((entry) => entry.id === activePresetId) ?? null;

	return (
		<header className="border-cz-border bg-cz-body @container flex shrink-0 flex-row items-center justify-between gap-3 border-b-4 px-4 py-2 shadow-inner">
			<button
				type="button"
				className="group focus-visible:ring-cz-light-blue flex min-h-11 shrink-0 cursor-pointer flex-col justify-center rounded-sm leading-none select-none focus-visible:ring-2 focus-visible:outline-none"
				aria-label={t("synthHeader.openInfoAria")}
				title={t("synthHeader.openInfoAria")}
				onClick={onBrandInfoClick}
			>
				<span className="flex items-baseline gap-2 text-[1.65rem] font-black uppercase @[78rem]:text-[1.9rem]">
					<span className="text-cz-cream font-['Michroma',sans-serif]">
						{t("synthHeader.brandCosmo")}
					</span>
					<span className="font-['Arial_Narrow','Arial',sans-serif] tracking-[-0.02em] text-transparent [-webkit-text-stroke:1.5px_var(--color-cz-gold)]">
						{t("synthHeader.brandPd")}
					</span>
				</span>
				<span className="bg-cz-gold group-hover:bg-cz-cream mt-0.75 block h-0.75 w-full rounded-full" />
			</button>

			<PresetNavigator
				filterLabel={navigationFilter}
				navigationIds={navigationEntryIds}
				presetCount={navigationEntryIds.length}
				entries={allPresetEntries}
				activeEntry={activeEntry}
				activePresetName={activePresetName}
				activePresetNameBase={activePresetNameBase}
				isPresetDirty={isPresetDirty}
				persistenceDisabled={libraryStatus.state !== "ready"}
				onStepPreset={onStepPreset}
				onActivatePreset={(entryId) => activatePreset({ entryId })}
				onNavigationEntriesChange={setNavigationEntryIds}
				onSetPresetFavorite={setPresetFavorite}
				onSavePreset={savePreset}
				onSavePresetAs={savePresetAs}
				isLibraryModeOpen={isLibraryModeOpen}
				onLibraryModeChange={onLibraryModeChange}
			/>

			{trailingContent}

			<MasterVolumeControl />
		</header>
	);
}
