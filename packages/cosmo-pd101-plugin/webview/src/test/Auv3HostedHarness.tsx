import {
	type Auv3FitMode,
	computeAuv3AvailableVirtualHeight,
} from "@cosmo/cosmo-pd101";
import {
	type PointerEvent as ReactPointerEvent,
	useCallback,
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
} from "react";

type DevicePreset = {
	id: string;
	label: string;
	landscapeWidth: number;
	landscapeHeight: number;
};

type PanePreset = {
	id: string;
	label: string;
	width: number;
	height: number;
	mode?: "hosted" | "standalone";
};

const DEVICE_PRESETS: DevicePreset[] = [
	{
		id: "ipad-air-11",
		label: 'iPad Air 11"',
		landscapeWidth: 1194,
		landscapeHeight: 834,
	},
	{
		id: "ipad-pro-13",
		label: 'iPad Pro 13"',
		landscapeWidth: 1376,
		landscapeHeight: 1032,
	},
	{
		id: "ipad-mini",
		label: "iPad mini",
		landscapeWidth: 1133,
		landscapeHeight: 744,
	},
];

const PANE_PRESETS: PanePreset[] = [
	{ id: "logic-ultra-short", label: "Ultra Short", width: 782, height: 170 },
	{ id: "logic-short", label: "Logic Short", width: 782, height: 272 },
	{ id: "logic-medium", label: "Logic Med", width: 782, height: 384 },
	{ id: "logic-full", label: "Logic Full", width: 782, height: 590 },
	{ id: "logic-short-wide", label: "Wide Short", width: 1194, height: 310 },
	{ id: "logic-medium-wide", label: "Wide Med", width: 1194, height: 450 },
	{ id: "logic-full-wide", label: "Wide Full", width: 1194, height: 600 },
	{ id: "aum-float", label: "AUM Float", width: 680, height: 520 },
	{ id: "aum-portrait", label: "AUM Tall", width: 520, height: 760 },
	{
		id: "standalone-full",
		label: "Standalone",
		width: 1194,
		height: 834,
		mode: "standalone",
	},
];

const MIN_PANE_WIDTH = 360;
const MAX_PANE_WIDTH = 1400;
const MIN_PANE_HEIGHT = 150;
const MAX_PANE_HEIGHT = 1050;

function clamp(value: number, min: number, max: number) {
	return Math.round(Math.min(max, Math.max(min, value)));
}

function resolveInitialPreset(): PanePreset {
	const param = new URLSearchParams(window.location.search).get("auv3Hosted");
	if (param) {
		const match = PANE_PRESETS.find((preset) => preset.id === param);
		if (match) return match;
	}
	return PANE_PRESETS[1];
}

export function publishSimulatedHostToWindow(
	targetWindow: Window,
	{
		width,
		height,
		deviceLandscapeAspectRatio,
		deviceLandscapeHeight,
		mode,
		dispatchContext,
	}: {
		width: number;
		height: number;
		deviceLandscapeAspectRatio: number;
		deviceLandscapeHeight: number;
		mode: "hosted" | "standalone";
		dispatchContext: boolean;
	},
) {
	const fitMode: Auv3FitMode = mode === "hosted" ? "fit-width" : "fit-bounds";
	const w = targetWindow as Window & {
		__czHostPlatform?: "ios" | "macos";
		__czRuntimeMode?: "auv3-hosted" | "plugin" | "standalone";
		__czAuv3FitMode?: Auv3FitMode;
		__czSupportsStandaloneAppSettings?: boolean;
		__czHostSize?: {
			width: number;
			height: number;
			scale?: number;
			deviceLandscapeAspectRatio: number;
			deviceLandscapeHeight: number;
			fitMode: Auv3FitMode;
			reason?: string;
		};
	};
	w.__czHostPlatform = "ios";
	w.__czRuntimeMode = mode === "hosted" ? "auv3-hosted" : "standalone";
	w.__czAuv3FitMode = fitMode;
	w.__czSupportsStandaloneAppSettings = mode === "standalone";
	w.__czHostSize = {
		width,
		height,
		scale: targetWindow.devicePixelRatio || 2,
		deviceLandscapeAspectRatio,
		deviceLandscapeHeight,
		fitMode,
		reason: "auv3HostedHarness",
	};
	if (dispatchContext) {
		targetWindow.dispatchEvent(new Event("cz-host-context-changed"));
	}
	targetWindow.dispatchEvent(
		new CustomEvent("cz-host-size-changed", { detail: w.__czHostSize }),
	);
	targetWindow.dispatchEvent(new Event("resize"));
}

type Auv3HostedHarnessProps = {
	onExit: () => void;
};

export default function Auv3HostedHarness({ onExit }: Auv3HostedHarnessProps) {
	const initialPreset = resolveInitialPreset();
	const [deviceId, setDeviceId] = useState(DEVICE_PRESETS[0].id);
	const [mode, setMode] = useState<"hosted" | "standalone">(
		initialPreset.mode ?? "hosted",
	);
	const [paneWidth, setPaneWidth] = useState(initialPreset.width);
	const [paneHeight, setPaneHeight] = useState(initialPreset.height);
	const [activePresetId, setActivePresetId] = useState<string | null>(
		initialPreset.id,
	);
	const [hudState, setHudState] = useState({ tier: "—", scroll: "—" });
	const [iframeLoadedTick, setIframeLoadedTick] = useState(0);
	const iframeRef = useRef<HTMLIFrameElement | null>(null);
	const dragRef = useRef<{
		axis: "height" | "width";
		pointerId: number;
		startPos: number;
		startSize: number;
	} | null>(null);

	const device =
		DEVICE_PRESETS.find((entry) => entry.id === deviceId) ?? DEVICE_PRESETS[0];
	const deviceAspectRatio = device.landscapeWidth / device.landscapeHeight;

	// Build initial iframe URL once so resizing never reloads the plugin document.
	const initialIframeSrcRef = useRef<string | null>(null);
	if (initialIframeSrcRef.current === null) {
		const params = new URLSearchParams({
			auv3HostedFrame: "1",
			w: String(initialPreset.width),
			h: String(initialPreset.height),
			ratio: String(
				DEVICE_PRESETS[0].landscapeWidth / DEVICE_PRESETS[0].landscapeHeight,
			),
			screenH: String(DEVICE_PRESETS[0].landscapeHeight),
			mode: initialPreset.mode ?? "hosted",
		});
		initialIframeSrcRef.current = `${window.location.pathname}?${params.toString()}`;
	}

	const syncIframeHost = useCallback(() => {
		const frameWindow = iframeRef.current?.contentWindow;
		if (!frameWindow) return;
		publishSimulatedHostToWindow(frameWindow, {
			width: paneWidth,
			height: paneHeight,
			deviceLandscapeAspectRatio: deviceAspectRatio,
			deviceLandscapeHeight: device.landscapeHeight,
			mode,
			dispatchContext: true,
		});
	}, [device.landscapeHeight, deviceAspectRatio, mode, paneHeight, paneWidth]);

	// Synchronize globals inside the iframe whenever size/mode/device changes.
	useLayoutEffect(() => {
		syncIframeHost();
	}, [syncIframeHost]);

	// Mirror live data-auv3-* attributes from the iframe document into the HUD.
	useEffect(() => {
		void iframeLoadedTick;
		const doc = iframeRef.current?.contentDocument;
		if (!doc?.body) return;
		const readAttrs = () => {
			const hostedEl = doc.querySelector("[data-auv3-hosted]");
			setHudState({
				tier: hostedEl?.getAttribute("data-auv3-mode") ?? "standalone",
				scroll: hostedEl?.getAttribute("data-auv3-scroll") ?? "false",
			});
		};
		readAttrs();
		const observer = new MutationObserver(readAttrs);
		observer.observe(doc.body, {
			subtree: true,
			childList: true,
			attributes: true,
			attributeFilter: ["data-auv3-mode", "data-auv3-scroll"],
		});
		return () => observer.disconnect();
	}, [iframeLoadedTick]);

	const applyPreset = useCallback((preset: PanePreset) => {
		setActivePresetId(preset.id);
		setPaneWidth(preset.width);
		setPaneHeight(preset.height);
		setMode(preset.mode ?? "hosted");
	}, []);

	const startDrag = useCallback(
		(axis: "height" | "width") =>
			(event: ReactPointerEvent<HTMLDivElement>) => {
				event.preventDefault();
				event.currentTarget.setPointerCapture(event.pointerId);
				dragRef.current = {
					axis,
					pointerId: event.pointerId,
					startPos: axis === "height" ? event.clientY : event.clientX,
					startSize: axis === "height" ? paneHeight : paneWidth,
				};
				setActivePresetId(null);
			},
		[paneHeight, paneWidth],
	);

	const moveDrag = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
		const drag = dragRef.current;
		if (!drag || drag.pointerId !== event.pointerId) return;
		event.preventDefault();
		if (drag.axis === "height") {
			// Top drawer handle: dragging UP increases height, dragging DOWN shrinks height.
			const delta = drag.startPos - event.clientY;
			setPaneHeight(
				clamp(drag.startSize + delta, MIN_PANE_HEIGHT, MAX_PANE_HEIGHT),
			);
		} else {
			const delta = event.clientX - drag.startPos;
			setPaneWidth(
				clamp(drag.startSize + delta, MIN_PANE_WIDTH, MAX_PANE_WIDTH),
			);
		}
	}, []);

	const endDrag = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
		if (dragRef.current?.pointerId !== event.pointerId) return;
		dragRef.current = null;
		if (event.currentTarget.hasPointerCapture(event.pointerId)) {
			event.currentTarget.releasePointerCapture(event.pointerId);
		}
	}, []);

	const virtualHeight = computeAuv3AvailableVirtualHeight({
		hostWidth: paneWidth,
		hostHeight: paneHeight,
		deviceLandscapeAspectRatio: deviceAspectRatio,
	});

	return (
		<div
			className="flex h-dvh w-screen flex-col overflow-hidden bg-[#0e0f12] font-mono text-white"
			data-testid="auv3-hosted-harness"
		>
			{/* Top DAW simulator control bar */}
			<div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-white/15 bg-[#17191f] px-3 py-2 text-xs">
				<span className="font-bold tracking-wider text-amber-300 uppercase">
					iPad AUv3 Sim
				</span>

				<select
					aria-label="Simulated iPad screen"
					value={deviceId}
					onChange={(e) => setDeviceId(e.target.value)}
					className="rounded border border-white/20 bg-black/50 px-2 py-1 text-xs text-white"
				>
					{DEVICE_PRESETS.map((entry) => (
						<option key={entry.id} value={entry.id}>
							{entry.label}
						</option>
					))}
				</select>

				<div className="flex flex-wrap items-center gap-1">
					{PANE_PRESETS.map((preset) => (
						<button
							key={preset.id}
							type="button"
							onClick={() => applyPreset(preset)}
							className={`rounded border px-2 py-1 text-[11px] transition-colors ${
								activePresetId === preset.id
									? "border-sky-400 bg-sky-500/25 text-sky-200"
									: "border-white/15 bg-white/5 text-white/75 hover:bg-white/10"
							}`}
						>
							{preset.label}
						</button>
					))}
				</div>

				<div className="ml-auto flex items-center gap-3 text-[11px]">
					<label className="flex items-center gap-1.5">
						<span className="text-white/60">W</span>
						<input
							type="range"
							aria-label="Host pane width"
							min={MIN_PANE_WIDTH}
							max={MAX_PANE_WIDTH}
							value={paneWidth}
							onChange={(e) => {
								setActivePresetId(null);
								setPaneWidth(Number(e.target.value));
							}}
							className="w-20 accent-sky-400"
						/>
						<span className="w-10 text-right">{paneWidth}</span>
					</label>

					<label className="flex items-center gap-1.5">
						<span className="text-white/60">H</span>
						<input
							type="range"
							aria-label="Host pane height"
							min={MIN_PANE_HEIGHT}
							max={MAX_PANE_HEIGHT}
							value={paneHeight}
							onChange={(e) => {
								setActivePresetId(null);
								setPaneHeight(Number(e.target.value));
							}}
							className="w-20 accent-sky-400"
						/>
						<span className="w-10 text-right">{paneHeight}</span>
					</label>

					<span
						className="rounded border border-white/15 bg-black/40 px-2 py-0.5 text-[11px] text-emerald-300"
						data-testid="auv3-harness-hud"
					>
						vH:{virtualHeight ? Math.round(virtualHeight) : "—"}px ·{" "}
						{hudState.tier} · scroll:{hudState.scroll}
					</span>

					<button
						type="button"
						onClick={onExit}
						className="rounded border border-white/20 bg-white/5 px-2 py-1 text-[11px] text-white/80 hover:bg-white/15"
					>
						Exit Sim
					</button>
				</div>
			</div>

			{/* Simulated Logic Pro workspace area */}
			<div className="flex min-h-0 flex-1 flex-col items-center justify-end overflow-auto p-4">
				<div className="mb-2 text-[11px] tracking-wider text-white/40 uppercase">
					Drag top handle to resize height (like Logic Pro drawer) · Drag right
					handle to resize width
				</div>

				<div className="flex flex-col items-start">
					{/* Top drawer resize bar (mimics Logic Pro plugin pane header/divider) */}
					<div
						role="slider"
						tabIndex={0}
						aria-label="Resize hosted pane height"
						aria-valuemin={MIN_PANE_HEIGHT}
						aria-valuemax={MAX_PANE_HEIGHT}
						aria-valuenow={paneHeight}
						onPointerDown={startDrag("height")}
						onPointerMove={moveDrag}
						onPointerUp={endDrag}
						onPointerCancel={endDrag}
						onKeyDown={(e) => {
							if (e.key === "ArrowUp") {
								setActivePresetId(null);
								setPaneHeight((h) =>
									clamp(h + 20, MIN_PANE_HEIGHT, MAX_PANE_HEIGHT),
								);
							} else if (e.key === "ArrowDown") {
								setActivePresetId(null);
								setPaneHeight((h) =>
									clamp(h - 20, MIN_PANE_HEIGHT, MAX_PANE_HEIGHT),
								);
							}
						}}
						className="flex h-7 cursor-ns-resize items-center justify-between rounded-t-lg border border-b-0 border-white/20 bg-[#20232a] px-3 select-none"
						style={{ width: paneWidth }}
					>
						<span className="text-[11px] text-white/70">
							Cosmo PD-101 AUv3 ({mode})
						</span>
						<div className="h-1.5 w-14 rounded-full bg-white/35" />
						<span className="text-[11px] text-white/50">
							{paneWidth} × {paneHeight}
						</span>
					</div>

					{/* Plugin pane + right edge drag handle */}
					<div className="flex items-stretch">
						<div
							className="relative overflow-hidden border border-white/25 bg-black shadow-2xl"
							style={{ width: paneWidth, height: paneHeight }}
							data-testid="auv3-hosted-frame"
						>
							<iframe
								ref={iframeRef}
								src={initialIframeSrcRef.current}
								title="Hosted iPad AUv3 Preview"
								onLoad={() => {
									syncIframeHost();
									setIframeLoadedTick((tick) => tick + 1);
								}}
								className="block border-0 bg-black"
								style={{ width: paneWidth, height: paneHeight }}
								data-testid="auv3-hosted-iframe"
							/>
						</div>
						<div
							role="slider"
							tabIndex={0}
							aria-label="Resize hosted pane width"
							aria-valuemin={MIN_PANE_WIDTH}
							aria-valuemax={MAX_PANE_WIDTH}
							aria-valuenow={paneWidth}
							onPointerDown={startDrag("width")}
							onPointerMove={moveDrag}
							onPointerUp={endDrag}
							onPointerCancel={endDrag}
							onKeyDown={(e) => {
								if (e.key === "ArrowRight") {
									setActivePresetId(null);
									setPaneWidth((w) =>
										clamp(w + 20, MIN_PANE_WIDTH, MAX_PANE_WIDTH),
									);
								} else if (e.key === "ArrowLeft") {
									setActivePresetId(null);
									setPaneWidth((w) =>
										clamp(w - 20, MIN_PANE_WIDTH, MAX_PANE_WIDTH),
									);
								}
							}}
							className="flex w-3 cursor-ew-resize items-center justify-center rounded-r border border-l-0 border-white/20 bg-[#20232a] select-none hover:bg-sky-500/25"
						>
							<div className="h-12 w-1 rounded-full bg-white/35" />
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
