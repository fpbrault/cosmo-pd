import { useEffect, useState } from "react";
import PluginPage from "./PluginPage";
import "@/index.css";
import PluginUpdateNotification from "./update/PluginUpdateNotification";

declare const __CZ_APP_VERSION__: string;

export default function App() {
	const [documentVersion, setDocumentVersion] = useState(0);
	useEffect(() => {
		const restore = () => setDocumentVersion((version) => version + 1);
		window.addEventListener("cz-document-restored", restore);
		window.addEventListener("cz-retry-startup", restore);
		return () => {
			window.removeEventListener("cz-document-restored", restore);
			window.removeEventListener("cz-retry-startup", restore);
		};
	}, []);

	useEffect(() => {
		if (window.webkit?.messageHandlers?.cosmoPd101) {
			console.log(
				"[cosmo-ui] root mounted, sending webReady",
				performance.now(),
			);
			window.webkit.messageHandlers.cosmoPd101.postMessage({
				id: 0,
				method: "webReady",
				payload: { reason: "root-mounted", time: performance.now() },
			});
		}
	}, []);

	useEffect(() => {
		const textInputSelector =
			'input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="color"]):not([type="file"]), textarea, [contenteditable]:not([contenteditable="false"])';
		const selectableTargetSelector = `${textInputSelector}, [data-allow-selection='true']`;

		const resolveElement = (target: EventTarget | null): Element | null => {
			if (target instanceof Element) {
				return target;
			}
			if (target instanceof Node) {
				return target.parentElement;
			}
			return null;
		};

		const isEditableTarget = (target: EventTarget | null): boolean => {
			const element = resolveElement(target);
			return Boolean(element?.closest(textInputSelector));
		};

		const isSelectableTarget = (target: EventTarget | null): boolean => {
			const element = resolveElement(target);
			return Boolean(element?.closest(selectableTargetSelector));
		};

		const isInsideSelectableSelection = (selection: Selection): boolean => {
			return (
				isSelectableTarget(selection.anchorNode) ||
				isSelectableTarget(selection.focusNode)
			);
		};

		const handleSelectStart = (event: Event) => {
			if (!isSelectableTarget(event.target)) {
				event.preventDefault();
			}
		};

		const handleDragStart = (event: Event) => {
			if (!isSelectableTarget(event.target)) {
				event.preventDefault();
			}
		};

		const handleSelectionChange = () => {
			const selection = window.getSelection();
			if (!selection || selection.isCollapsed) {
				return;
			}
			if (!isInsideSelectableSelection(selection)) {
				selection.removeAllRanges();
			}
		};

		const handleKeyDown = (event: globalThis.KeyboardEvent) => {
			if (isEditableTarget(event.target)) {
				event.stopPropagation();
			}
		};

		document.addEventListener("selectstart", handleSelectStart);
		document.addEventListener("dragstart", handleDragStart);
		document.addEventListener("selectionchange", handleSelectionChange);
		document.addEventListener("keydown", handleKeyDown);

		return () => {
			document.removeEventListener("selectstart", handleSelectStart);
			document.removeEventListener("dragstart", handleDragStart);
			document.removeEventListener("selectionchange", handleSelectionChange);
			document.removeEventListener("keydown", handleKeyDown);
		};
	}, []);

	return (
		<PluginPage
			key={documentVersion}
			appVersion={__CZ_APP_VERSION__}
			utilityExtra={<PluginUpdateNotification />}
		/>
	);
}
