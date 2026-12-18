import { memo } from "react";
import { useTranslation } from "react-i18next";
import Button from "@/components/controls/Button";
import SynthTextInput from "@/components/controls/SynthTextInput";
import type { PresetEntry } from "@/features/synth/types/presetEntry";
import { PRESET_TAG_OPTIONS } from "@/lib/synth/presetTags";
import PresetMultiSelect from "./PresetMultiSelect";
import { getPresetTagBadgeClassName } from "./presetTagTone";

type PresetLibrarySidebarProps = {
	canSave: boolean;
	selectedEntry: PresetEntry | null;
	renameValue: string;
	onRenameValueChange: (name: string) => void;
	onCommitRename: () => void;
	authorValue: string;
	onAuthorValueChange: (author: string) => void;
	onCommitAuthor: () => void;
	descriptionValue: string;
	onDescriptionValueChange: (description: string) => void;
	onCommitDescription: () => void;
	selectedTags: string[];
	onSelectedTagsChange: (tags: string[]) => void;
	onExportSelectedPreset: () => void;
	onDeleteSelectedPreset: () => void;
	saveName: string;
	onSaveNameChange: (name: string) => void;
	onSave: () => void;
	onOpenSaveAs: () => void;
	onExportCurrentState: () => void;
	onImportClick: () => void;
	onInitPreset: () => void;
	importFeedback: {
		kind: "success" | "warning" | "error";
		message: string;
	} | null;
};

export default memo(function PresetLibrarySidebar({
	canSave,
	selectedEntry,
	renameValue,
	onRenameValueChange,
	onCommitRename,
	authorValue,
	onAuthorValueChange,
	onCommitAuthor,
	descriptionValue,
	onDescriptionValueChange,
	onCommitDescription,
	selectedTags,
	onSelectedTagsChange,
	onExportSelectedPreset,
	onDeleteSelectedPreset,
	onSave,
	onOpenSaveAs,
	onImportClick,
	onInitPreset,
	importFeedback,
}: PresetLibrarySidebarProps) {
	const { t } = useTranslation("synth");
	return (
		<aside className="border-cz-border bg-cz-surface flex h-full min-h-0 flex-col overflow-hidden border-t-0 border-l p-4">
			<div className="flex min-h-0 flex-1 flex-col gap-5">
				<section className="shrink-0">
					<h3 className="text-4xs text-cz-gold mb-2 font-mono tracking-[0.28em] uppercase">
						{t("presetLibrary.currentState")}
					</h3>
					<div className="mt-2 grid grid-cols-2 gap-2">
						<Button
							type="button"
							className="btn btn-sm btn-warning"
							disabled={!canSave}
							onClick={onSave}
						>
							{t("presetLibrary.save")}
						</Button>
						<Button
							type="button"
							className="btn btn-sm btn-success"
							onClick={onOpenSaveAs}
						>
							{t("presetLibrary.saveAs")}
						</Button>
						<Button
							type="button"
							className="btn btn-sm btn-secondary"
							onClick={onImportClick}
						>
							{t("presetLibrary.import")}
						</Button>
						<Button
							type="button"
							className="btn btn-sm btn-error"
							onClick={onInitPreset}
						>
							{t("presetLibrary.initPreset")}
						</Button>
						{importFeedback ? (
							<p
								className={`mt-2 text-xs ${
									importFeedback.kind === "error"
										? "text-red-400"
										: importFeedback.kind === "warning"
											? "text-amber-300"
											: "text-emerald-300"
								}`}
								role={importFeedback.kind === "error" ? "alert" : "status"}
							>
								{importFeedback.message}
							</p>
						) : null}
					</div>
					<div className="grid grid-cols-2 gap-2"></div>
				</section>

				<section className="border-cz-border/70 min-h-0 flex-1 overflow-y-auto border-t pt-5">
					<h3 className="text-4xs text-cz-gold mb-2 font-mono tracking-[0.28em] uppercase">
						{t("presetLibrary.selectedPreset")}
					</h3>
					{selectedEntry ? (
						<div className="mr-3 space-y-3">
							<div>
								<p className="text-4xs text-cz-cream-dim mb-1 font-mono tracking-[0.2em] uppercase">
									{t("presetLibrary.nameLabel")}
								</p>
								{selectedEntry.type === "local" ? (
									<SynthTextInput
										value={renameValue}
										onChange={onRenameValueChange}
										onBlur={onCommitRename}
										onCommit={onCommitRename}
										placeholder="Preset name"
									/>
								) : (
									<p className="text-cz-cream text-sm">{selectedEntry.label}</p>
								)}
							</div>
							<div>
								<p className="text-4xs text-cz-cream-dim mb-1 font-mono tracking-[0.2em] uppercase">
									{t("presetLibrary.authorLabel")}
								</p>
								{selectedEntry.type === "local" ? (
									<SynthTextInput
										value={authorValue}
										onChange={onAuthorValueChange}
										onBlur={onCommitAuthor}
										onCommit={onCommitAuthor}
										placeholder="Preset author"
									/>
								) : (
									<p className="text-cz-cream text-sm">
										{selectedEntry.author || t("presetLibrary.noAuthor")}
									</p>
								)}
								{selectedEntry.type === "local" && !selectedEntry.author ? (
									<p className="text-cz-cream-dim mt-1 text-xs">
										{t("presetLibrary.noAuthor")}
									</p>
								) : null}
							</div>
							<div>
								<p className="text-4xs text-cz-cream-dim mb-1 font-mono tracking-[0.2em] uppercase">
									{t("presetLibrary.descriptionLabel")}
								</p>
								{selectedEntry.type === "local" ? (
									<SynthTextInput
										multiline
										value={descriptionValue}
										onChange={onDescriptionValueChange}
										onBlur={onCommitDescription}
										onCommit={onCommitDescription}
										placeholder={t("presetLibrary.descriptionPlaceholder")}
									/>
								) : (
									<p className="text-cz-cream text-sm whitespace-pre-wrap">
										{selectedEntry.description ||
											t("presetLibrary.noDescription")}
									</p>
								)}
							</div>
							<div>
								<p className="text-4xs text-cz-cream-dim mb-1 font-mono tracking-[0.2em] uppercase">
									{t("presetLibrary.tagsLabel")}
								</p>
								<div className="mb-2 flex flex-wrap gap-2">
									{selectedTags.length > 0 ? (
										selectedTags.map((tag) => (
											<span
												key={tag}
												className={getPresetTagBadgeClassName(tag)}
											>
												{tag}
											</span>
										))
									) : (
										<span className="text-4xs text-cz-cream-dim font-mono tracking-[0.16em] uppercase">
											{t("presetLibrary.noTags")}
										</span>
									)}
								</div>
								{selectedEntry.type === "local" ? (
									<PresetMultiSelect
										label={t("presetLibrary.presetTagsLabel")}
										inputId="preset-tag-editor"
										options={PRESET_TAG_OPTIONS.map((tag) => ({
											value: tag,
											label: tag,
										}))}
										selectedValues={selectedTags}
										onChange={onSelectedTagsChange}
										placeholder="Select tags"
										clearButtonLabel="Clear preset tags"
										noOptionsMessage="No tags"
										tagTone
									/>
								) : null}
							</div>
							{selectedEntry.type === "local" ? (
								<div className="grid grid-cols-2 gap-2">
									<Button
										type="button"
										className="btn btn-sm border-cz-border bg-cz-inset text-cz-light-blue"
										onClick={onExportSelectedPreset}
									>
										{t("presetLibrary.export")}
									</Button>
									<Button
										type="button"
										className="btn btn-sm border-cz-border bg-cz-inset text-red-400"
										onClick={onDeleteSelectedPreset}
									>
										{t("presetLibrary.delete")}
									</Button>
								</div>
							) : null}
						</div>
					) : (
						<p className="text-cz-cream-dim text-xs">
							{t("presetLibrary.sidebarEmptyState")}
						</p>
					)}
				</section>
			</div>
		</aside>
	);
});
