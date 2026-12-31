import { memo } from "react";
import { useTranslation } from "react-i18next";
import Button from "@/components/controls/Button";
import SynthTextInput from "@/components/controls/SynthTextInput";
import type { FilterOptions } from "./presetLibraryFilters";
import { getPresetTagCheckboxClassName } from "./presetTagTone";

export type CompactLibraryVariant = "bar" | "columns";
type SortKey = "star" | "favorite" | "name" | "bank" | "author" | "tags";

type CompactLibraryTopBarProps = {
	totalCount: number;
	search: string;
	onSearchChange: (value: string) => void;
	onClearSearch: () => void;
	onClose: () => void;
	variant: CompactLibraryVariant;
	onVariantChange: (variant: CompactLibraryVariant) => void;
	filtersOpen: boolean;
	onToggleFilters: () => void;
	activeFilterCount: number;
};

export const CompactLibraryTopBar = memo(function CompactLibraryTopBar({
	totalCount,
	search,
	onSearchChange,
	onClearSearch,
	onClose,
	variant,
	onVariantChange,
	filtersOpen,
	onToggleFilters,
	activeFilterCount,
}: CompactLibraryTopBarProps) {
	const { t } = useTranslation("synth");
	return (
		<div
			className="border-cz-border bg-cz-body flex shrink-0 items-center gap-2 border-b px-3 py-1.5"
			data-testid="compact-library-topbar"
		>
			<div className="border-cz-border bg-cz-inset flex min-w-52 flex-1 items-center overflow-hidden rounded-md border">
				<SynthTextInput
					value={search}
					onChange={onSearchChange}
					placeholder={t("presetLibrary.searchPlaceholder")}
					className="text-cz-cream placeholder-cz-cream-dim/70 h-8 min-w-0 flex-1 bg-transparent px-2.5 text-xs outline-none"
				/>
				<button
					type="button"
					className="btn btn-ghost btn-xs border-cz-border/70 text-cz-cream-dim hover:text-cz-cream mr-1.5 h-5 min-h-0 rounded-sm border px-1.5"
					aria-label={t("presetLibrary.clearSearchAria")}
					disabled={search.length === 0}
					onClick={onClearSearch}
				>
					x
				</button>
			</div>

			{variant === "bar" ? (
				<Button
					type="button"
					data-testid="compact-library-filters-toggle"
					aria-expanded={filtersOpen}
					className={`btn btn-xs h-8 min-h-0 font-mono text-[0.65rem] uppercase ${
						filtersOpen || activeFilterCount > 0
							? "border-cz-light-blue bg-cz-tab-blue/25 text-cz-cream"
							: "border-cz-border bg-cz-inset text-cz-cream/80"
					}`}
					onClick={onToggleFilters}
				>
					Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
				</Button>
			) : null}

			{/* TODO: Remove compact library layout switcher once preferred iPad layout is selected */}
			<div
				className="join border-cz-border shrink-0 border"
				data-testid="compact-library-variant-switch"
			>
				{(
					[
						{ id: "bar", label: "Bar" },
						{ id: "columns", label: "Columns" },
					] as const
				).map(({ id, label }) => (
					<button
						key={id}
						type="button"
						aria-pressed={variant === id}
						onClick={() => onVariantChange(id)}
						className={`join-item btn btn-xs h-8 min-h-0 px-2.5 font-mono text-[0.62rem] uppercase ${
							variant === id
								? "bg-cz-tab-blue text-white"
								: "bg-cz-inset text-cz-cream/70"
						}`}
					>
						{label}
					</button>
				))}
			</div>

			<span className="text-4xs text-cz-cream-dim shrink-0 font-mono tracking-[0.18em] uppercase">
				{totalCount}{" "}
				{totalCount === 1
					? t("presetLibrary.foundSingular")
					: t("presetLibrary.foundPlural")}
			</span>

			<Button
				type="button"
				className="btn btn-xs border-cz-border bg-cz-inset text-cz-cream hover:bg-cz-body h-8 min-h-0 shrink-0 px-3"
				onClick={onClose}
			>
				{t("presetLibrary.return")}
			</Button>
		</div>
	);
});

type CompactLibraryFilterDrawerProps = {
	authorOptions: FilterOptions;
	selectedAuthorFilter: string | null;
	onSelectAuthorFilter: (author: string) => void;
	onClearAuthorFilter: () => void;
	bankOptions: FilterOptions;
	selectedBankFilter: string | null;
	onSelectBankFilter: (bank: string) => void;
	onClearBankFilter: () => void;
	tagOptions: FilterOptions;
	selectedTagFilters: string[];
	onToggleTagFilter: (tag: string) => void;
	onClearTagFilters: () => void;
};

export const CompactLibraryFilterDrawer = memo(
	function CompactLibraryFilterDrawer({
		authorOptions,
		selectedAuthorFilter,
		onSelectAuthorFilter,
		onClearAuthorFilter,
		bankOptions,
		selectedBankFilter,
		onSelectBankFilter,
		onClearBankFilter,
		tagOptions,
		selectedTagFilters,
		onToggleTagFilter,
		onClearTagFilters,
	}: CompactLibraryFilterDrawerProps) {
		const { t } = useTranslation("synth");
		return (
			<div
				className="border-cz-border bg-cz-body/95 flex max-h-36 shrink-0 flex-wrap items-start gap-x-4 gap-y-2 overflow-y-auto border-b px-3 py-2"
				data-testid="compact-library-filter-drawer"
			>
				<div className="flex flex-wrap items-center gap-1">
					<span className="text-4xs text-cz-cream-dim mr-1 font-mono uppercase">
						{t("presetLibrary.filterAuthor")}
					</span>
					{authorOptions.map((option) => (
						<button
							key={option.value}
							type="button"
							disabled={option.disabled}
							aria-pressed={option.value === selectedAuthorFilter}
							onClick={() => onSelectAuthorFilter(option.value)}
							className={`btn btn-xs h-6 min-h-0 px-2 text-[0.65rem] ${
								option.value === selectedAuthorFilter
									? "btn-primary"
									: "btn-primary btn-soft"
							}`}
						>
							{option.value}
						</button>
					))}
					{selectedAuthorFilter ? (
						<button
							type="button"
							className="btn btn-xs btn-square h-6 min-h-0 w-6"
							aria-label={t("presetLibrary.clearAuthorFilters")}
							onClick={onClearAuthorFilter}
						>
							x
						</button>
					) : null}
				</div>

				<div className="flex flex-wrap items-center gap-1">
					<span className="text-4xs text-cz-cream-dim mr-1 font-mono uppercase">
						{t("presetLibrary.filterBank")}
					</span>
					{bankOptions.map((option) => (
						<button
							key={option.value}
							type="button"
							disabled={option.disabled}
							aria-pressed={option.value === selectedBankFilter}
							onClick={() => onSelectBankFilter(option.value)}
							className={`btn btn-xs h-6 min-h-0 px-2 text-[0.65rem] ${
								option.value === selectedBankFilter
									? "btn-secondary"
									: "btn-secondary btn-soft"
							}`}
						>
							{option.value}
						</button>
					))}
					{selectedBankFilter ? (
						<button
							type="button"
							className="btn btn-xs btn-square h-6 min-h-0 w-6"
							aria-label={t("presetLibrary.clearBankFilters")}
							onClick={onClearBankFilter}
						>
							x
						</button>
					) : null}
				</div>

				<div className="flex flex-wrap items-center gap-1">
					<span className="text-4xs text-cz-cream-dim mr-1 font-mono uppercase">
						{t("presetLibrary.filterTags")}
					</span>
					{tagOptions.map((option) => {
						const checked = selectedTagFilters.includes(option.value);
						return (
							<label
								key={option.value}
								className={getPresetTagCheckboxClassName(
									option.value,
									checked,
									option.disabled,
								)}
							>
								<input
									type="checkbox"
									name="compact-tag-filter"
									className="peer sr-only"
									checked={checked}
									disabled={option.disabled}
									onChange={() => onToggleTagFilter(option.value)}
								/>
								{option.value.toLowerCase()}
							</label>
						);
					})}
					{selectedTagFilters.length > 0 ? (
						<button
							type="button"
							className="btn btn-xs btn-square h-6 min-h-0 w-6"
							aria-label={t("presetLibrary.clearTagFilters")}
							onClick={onClearTagFilters}
						>
							x
						</button>
					) : null}
				</div>
			</div>
		);
	},
);

type CompactLibrarySideColumnsProps = {
	authorOptions: FilterOptions;
	selectedAuthorFilter: string | null;
	onSelectAuthorFilter: (author: string) => void;
	onClearAuthorFilter: () => void;
	bankOptions: FilterOptions;
	selectedBankFilter: string | null;
	onSelectBankFilter: (bank: string) => void;
	onClearBankFilter: () => void;
};

export const CompactLibraryLeftFilters = memo(
	function CompactLibraryLeftFilters({
		authorOptions,
		selectedAuthorFilter,
		onSelectAuthorFilter,
		onClearAuthorFilter,
		bankOptions,
		selectedBankFilter,
		onSelectBankFilter,
		onClearBankFilter,
	}: CompactLibrarySideColumnsProps) {
		const { t } = useTranslation("synth");
		return (
			<div
				className="border-cz-border bg-cz-body/70 flex min-h-0 flex-col gap-2 overflow-y-auto border-r p-2"
				data-testid="compact-library-left-filters"
			>
				<div>
					<div className="mb-1 flex items-center justify-between">
						<span className="text-4xs text-cz-cream-dim font-mono tracking-[0.16em] uppercase">
							{t("presetLibrary.filterAuthor")}
						</span>
						{selectedAuthorFilter ? (
							<button
								type="button"
								className="text-4xs text-cz-light-blue hover:underline"
								onClick={onClearAuthorFilter}
							>
								All
							</button>
						) : null}
					</div>
					<div className="flex flex-col gap-0.5">
						{authorOptions.map((option) => {
							const active = option.value === selectedAuthorFilter;
							return (
								<button
									key={option.value}
									type="button"
									disabled={option.disabled}
									aria-pressed={active}
									onClick={() => onSelectAuthorFilter(option.value)}
									className={`truncate rounded px-2 py-1 text-left font-mono text-xs transition-colors ${
										active
											? "bg-cz-tab-blue text-white"
											: "text-cz-cream/80 hover:bg-cz-inset disabled:opacity-40"
									}`}
								>
									{option.value}
								</button>
							);
						})}
					</div>
				</div>

				<div className="border-cz-border/60 border-t pt-2">
					<div className="mb-1 flex items-center justify-between">
						<span className="text-4xs text-cz-cream-dim font-mono tracking-[0.16em] uppercase">
							{t("presetLibrary.filterBank")}
						</span>
						{selectedBankFilter ? (
							<button
								type="button"
								className="text-4xs text-cz-light-blue hover:underline"
								onClick={onClearBankFilter}
							>
								All
							</button>
						) : null}
					</div>
					<div className="flex flex-col gap-0.5">
						{bankOptions.map((option) => {
							const active = option.value === selectedBankFilter;
							return (
								<button
									key={option.value}
									type="button"
									disabled={option.disabled}
									aria-pressed={active}
									onClick={() => onSelectBankFilter(option.value)}
									className={`truncate rounded px-2 py-1 text-left font-mono text-xs transition-colors ${
										active
											? "bg-cz-tab-blue text-white"
											: "text-cz-cream/80 hover:bg-cz-inset disabled:opacity-40"
									}`}
								>
									{option.value}
								</button>
							);
						})}
					</div>
				</div>
			</div>
		);
	},
);

type CompactLibraryTagsColumnProps = {
	tagOptions: FilterOptions;
	selectedTagFilters: string[];
	onToggleTagFilter: (tag: string) => void;
	onClearTagFilters: () => void;
};

export const CompactLibraryTagsColumn = memo(function CompactLibraryTagsColumn({
	tagOptions,
	selectedTagFilters,
	onToggleTagFilter,
	onClearTagFilters,
}: CompactLibraryTagsColumnProps) {
	const { t } = useTranslation("synth");
	return (
		<div
			className="border-cz-border bg-cz-body/70 flex min-h-0 flex-col gap-1 overflow-y-auto border-l p-2"
			data-testid="compact-library-tags-column"
		>
			<div className="mb-0.5 flex items-center justify-between">
				<span className="text-4xs text-cz-cream-dim font-mono tracking-[0.16em] uppercase">
					{t("presetLibrary.filterTags")}
				</span>
				{selectedTagFilters.length > 0 ? (
					<button
						type="button"
						className="text-4xs text-cz-light-blue hover:underline"
						onClick={onClearTagFilters}
					>
						Clear
					</button>
				) : null}
			</div>
			<div className="flex flex-col gap-0.5">
				{tagOptions.map((option) => {
					const active = selectedTagFilters.includes(option.value);
					return (
						<button
							key={option.value}
							type="button"
							disabled={option.disabled}
							aria-pressed={active}
							onClick={() => onToggleTagFilter(option.value)}
							className={`truncate rounded px-2 py-1 text-left font-mono text-xs capitalize transition-colors ${
								active
									? "bg-cz-tab-blue text-white"
									: "text-cz-cream/80 hover:bg-cz-inset disabled:opacity-40"
							}`}
						>
							{option.value.toLowerCase()}
						</button>
					);
				})}
			</div>
		</div>
	);
});

export const CompactLibrarySortBar = memo(function CompactLibrarySortBar({
	onToggleSort,
	sortIndicator: getSortIndicator,
}: {
	onToggleSort: (key: SortKey) => void;
	sortIndicator: (key: SortKey) => string;
}) {
	const { t } = useTranslation("synth");
	return (
		<div className="border-cz-border bg-cz-body text-4xs text-cz-cream-dim grid shrink-0 grid-cols-[2.5rem_2.5rem_minmax(10rem,1fr)_minmax(7rem,1fr)_7.5rem_minmax(8rem,1fr)] border-b px-4 py-1.5 font-mono tracking-[0.18em] uppercase">
			<button
				type="button"
				className="hover:text-cz-cream text-left"
				onClick={() => onToggleSort("star")}
			>
				★{getSortIndicator("star")}
			</button>
			<button
				type="button"
				className="hover:text-cz-cream text-left"
				onClick={() => onToggleSort("favorite")}
			>
				♥{getSortIndicator("favorite")}
			</button>
			<button
				type="button"
				className="hover:text-cz-cream text-left"
				onClick={() => onToggleSort("name")}
			>
				{t("presetLibrary.sortName")}
				{getSortIndicator("name")}
			</button>
			<button
				type="button"
				className="hover:text-cz-cream text-left"
				onClick={() => onToggleSort("bank")}
			>
				{t("presetLibrary.sortBank")}
				{getSortIndicator("bank")}
			</button>
			<button
				type="button"
				className="hover:text-cz-cream text-left"
				onClick={() => onToggleSort("author")}
			>
				{t("presetLibrary.sortAuthor")}
				{getSortIndicator("author")}
			</button>
			<button
				type="button"
				className="hover:text-cz-cream text-left"
				onClick={() => onToggleSort("tags")}
			>
				{t("presetLibrary.sortTags")}
				{getSortIndicator("tags")}
			</button>
		</div>
	);
});
