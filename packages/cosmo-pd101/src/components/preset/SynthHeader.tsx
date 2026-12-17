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
		<header className="border-cz-border bg-cz-body flex shrink-0 flex-row items-center justify-between gap-3 border-b-4 px-8 py-2 shadow-inner">
			{/* Hardware nameplate logo */}
			<div className="flex shrink-0 items-center gap-4">
				<div className="flex flex-col items-start leading-none select-none">
					<div className="flex items-baseline gap-2">
						<span
							className="text-cz-cream text-[2.1rem] leading-none font-black uppercase"
							style={{ fontFamily: "'Michroma', sans-serif" }}
						>
							{t("synthHeader.brandCosmo")}
						</span>
						<span className="font-['Arial_Narrow','Arial',sans-serif] text-[2.1rem] leading-none font-black tracking-[-0.02em] text-transparent uppercase [-webkit-text-stroke:1.5px_var(--color-cz-gold)]">
							{t("synthHeader.brandPd")}
						</span>
					</div>
					<span className="bg-cz-gold mt-0.75 block h-0.75 w-full rounded-full" />
				</div>
			</div>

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

			<button
				type="button"
				className="group border-cz-border focus-visible:ring-cz-light-blue/70 flex flex-col justify-center border-l pl-4 text-left focus-visible:ring-2 focus-visible:outline-none"
				aria-label={t("synthHeader.openInfoAria")}
				onClick={onBrandInfoClick}
			>
				<span className="text-4xs text-cz-light-blue group-hover:text-cz-cream group-focus-visible:text-cz-cream font-mono tracking-[0.3em] uppercase transition-colors">
					{t("synthHeader.phaseDistortion")}
				</span>
				<span className="text-cz-cream group-hover:text-cz-gold group-focus-visible:text-cz-gold font-mono text-xs font-semibold tracking-[0.18em] uppercase transition-colors">
					{t("synthHeader.synthesizerLab")}
				</span>
			</button>
			<MasterVolumeControl />
		</header>
	);
}
