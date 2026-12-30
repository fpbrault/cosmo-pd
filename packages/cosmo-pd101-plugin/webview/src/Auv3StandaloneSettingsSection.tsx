import { useEffect, useState } from "react";
import type { StandaloneAppSettings } from "./lib/auv3Bridge";

const DEFAULT_SETTINGS: StandaloneAppSettings = {
	midiChannel: 0,
	keepRunningInBackground: false,
	bufferSize: 128,
};

const BUFFER_SIZES = [64, 128, 256, 512, 1024] as const;

function channelLabel(channel: number) {
	return channel === 0 ? "Omni" : `${channel}`;
}

function clampSettings(
	settings: Partial<StandaloneAppSettings>,
): StandaloneAppSettings {
	const next: StandaloneAppSettings = {
		midiChannel:
			typeof settings.midiChannel === "number"
				? Math.max(0, Math.min(16, Math.round(settings.midiChannel)))
				: DEFAULT_SETTINGS.midiChannel,
		keepRunningInBackground:
			typeof settings.keepRunningInBackground === "boolean"
				? settings.keepRunningInBackground
				: DEFAULT_SETTINGS.keepRunningInBackground,
		bufferSize: BUFFER_SIZES.includes(
			settings.bufferSize as (typeof BUFFER_SIZES)[number],
		)
			? (settings.bufferSize as StandaloneAppSettings["bufferSize"])
			: DEFAULT_SETTINGS.bufferSize,
	};
	if (
		typeof settings.activeBufferSize === "number" &&
		Number.isFinite(settings.activeBufferSize) &&
		settings.activeBufferSize > 0
	) {
		next.activeBufferSize = Math.round(settings.activeBufferSize);
	}
	if (
		typeof settings.activeSampleRate === "number" &&
		Number.isFinite(settings.activeSampleRate) &&
		settings.activeSampleRate > 0
	) {
		next.activeSampleRate = Math.round(settings.activeSampleRate);
	}
	return next;
}

function formatSampleRate(hz: number): string {
	return `${(hz / 1000).toFixed(1).replace(/\.0$/, "")} kHz`;
}

export default function Auv3StandaloneSettingsSection() {
	const [settings, setSettings] =
		useState<StandaloneAppSettings>(DEFAULT_SETTINGS);

	useEffect(() => {
		let cancelled = false;
		window
			.__czGetStandaloneAppSettings?.()
			.then((next) => {
				if (!cancelled) {
					setSettings(clampSettings(next));
				}
			})
			.catch(() => {});

		const handleRemoteUpdate = (event: Event) => {
			const detail = (event as CustomEvent<Partial<StandaloneAppSettings>>)
				.detail;
			if (!cancelled && detail && typeof detail === "object") {
				setSettings((current) => clampSettings({ ...current, ...detail }));
			}
		};
		window.addEventListener("cz-standalone-app-settings", handleRemoteUpdate);
		return () => {
			cancelled = true;
			window.removeEventListener(
				"cz-standalone-app-settings",
				handleRemoteUpdate,
			);
		};
	}, []);

	const updateSettings = (patch: Partial<StandaloneAppSettings>) => {
		const next = clampSettings({ ...settings, ...patch });
		setSettings(next);
		void window
			.__czSetStandaloneAppSettings?.({
				midiChannel: next.midiChannel,
				keepRunningInBackground: next.keepRunningInBackground,
				bufferSize: next.bufferSize,
			})
			.then((applied) => setSettings(clampSettings(applied)))
			.catch(() => {});
	};

	const hasActiveStatus =
		settings.activeBufferSize !== undefined ||
		settings.activeSampleRate !== undefined;
	const bufferOverridden =
		settings.activeBufferSize !== undefined &&
		Math.abs(settings.activeBufferSize - settings.bufferSize) > 2;

	return (
		<div className="border-cz-border/70 space-y-3 border-t pt-3">
			<p className="text-2xs text-cz-cream-dim font-mono tracking-[0.18em] uppercase">
				AUv3 App
			</p>
			<div className="space-y-1.5">
				<p className="text-3xs text-cz-cream-dim font-mono tracking-[0.18em] uppercase">
					MIDI Channel
				</p>
				<select
					className="select select-xs border-cz-border bg-cz-inset text-cz-cream w-full font-mono text-[0.6rem]"
					value={String(settings.midiChannel)}
					onChange={(event) =>
						updateSettings({
							midiChannel: Number.parseInt(event.currentTarget.value, 10),
						})
					}
				>
					{[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16].map(
						(channel) => (
							<option key={`midi-channel-${channel}`} value={channel}>
								{channelLabel(channel)}
							</option>
						),
					)}
				</select>
			</div>
			<div className="flex items-center justify-between gap-3">
				<span className="text-3xs text-cz-cream-dim font-mono tracking-[0.18em] uppercase">
					Run In Background
				</span>
				<input
					type="checkbox"
					className="toggle toggle-sm"
					checked={settings.keepRunningInBackground}
					onChange={(event) =>
						updateSettings({
							keepRunningInBackground: event.currentTarget.checked,
						})
					}
				/>
			</div>
			<div className="space-y-1.5">
				<p className="text-3xs text-cz-cream-dim font-mono tracking-[0.18em] uppercase">
					Buffer Size
				</p>
				<div className="flex gap-1">
					{BUFFER_SIZES.map((bufferSize) => (
						<button
							key={`buffer-${bufferSize}`}
							type="button"
							onClick={() => updateSettings({ bufferSize })}
							className={`btn btn-xs flex-1 border px-1 text-[0.6rem] ${
								settings.bufferSize === bufferSize
									? "border-cz-gold bg-cz-gold/10 text-cz-gold"
									: "border-cz-border bg-cz-inset text-cz-cream/70 hover:text-cz-cream"
							}`}
						>
							{bufferSize}
						</button>
					))}
				</div>
				{hasActiveStatus && (
					<p className="text-4xs text-cz-cream-dim/70 font-mono">
						Active:{" "}
						{settings.activeBufferSize !== undefined
							? `${settings.activeBufferSize} smp`
							: "—"}
						{settings.activeSampleRate !== undefined
							? ` @ ${formatSampleRate(settings.activeSampleRate)}`
							: ""}
						{bufferOverridden ? " (hardware override)" : ""}
					</p>
				)}
			</div>
		</div>
	);
}
