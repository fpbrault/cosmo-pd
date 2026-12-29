declare global {
	interface Window {
		__czHostPlatform?: "macos" | "ios";
	}
}

const PRESS_ACTIVATABLE_SELECTOR = [
	"button",
	'input[type="checkbox"]',
	'[role="button"]',
	'[role="tab"]',
	'[role="switch"]',
	'[role="option"]',
	'[role="menuitem"]',
	'[role="checkbox"]',
	'[role="radio"]',
].join(", ");

const IGNORED_ANCESTOR_SELECTOR = [
	'[data-press-on-down="ignore"]',
	"[data-mini-note]",
	'[role="slider"]',
	'[aria-roledescription="sortable"]',
].join(", ");

const RECENT_RELEASE_SUPPRESSION_MS = 700;

type ReleasedTargetEntry = {
	target: HTMLElement;
	releasedAt: number;
};

/**
 * Detect whether Cosmo is running on an iPad (AUv3 iOS host or iPadOS browser).
 * Returns false on desktop macOS, Windows, Linux, and non-iPad devices.
 */
export function isIpadDevice(): boolean {
	if (typeof window === "undefined") {
		return false;
	}
	if (window.__czHostPlatform === "ios") {
		return true;
	}
	const nav = window.navigator;
	if (!nav) {
		return false;
	}
	if (/iPad/i.test(nav.userAgent)) {
		return true;
	}
	return nav.platform === "MacIntel" && nav.maxTouchPoints > 1;
}

function isDisabledElement(element: HTMLElement): boolean {
	if ("disabled" in element && (element as HTMLButtonElement).disabled) {
		return true;
	}
	return element.getAttribute("aria-disabled") === "true";
}

function resolvePressTarget(rawTarget: EventTarget | null): HTMLElement | null {
	if (!(rawTarget instanceof Element)) {
		return null;
	}
	if (rawTarget.closest(IGNORED_ANCESTOR_SELECTOR)) {
		return null;
	}
	const target = rawTarget.closest<HTMLElement>(PRESS_ACTIVATABLE_SELECTOR);
	if (!target) {
		return null;
	}
	if (target.closest(IGNORED_ANCESTOR_SELECTOR)) {
		return null;
	}
	if (isDisabledElement(target)) {
		return null;
	}
	return target;
}

function matchesTarget(
	tracked: HTMLElement,
	clicked: EventTarget | null,
): boolean {
	if (!(clicked instanceof Node)) {
		return false;
	}
	return tracked === clicked || tracked.contains(clicked);
}

/**
 * Installs document-level iPad touch-press activation.
 *
 * On iPad (WKWebView / Safari):
 * 1. Holding a note on the on-screen keyboard keeps an active touch pointer on
 *    screen, which causes WebKit to suppress synthetic `click` events for
 *    additional fingers tapping click-based controls.
 * 2. Even for single-finger taps, `click` fires on release instead of press.
 *
 * Activating press-eligible controls on `pointerdown` (for touch/pen on iPad
 * only) solves both issues while suppressing any follow-up browser `click` so
 * controls never double-trigger. Desktop platforms are completely unaffected.
 */
export function installIpadTouchPress(doc: Document = document): () => void {
	const activePressTargets = new Map<number, HTMLElement>();
	let recentReleasedTargets: ReleasedTargetEntry[] = [];
	let isSynthesizingClick = false;

	const pruneExpiredReleases = (now: number) => {
		if (recentReleasedTargets.length === 0) {
			return;
		}
		recentReleasedTargets = recentReleasedTargets.filter(
			(entry) => now - entry.releasedAt <= RECENT_RELEASE_SUPPRESSION_MS,
		);
	};

	const handlePointerDown = (event: PointerEvent) => {
		if (!isIpadDevice()) {
			return;
		}
		if (event.defaultPrevented) {
			return;
		}
		if (event.pointerType !== "touch" && event.pointerType !== "pen") {
			return;
		}

		const target = resolvePressTarget(event.target);
		if (!target) {
			return;
		}

		event.preventDefault();
		activePressTargets.set(event.pointerId, target);

		isSynthesizingClick = true;
		try {
			target.click();
		} finally {
			isSynthesizingClick = false;
		}
	};

	const handlePointerEnd = (event: PointerEvent) => {
		const target = activePressTargets.get(event.pointerId);
		if (!target) {
			return;
		}
		activePressTargets.delete(event.pointerId);
		const now = performance.now();
		pruneExpiredReleases(now);
		recentReleasedTargets.push({ target, releasedAt: now });
	};

	const handleClickCapture = (event: MouseEvent) => {
		if (isSynthesizingClick) {
			return;
		}
		if (!isIpadDevice()) {
			return;
		}

		const now = performance.now();
		pruneExpiredReleases(now);

		for (const tracked of activePressTargets.values()) {
			if (matchesTarget(tracked, event.target)) {
				event.preventDefault();
				event.stopImmediatePropagation();
				return;
			}
		}

		const matchIndex = recentReleasedTargets.findIndex((entry) =>
			matchesTarget(entry.target, event.target),
		);
		if (matchIndex !== -1) {
			recentReleasedTargets.splice(matchIndex, 1);
			event.preventDefault();
			event.stopImmediatePropagation();
		}
	};

	doc.addEventListener("pointerdown", handlePointerDown, false);
	doc.addEventListener("pointerup", handlePointerEnd, true);
	doc.addEventListener("pointercancel", handlePointerEnd, true);
	doc.addEventListener("click", handleClickCapture, true);

	return () => {
		doc.removeEventListener("pointerdown", handlePointerDown, false);
		doc.removeEventListener("pointerup", handlePointerEnd, true);
		doc.removeEventListener("pointercancel", handlePointerEnd, true);
		doc.removeEventListener("click", handleClickCapture, true);
		activePressTargets.clear();
		recentReleasedTargets = [];
	};
}
