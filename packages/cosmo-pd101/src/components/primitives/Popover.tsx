import {
	autoUpdate,
	FloatingFocusManager,
	FloatingPortal,
	flip,
	offset,
	type Placement,
	shift,
	size,
	useDismiss,
	useFloating,
	useInteractions,
} from "@floating-ui/react";
import { type ReactNode, useEffect, useState } from "react";
import "@/index.css";

export interface PopoverProps {
	open: boolean;
	onClose: () => void;
	triggerRef: React.RefObject<Element | null>;
	children: ReactNode;
	role?: "dialog" | "listbox" | "menu";
	ariaLabel?: string;
	ariaDescribedby?: string;
	ariaLabelledby?: string;
	modal?: boolean;
	closeOnOutsidePress?: boolean;
	placement?: Placement;
	initialFocus?: number;
}

export default function Popover({
	open,
	onClose,
	triggerRef,
	role = "dialog",
	ariaLabel,
	ariaDescribedby,
	ariaLabelledby,
	modal = true,
	closeOnOutsidePress = true,
	placement = "bottom",
	initialFocus,
	children,
}: PopoverProps) {
	const [portalRoot, setPortalRoot] = useState<HTMLElement | null>(() =>
		typeof document !== "undefined"
			? ((document.fullscreenElement as HTMLElement) ?? document.body)
			: null,
	);

	useEffect(() => {
		const updateRoot = () => {
			setPortalRoot(
				typeof document !== "undefined"
					? ((document.fullscreenElement as HTMLElement) ?? document.body)
					: null,
			);
		};
		document.addEventListener("fullscreenchange", updateRoot);
		return () => document.removeEventListener("fullscreenchange", updateRoot);
	}, []);

	const { refs, floatingStyles, context } = useFloating({
		open,
		onOpenChange: (isOpen) => {
			if (!isOpen) onClose();
		},
		placement,
		middleware: [
			offset(6),
			flip({ padding: 8 }),
			shift({ padding: 8, crossAxis: true }),
			size({
				padding: 8,
				apply({ availableWidth, availableHeight, elements }) {
					const viewportW =
						typeof window !== "undefined"
							? window.innerWidth - 16
							: availableWidth;
					const viewportH =
						typeof window !== "undefined"
							? window.innerHeight - 16
							: availableHeight;
					Object.assign(elements.floating.style, {
						maxWidth: `${Math.max(180, Math.floor(Math.max(availableWidth, viewportW)))}px`,
						maxHeight: `${Math.max(120, Math.floor(Math.max(availableHeight, viewportH)))}px`,
						overflowX: "auto",
						overflowY: "auto",
					});
				},
			}),
		],
		whileElementsMounted: autoUpdate,
	});

	useEffect(() => {
		if (triggerRef.current) {
			refs.setReference(triggerRef.current);
		}
	}, [triggerRef, triggerRef.current, refs]);

	const dismiss = useDismiss(context, {
		enabled: open,
		outsidePress: closeOnOutsidePress
			? (event) => {
					const target = event.target;
					if (
						target instanceof Element &&
						target.closest("[data-mini-note], [data-performance-wheel]")
					) {
						return false;
					}
					return true;
				}
			: false,
	});
	const { getFloatingProps } = useInteractions([dismiss]);

	if (!portalRoot) return null;

	return (
		<FloatingPortal root={portalRoot}>
			{open ? (
				<FloatingFocusManager
					context={context}
					modal={modal}
					returnFocus
					initialFocus={initialFocus}
				>
					{/* biome-ignore lint/a11y/useAriaPropsSupportedByRole: role is dynamic ("dialog" | "listbox") — both support aria-label */}
					<div
						data-theme="cosmo"
						ref={refs.setFloating}
						style={{
							...floatingStyles,
							zIndex: 9999,
						}}
						role={role}
						aria-label={ariaLabel}
						aria-describedby={ariaDescribedby}
						aria-labelledby={ariaLabelledby}
						aria-modal={modal ? true : undefined}
						className="border-cz-panel bg-base-200 pointer-events-auto overflow-auto rounded-lg border shadow-xl select-none"
						{...getFloatingProps()}
					>
						<div className="cz-popover-scale-inner">{children}</div>
					</div>
				</FloatingFocusManager>
			) : null}
		</FloatingPortal>
	);
}
