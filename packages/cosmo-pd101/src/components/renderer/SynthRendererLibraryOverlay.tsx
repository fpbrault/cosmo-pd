import { motion } from "motion/react";
import { memo } from "react";
import PresetLibrary from "@/components/preset/PresetLibrary";
import { usePresetManager } from "@/context/PresetManagerContext";
import type { ExportedPresetFile } from "@/features/synth/presetManagerRepository";
import { LIBRARY_SLIDE_TRANSITION } from "./drawerHelpers";

const MemoPresetLibrary = memo(PresetLibrary);

function downloadPresetFile(file: ExportedPresetFile) {
	const blob = new Blob([file.json], {
		type: file.filename.endsWith(".toml")
			? "application/toml"
			: "application/json",
	});
	const url = URL.createObjectURL(blob);
	const anchor = document.createElement("a");
	anchor.href = url;
	anchor.download = file.filename;
	anchor.click();
	URL.revokeObjectURL(url);
}

type SynthRendererLibraryOverlayProps = {
	isOpen: boolean;
	compact?: boolean;
	onNavigationEntriesChange: (entryIds: string[], filterLabel?: string) => void;
	onClose: () => void;
};

export default memo(function SynthRendererLibraryOverlay({
	isOpen,
	compact = false,
	onNavigationEntriesChange,
	onClose,
}: SynthRendererLibraryOverlayProps) {
	const {
		allPresetEntries,
		libraryStatus,
		activePresetId,
		activePresetName,
		isPresetDirty,
		activatePreset,
		savePreset,
		savePresetAs,
		deletePreset,
		renamePreset,
		setPresetAuthor,
		setPresetDescription,
		setPresetFavorite,
		setPresetTags,
		exportPreset,
		exportCurrentState,
		importPresetFiles,
		initPreset,
		retryLibrary,
		repairLibrary,
		rebuildLibrary,
	} = usePresetManager();

	return (
		<motion.div
			aria-hidden={!isOpen}
			initial={false}
			animate={{ y: isOpen ? 0 : "-120%" }}
			transition={LIBRARY_SLIDE_TRANSITION}
			style={{ transformOrigin: "top center" }}
			className={`absolute inset-x-0 top-18 bottom-10 z-20 flex min-h-0 origin-top flex-col overflow-hidden shadow-lg shadow-black ${
				isOpen
					? "pointer-events-auto will-change-transform"
					: "pointer-events-none"
			}`}
		>
			<MemoPresetLibrary
				allEntries={allPresetEntries}
				libraryStatus={libraryStatus}
				activeEntryId={activePresetId}
				activePresetName={activePresetName}
				isPresetDirty={isPresetDirty}
				onActivatePreset={(ref) => {
					void activatePreset(ref);
				}}
				onSavePreset={(name) => {
					void savePreset(name);
				}}
				onSavePresetAs={(name) => {
					void savePresetAs(name);
				}}
				onDeletePreset={(id) => {
					void deletePreset(id);
				}}
				onRenamePreset={(id, newName) => {
					void renamePreset(id, newName);
				}}
				onSetPresetAuthor={(id, author) => {
					void setPresetAuthor(id, author);
				}}
				onSetPresetDescription={(id, description) => {
					void setPresetDescription(id, description);
				}}
				onSetPresetFavorite={(id, favorite) => {
					void setPresetFavorite(id, favorite);
				}}
				onSetPresetTags={(id, tags) => {
					void setPresetTags(id, tags);
				}}
				onExportPreset={(id) => {
					void exportPreset(id).then((file) => {
						if (file) {
							downloadPresetFile(file);
						}
					});
				}}
				onExportCurrentState={(name) => {
					void exportCurrentState(name).then(downloadPresetFile);
				}}
				onImportPresetFiles={async (files) => {
					return importPresetFiles(files);
				}}
				onInitPreset={() => {
					void initPreset();
				}}
				onRetryLibrary={
					retryLibrary
						? () => {
								void retryLibrary();
							}
						: undefined
				}
				onRepairLibrary={
					repairLibrary
						? () => {
								void repairLibrary();
							}
						: undefined
				}
				onRebuildLibrary={
					rebuildLibrary
						? () => {
								void rebuildLibrary();
							}
						: undefined
				}
				onNavigationEntriesChange={onNavigationEntriesChange}
				onClose={onClose}
				isOpen={isOpen}
				compact={compact}
			/>
		</motion.div>
	);
});
