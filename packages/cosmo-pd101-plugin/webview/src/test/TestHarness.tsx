/**
 * TestHarness — Wraps the plugin UI for mock-host E2E testing.
 *
 * Rendered instead of App when VITE_TEST_HARNESS=1.
 * Shows a collapsible Debug Panel with:
 *   - Virtual DSP param snapshot
 *   - Outbound message history (last 20)
 *   - Manual param push controls for inbound simulation
 *
 * Visibility: always shown when VITE_TEST_HARNESS=1.
 * Also toggleable in local dev via VITE_DEBUG_PANEL=1 (opens by default).
 *
 * TODO: Remove when harness is promoted to a permanent CI fixture.
 */
import { useSynthStore } from "@cosmo/cosmo-pd101";
import { useCallback, useEffect, useRef, useState } from "react";
import App from "../App";
import Auv3HostedHarness, {
	publishSimulatedHostToWindow,
} from "./Auv3HostedHarness";
import type { MockBridgeMessage } from "./mockPluginBridge";

declare global {
	interface Window {
		__testSetAlgo?: (line: 1 | 2, algo: string) => void;
		__testGetParam?: (key: string) => unknown;
		__testSetParam?: (key: string, value: unknown) => void;
	}
}

// Toggle-open default: respect VITE_DEBUG_PANEL env or fall back to test mode.
const DEBUG_PANEL_DEFAULT_OPEN = import.meta.env.VITE_DEBUG_PANEL === "1";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function MessageRow({ msg }: { msg: MockBridgeMessage }) {
	const color =
		msg.type === "param:set"
			? "text-green-400"
			: msg.type === "param:begin"
				? "text-sky-400"
				: msg.type === "param:end"
					? "text-yellow-400"
					: msg.type === "invoke"
						? "text-purple-400"
						: "text-base-content/60";

	const fullText = JSON.stringify(msg, null, 2);

	return (
		<div
			className={`border-base-content/5 flex gap-1 border-b px-1 py-0.5 ${color} hover:bg-base-content/5`}
		>
			<span className="w-20 shrink-0 font-bold">{msg.type}</span>
			<span className="text-base-content/70 flex-1 wrap-break-word">
				{fullText}
			</span>
		</div>
	);
}

// ---------------------------------------------------------------------------
// TestHarness
// ---------------------------------------------------------------------------

export default function TestHarness() {
	const searchParams = new URLSearchParams(window.location.search);
	const isAuv3HostedFrame = searchParams.has("auv3HostedFrame");
	const seededFrameRef = useRef(false);
	if (isAuv3HostedFrame && !seededFrameRef.current) {
		seededFrameRef.current = true;
		publishSimulatedHostToWindow(window, {
			width: Number(searchParams.get("w")) || window.innerWidth || 782,
			height: Number(searchParams.get("h")) || window.innerHeight || 272,
			deviceLandscapeAspectRatio:
				Number(searchParams.get("ratio")) || 1194 / 834,
			deviceLandscapeHeight: Number(searchParams.get("screenH")) || 834,
			mode: searchParams.get("mode") === "standalone" ? "standalone" : "hosted",
			dispatchContext: false,
		});
	}

	const [auv3HostedSim, setAuv3HostedSim] = useState(() =>
		searchParams.has("auv3Hosted"),
	);
	const [panelOpen, setPanelOpen] = useState(DEBUG_PANEL_DEFAULT_OPEN);
	const [messages, setMessages] = useState<MockBridgeMessage[]>([]);
	const [virtualState, setVirtualState] = useState<Record<string, number>>({});

	// Expose direct store helpers for E2E tests.
	useEffect(() => {
		window.__testSetAlgo = (line: 1 | 2, algo: string) => {
			const s = useSynthStore.getState();
			if (line === 1)
				s.setWarpAAlgo(algo as Parameters<typeof s.setWarpAAlgo>[0]);
			else s.setWarpBAlgo(algo as Parameters<typeof s.setWarpBAlgo>[0]);
		};
		window.__testGetParam = (key: string) => {
			const s = useSynthStore.getState() as Record<string, unknown>;
			return s[key];
		};
		window.__testSetParam = (key: string, value: unknown) => {
			useSynthStore.setState({ [key]: value } as Partial<
				ReturnType<typeof useSynthStore.getState>
			>);
		};
		return () => {
			delete window.__testSetAlgo;
			delete window.__testGetParam;
			delete window.__testSetParam;
		};
	}, []);

	// Inbound simulation form state
	const [pushParamId, setPushParamId] = useState("0");
	const [pushValue, setPushValue] = useState("0.5");
	const messagesEndRef = useRef<HTMLDivElement>(null);

	// Subscribe to mock bridge events.
	useEffect(() => {
		const bridge = window.__MOCK_BRIDGE__;
		if (!bridge) return;

		const getFilteredMessages = () =>
			bridge
				.getMessages()
				.filter(
					(msg) => !(msg.type === "invoke" && msg.method === "getScopeData"),
				)
				.slice(-20);

		// Seed with any messages that arrived before mount.
		setMessages(getFilteredMessages());
		setVirtualState(bridge.getState());

		const unsub = bridge.onMessage((msg) => {
			if (!(msg.type === "invoke" && msg.method === "getScopeData")) {
				console.log("[mock-bridge]", msg);
			}
			setMessages(getFilteredMessages());
			setVirtualState(bridge.getState());
		});

		return unsub;
	}, []);

	// Scroll to latest message when messages array changes.
	// biome-ignore lint/correctness/useExhaustiveDependencies: intentional — triggers scroll on new messages
	useEffect(() => {
		messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
	}, [messages]);

	const handlePushParam = useCallback(() => {
		const numericId = Number.parseInt(pushParamId, 10);
		const id: string | number = Number.isNaN(numericId)
			? pushParamId
			: numericId;
		const val = Number.parseFloat(pushValue);
		if (!Number.isNaN(val)) {
			window.__MOCK_BRIDGE__?.pushParamUpdate(id, val);
		}
	}, [pushParamId, pushValue]);

	const handleClearMessages = useCallback(() => {
		window.__MOCK_BRIDGE__?.clearMessages();
		setMessages([]);
	}, []);

	if (isAuv3HostedFrame) {
		return <App />;
	}

	return (
		<div className="relative h-dvh" data-testid="test-harness">
			{auv3HostedSim ? (
				<Auv3HostedHarness onExit={() => setAuv3HostedSim(false)} />
			) : (
				/* The actual plugin UI — unchanged from production */
				<App />
			)}

			{/* Floating toggle buttons — always present in test mode */}
			<div className="fixed bottom-2 left-2 z-9999 flex items-center gap-1.5">
				<button
					type="button"
					className="border-base-content/30 bg-base-300/90 text-2xs text-base-content/80 hover:bg-base-300 rounded border px-2 py-1 font-mono shadow backdrop-blur"
					onClick={() => setPanelOpen((o) => !o)}
					data-testid="debug-panel-toggle"
				>
					{panelOpen ? "Hide Mock Debug" : "Mock Debug"}
				</button>
				{!auv3HostedSim && (
					<button
						type="button"
						className="bg-base-300/90 text-2xs hover:bg-base-300 rounded border border-amber-400/40 px-2 py-1 font-mono text-amber-300 shadow backdrop-blur"
						onClick={() => setAuv3HostedSim(true)}
						data-testid="auv3-sim-toggle"
					>
						iPad AUv3 Sim
					</button>
				)}
			</div>

			{/* Debug Panel */}
			{panelOpen && (
				<div
					className="border-base-content/30 bg-base-300/95 fixed bottom-8 left-2 z-9998 flex max-h-[60vh] w-96 flex-col overflow-hidden rounded border shadow-xl backdrop-blur"
					data-testid="debug-panel"
				>
					{/* Header */}
					<div className="border-base-content/20 flex items-center justify-between border-b px-3 py-1.5">
						<span className="text-2xs text-base-content/80 font-mono font-bold">
							MOCK HOST DEBUG
						</span>
						<span
							className="text-3xs text-base-content/50 font-mono"
							data-testid="debug-message-count"
						>
							{messages.length} msgs
						</span>
					</div>

					{/* Virtual DSP state */}
					<div className="border-base-content/10 border-b px-3 py-1.5">
						<div className="text-3xs text-base-content/50 mb-1 font-mono tracking-wider uppercase">
							Virtual DSP State
						</div>
						<div
							className="text-3xs grid grid-cols-2 gap-x-2 gap-y-0.5 font-mono"
							data-testid="debug-dsp-state"
						>
							{Object.entries(virtualState).map(([id, val]) => (
								<div
									key={id}
									className="text-base-content/70 flex justify-between"
								>
									<span>id:{id}</span>
									<span className="text-primary">{val.toFixed(3)}</span>
								</div>
							))}
						</div>
					</div>

					{/* Inbound push controls */}
					<div className="border-base-content/10 border-b px-3 py-1.5">
						<div className="text-3xs text-base-content/50 mb-1 font-mono tracking-wider uppercase">
							Push Inbound (Numeric or String ID → Value)
						</div>
						<div className="flex gap-1">
							<input
								type="text"
								value={pushParamId}
								onChange={(e) => setPushParamId(e.target.value)}
								className="border-base-content/20 bg-base-200 text-2xs text-base-content focus:border-primary w-16 rounded border px-1 font-mono outline-none"
								placeholder="ID"
								data-testid="debug-push-id"
							/>
							<input
								type="number"
								step="0.1"
								value={pushValue}
								onChange={(e) => setPushValue(e.target.value)}
								className="border-base-content/20 bg-base-200 text-2xs text-base-content focus:border-primary w-20 rounded border px-1 font-mono outline-none"
								placeholder="Value"
								data-testid="debug-push-value"
							/>
							<button
								type="button"
								onClick={handlePushParam}
								className="border-primary/60 text-2xs text-primary hover:bg-primary/10 rounded border px-2 font-mono"
								data-testid="debug-push-btn"
							>
								Push
							</button>
						</div>
					</div>

					{/* Message history */}
					<div className="flex min-h-0 flex-1 flex-col overflow-hidden px-3 py-1.5">
						<div className="mb-1 flex items-center justify-between">
							<span className="text-3xs text-base-content/50 font-mono tracking-wider uppercase">
								Message Log
							</span>
							<button
								type="button"
								onClick={handleClearMessages}
								className="text-3xs text-error/70 hover:text-error font-mono"
								data-testid="debug-clear-btn"
							>
								Clear
							</button>
						</div>
						<div
							className="text-3xs flex-1 overflow-y-auto font-mono"
							data-testid="debug-message-log"
						>
							{messages.length === 0 ? (
								<div className="text-base-content/30 py-2 text-center">
									No messages yet
								</div>
							) : (
								messages.map((msg, i) => (
									// biome-ignore lint/suspicious/noArrayIndexKey: display-only list
									<MessageRow key={i} msg={msg} />
								))
							)}
							<div ref={messagesEndRef} />
						</div>
					</div>
				</div>
			)}
		</div>
	);
}
