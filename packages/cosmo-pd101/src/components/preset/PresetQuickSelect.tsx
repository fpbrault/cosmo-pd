import {
	type KeyboardEvent,
	type RefObject,
	useEffect,
	useId,
	useMemo,
	useRef,
	useState,
} from "react";
import { useTranslation } from "react-i18next";
import Popover from "@/components/primitives/Popover";
import type { PresetEntry } from "@/features/synth/types/presetEntry";
import { usePresetLibraryFilters } from "./PresetLibraryFiltersContext";
import {
	applyPresetLibraryFilters,
	countActivePresetFilters,
	getPresetFilterOptions,
} from "./presetLibraryFilters";
import { sortPresetLibraryEntries } from "./presetLibrarySort";
import { getPresetTagCheckboxClassName } from "./presetTagTone";

type PresetQuickSelectProps = {
	open: boolean;
	openedWithTouch: boolean;
	triggerRef: RefObject<HTMLButtonElement | null>;
	entries: PresetEntry[];
	activeEntryId: string | null;
	onActivatePreset: (entryId: string) => Promise<void>;
	onNavigationEntriesChange: (entryIds: string[], filterLabel?: string) => void;
	onClose: () => void;
};

export default function PresetQuickSelect({
	open,
	openedWithTouch,
	triggerRef,
	entries,
	activeEntryId,
	onActivatePreset,
	onNavigationEntriesChange,
	onClose,
}: PresetQuickSelectProps) {
	const { t } = useTranslation("synth");
	const [expanded, setExpanded] = useState(false);
	const listboxId = useId();
	const [loadingEntryId, setLoadingEntryId] = useState<string | null>(null);
	const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
	const {
		filterLabel,
		search,
		setSearch,
		authorFilter,
		setAuthorFilter,
		bankFilter,
		setBankFilter,
		tagFilters,
		setTagFilters,
		clearFilters,
		sortState,
	} = usePresetLibraryFilters();
	const filters = useMemo(
		() => ({ search, authorFilter, bankFilter, tagFilters }),
		[authorFilter, bankFilter, search, tagFilters],
	);
	const { bankOptions, authorOptions, tagOptions } = useMemo(
		() => getPresetFilterOptions(entries, filters),
		[entries, filters],
	);
	const activeFilterCount = countActivePresetFilters(filters);

	const filteredEntries = useMemo(() => {
		return sortPresetLibraryEntries(
			applyPresetLibraryFilters(entries, filters),
			sortState,
		);
	}, [entries, filters, sortState]);

	useEffect(() => {
		if (!open) {
			setLoadingEntryId(null);
			return;
		}
		onNavigationEntriesChange(
			filteredEntries.map((entry) => entry.id),
			filterLabel,
		);
	}, [filterLabel, filteredEntries, onNavigationEntriesChange, open]);

	useEffect(() => {
		if (!open) return;
		const activeIndex = filteredEntries.findIndex(
			(entry) => entry.id === activeEntryId,
		);
		if (activeIndex >= 0) {
			requestAnimationFrame(() => {
				optionRefs.current[activeIndex]?.scrollIntoView({ block: "nearest" });
			});
		}
	}, [activeEntryId, filteredEntries, open]);

	const focusOption = (index: number) => {
		const clampedIndex = Math.max(
			0,
			Math.min(index, filteredEntries.length - 1),
		);
		optionRefs.current[clampedIndex]?.focus();
	};

	const activateEntry = async (entry: PresetEntry) => {
		if (loadingEntryId) return;
		setLoadingEntryId(entry.id);
		try {
			await onActivatePreset(entry.id);
		} finally {
			setLoadingEntryId(null);
		}
	};

	const handleOptionKeyDown = async (
		event: KeyboardEvent<HTMLButtonElement>,
		index: number,
	) => {
		if (event.key === "ArrowDown") {
			event.preventDefault();
			const nextIndex = (index + 1) % filteredEntries.length;
			focusOption(nextIndex);
			await activateEntry(filteredEntries[nextIndex]);
		} else if (event.key === "ArrowUp") {
			event.preventDefault();
			const previousIndex =
				(index - 1 + filteredEntries.length) % filteredEntries.length;
			focusOption(previousIndex);
			await activateEntry(filteredEntries[previousIndex]);
		} else if (event.key === "Home") {
			event.preventDefault();
			focusOption(0);
		} else if (event.key === "End") {
			event.preventDefault();
			focusOption(filteredEntries.length - 1);
		}
	};

	const toggleTag = (tag: string) => {
		setTagFilters((current) =>
			current.includes(tag)
				? current.filter((value) => value !== tag)
				: [...current, tag],
		);
	};

	return (
		<Popover
			open={open}
			onClose={onClose}
			triggerRef={triggerRef}
			ariaLabel={t("presetNavigator.quickSelectAria")}
			placement="bottom"
			initialFocus={openedWithTouch ? -1 : 0}
		>
			<div className="bg-cz-panel max-h-[75vh] w-[min(34rem,calc(100vw-1.5rem))] overflow-auto">
				<div className="min-w-0 p-2">
					<label className="border-cz-border bg-cz-inset focus-within:border-cz-light-blue/70 flex min-h-11 items-center gap-2 rounded-md border px-3">
						<svg
							viewBox="0 0 24 24"
							className="stroke-cz-cream-dim h-4 w-4 shrink-0 fill-none"
							strokeWidth="2"
							aria-hidden="true"
						>
							<circle cx="11" cy="11" r="7" />
							<path d="m20 20-4-4" />
						</svg>
						<input
							id={`${listboxId}-search`}
							type="search"
							value={search}
							onChange={(event) => setSearch(event.target.value)}
							onKeyDown={(event) => {
								if (event.key === "ArrowDown" && filteredEntries.length > 0) {
									event.preventDefault();
									focusOption(0);
								}
							}}
							placeholder={t("presetNavigator.searchPlaceholder")}
							aria-controls={listboxId}
							className="text-cz-cream placeholder:text-cz-cream-dim/70 h-9 min-w-0 flex-1 bg-transparent font-mono text-sm outline-none"
						/>
						<span className="text-cz-cream-dim shrink-0 font-mono text-[0.58rem] tracking-[0.08em] uppercase">
							{t("presetNavigator.resultCount", {
								count: filteredEntries.length,
							})}
						</span>
					</label>
					<div className="mt-2 flex items-center gap-2">
						<button
							type="button"
							className="btn btn-xs border-cz-border bg-cz-inset text-cz-cream font-mono"
							aria-expanded={expanded}
							onClick={() => setExpanded(!expanded)}
						>
							Filters{" "}
							{activeFilterCount > 0 && (
								<span
									role="status"
									aria-label={t("presetNavigator.activeFilterCount", {
										count: activeFilterCount,
									})}
								>
									{activeFilterCount}
								</span>
							)}{" "}
							{expanded ? "▴" : "▾"}
						</button>
						<span className="text-cz-gold truncate font-mono text-xs">
							{[bankFilter, authorFilter, ...tagFilters]
								.filter(Boolean)
								.join(" · ")}
						</span>
						<button
							type="button"
							className="btn btn-ghost btn-xs ml-auto"
							disabled={!activeFilterCount && !search}
							onClick={clearFilters}
						>
							Clear
						</button>
					</div>
					{expanded && (
						<div className="bg-cz-body/60 mt-2 flex max-h-40 flex-wrap gap-2 overflow-auto p-2">
							<label className="text-cz-cream-dim block flex-1 font-mono text-[0.55rem] tracking-[0.14em] uppercase">
								{t("presetLibrary.filterBank")}
								<select
									value={bankFilter ?? ""}
									onChange={(event) =>
										setBankFilter(event.target.value || null)
									}
									className="select select-xs border-cz-border bg-cz-inset text-cz-cream mt-1 w-full rounded-sm font-mono text-[0.65rem]"
								>
									<option value="">{t("presetNavigator.allBanks")}</option>
									{bankOptions.map((option) => (
										<option
											key={option.value}
											value={option.value}
											disabled={option.disabled}
										>
											{option.value}
										</option>
									))}
								</select>
							</label>

							<label className="text-cz-cream-dim block flex-1 font-mono text-[0.55rem] tracking-[0.14em] uppercase">
								{t("presetLibrary.filterAuthor")}
								<select
									value={authorFilter ?? ""}
									onChange={(event) =>
										setAuthorFilter(event.target.value || null)
									}
									className="select select-xs border-cz-border bg-cz-inset text-cz-cream mt-1 w-full rounded-sm font-mono text-[0.65rem]"
								>
									<option value="">{t("presetNavigator.allAuthors")}</option>
									{authorOptions.map((option) => (
										<option
											key={option.value}
											value={option.value}
											disabled={option.disabled}
										>
											{option.value}
										</option>
									))}
								</select>
							</label>

							<fieldset className="w-full">
								<legend className="text-cz-cream-dim font-mono text-[0.55rem] tracking-[0.14em] uppercase">
									{t("presetLibrary.filterTags")}
								</legend>
								<div className="mt-1 flex flex-wrap gap-1">
									{tagOptions.map((option) => {
										const checked = tagFilters.includes(option.value);
										return (
											<label
												key={option.value}
												className={`${getPresetTagCheckboxClassName(option.value, checked, option.disabled)} !h-7 !min-h-7 !px-1 !text-[0.55rem]`}
											>
												<input
													type="checkbox"
													className="peer sr-only"
													checked={checked}
													disabled={option.disabled}
													onChange={() => toggleTag(option.value)}
												/>
												{option.value}
											</label>
										);
									})}
								</div>
							</fieldset>
						</div>
					)}

					<div
						id={listboxId}
						role="listbox"
						aria-label={t("presetNavigator.quickSelectListAria")}
						data-preset-browser="true"
						className="border-cz-border bg-cz-inset mt-2 max-h-[min(21rem,40vh)] [scrollbar-gutter:stable] overflow-y-auto overscroll-contain rounded-md border p-1"
					>
						{filteredEntries.length === 0 ? (
							<p className="text-cz-cream-dim px-3 py-8 text-center font-mono text-xs tracking-[0.16em] uppercase">
								{t("presetNavigator.noResults")}
							</p>
						) : (
							filteredEntries.map((entry, index) => {
								const active = entry.id === activeEntryId;
								const metadata = `${entry.bankName ?? entry.sourceLabel} · ${entry.author || t("synthHeader.unknownAuthor")}`;
								return (
									<button
										key={entry.id}
										ref={(node) => {
											optionRefs.current[index] = node;
										}}
										type="button"
										role="option"
										aria-selected={active}
										aria-label={`${entry.label}, ${metadata}`}
										disabled={loadingEntryId !== null}
										onClick={() => void activateEntry(entry)}
										onKeyDown={(event) =>
											void handleOptionKeyDown(event, index)
										}
										className={`focus-visible:outline-cz-light-blue/70 grid min-h-13 w-full touch-manipulation grid-cols-[2.25rem_minmax(0,1fr)_2.25rem] items-center rounded-sm px-1 text-left transition-colors focus-visible:outline focus-visible:outline-2 ${
											active
												? "bg-cz-surface text-cz-cream"
												: "text-cz-cream hover:bg-cz-surface/60 active:bg-cz-surface"
										}`}
									>
										<span
											className={`text-center text-xl ${entry.favorite ? "text-cz-gold" : "text-cz-cream-dim/70"}`}
											aria-hidden="true"
										>
											{entry.favorite ? "♥" : "♡"}
										</span>
										<span className="min-w-0 px-1">
											<span className="block truncate text-sm font-semibold">
												{entry.label}
											</span>
											<span className="text-cz-cream-dim mt-0.5 block truncate font-mono text-[0.58rem] tracking-[0.08em] uppercase">
												{metadata}
											</span>
										</span>
										<span
											className={`text-center text-lg ${entry.starred ? "text-cz-gold" : "text-cz-cream-dim/35"}`}
											aria-hidden="true"
										>
											{entry.starred ? "★" : "☆"}
										</span>
									</button>
								);
							})
						)}
					</div>
				</div>
			</div>
		</Popover>
	);
}
