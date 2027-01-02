import {
	DndContext,
	type DragEndEvent,
	DragOverlay,
	type KeyboardCoordinateGetter,
	KeyboardSensor,
	PointerSensor,
	pointerWithin,
	useSensor,
	useSensors,
} from "@dnd-kit/core";
import { SortableContext } from "@dnd-kit/sortable";
import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useSynthStore } from "@/features/synth/synthStore";
import FxIcon from "./FxIcon";
import FxSlotFrame from "./FxSlotFrame";
import { getFxTypeLabel } from "./fxTypeCategories";

export const FX_SLOT_INDICES = [0, 1, 2, 3, 4, 5];
export interface FxSelection {
	selected: number | null;
	onSelect: (slot: number | null) => void;
}
export type FxLayout = "focus" | "simple";
export default function FxChain({
	layout,
	selected,
	onSelect,
	knobSize,
}: FxSelection & { layout: FxLayout; knobSize?: number }) {
	const [dragging, setDragging] = useState<number | null>(null);
	const draggedType = useSynthStore((s) =>
		dragging === null ? null : s.fxSlots[dragging].type,
	);
	const reorder = useSynthStore((s) => s.reorderFxSlots);
	// Scaled webviews can offset the drag overlay from its slot. Use grid
	// indices for keyboard targeting so every arrow moves exactly one cell.
	const keyboardTarget = useRef<number | null>(null);
	const keyboardCoordinates: KeyboardCoordinateGetter = (
		event,
		{ context },
	) => {
		const index = keyboardTarget.current;
		if (index === null) return;
		const columns = layout === "focus" ? 1 : FX_SLOT_INDICES.length;
		let next = index;
		switch (event.code) {
			case "ArrowUp":
				next -= columns;
				break;
			case "ArrowDown":
				next += columns;
				break;
			case "ArrowLeft":
				if (index % columns) next--;
				break;
			case "ArrowRight":
				if ((index + 1) % columns) next++;
				break;
			default:
				return;
		}
		event.preventDefault();
		const rect = context.droppableRects.get(next);
		if (!rect || next === index) return;
		keyboardTarget.current = next;
		return { x: rect.left, y: rect.top };
	};
	const sensors = useSensors(
		// Only the touch-none grips activate this sensor. Start on press so
		// even a single move before release reaches collision detection.
		useSensor(PointerSensor),
		useSensor(KeyboardSensor, {
			coordinateGetter: keyboardCoordinates,
			keyboardCodes: {
				start: ["Space"],
				cancel: ["Escape"],
				end: ["Space", "Enter"],
			},
		}),
	);
	function moved({ active, over }: DragEndEvent) {
		setDragging(null);
		if (!over || active.id === over.id) return;
		const from = Number(active.id),
			to = Number(over.id);
		const current =
			selected === null ? null : useSynthStore.getState().fxSlots[selected];
		reorder(from, to);
		if (current) onSelect(useSynthStore.getState().fxSlots.indexOf(current));
	}
	return (
		<DndContext
			sensors={sensors}
			autoScroll={false}
			collisionDetection={(args) =>
				keyboardTarget.current === null
					? pointerWithin(args)
					: [{ id: keyboardTarget.current }]
			}
			onDragStart={(e) => {
				const index = Number(e.active.id);
				keyboardTarget.current =
					e.activatorEvent.type === "keydown" ? index : null;
				setDragging(index);
			}}
			onDragCancel={() => setDragging(null)}
			onDragEnd={moved}
		>
			<SortableContext items={FX_SLOT_INDICES}>
				<div
					data-testid={
						layout === "simple" ? "performance-fx-slots" : `fx-${layout}`
					}
					className={
						layout === "focus"
							? "bg-cz-border grid min-h-0 grid-rows-6 gap-px"
							: "divide-cz-border mt-1 grid min-h-0 flex-1 grid-cols-6 divide-x"
					}
				>
					{FX_SLOT_INDICES.map((slot) => (
						<FxSlotFrame
							key={slot}
							slot={slot}
							layout={layout}
							selected={selected}
							onSelect={onSelect}
							knobSize={knobSize}
						/>
					))}
				</div>
			</SortableContext>
			{draggedType &&
				createPortal(
					<DragOverlay
						dropAnimation={null}
						zIndex={10000}
						className="pointer-events-none"
					>
						<div
							data-testid="fx-drag-preview"
							className={`flex size-full justify-center select-none ${layout === "simple" ? "items-start" : "items-center"}`}
						>
							<div className="flex min-h-12 w-full max-w-52 -translate-y-3 -rotate-3 items-center justify-center gap-2 rounded-md border-2 border-[#9fbfff] bg-[#222938] px-2 py-3 text-center font-mono text-xs font-bold text-[#fff5df] uppercase shadow-2xl">
								<FxIcon type={draggedType} />
								{getFxTypeLabel(draggedType)}
							</div>
						</div>
					</DragOverlay>,
					document.body,
				)}
		</DndContext>
	);
}
