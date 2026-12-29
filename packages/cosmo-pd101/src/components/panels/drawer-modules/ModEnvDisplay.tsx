import type { Ref } from "react";
import { useTranslation } from "react-i18next";
import {
	adsrPreviewPath,
	type buildAdsrGeometry,
	type estimateEnvelopeMarkerForPhase,
	type ModEnvPreviewMode,
} from "./modEnvelopePreview";

type ModEnvVoiceMarker = ReturnType<typeof estimateEnvelopeMarkerForPhase> & {
	id: number | string;
	releasing: boolean;
};

interface ModEnvDisplayProps {
	previewSvgRef: Ref<SVGSVGElement>;
	envGeometry: ReturnType<typeof buildAdsrGeometry>;
	envMarkers: ModEnvVoiceMarker[];
	attack: number;
	decay: number;
	sustain: number;
	release: number;
	mode: ModEnvPreviewMode;
	onDragHandle: (
		handle: "attack" | "decaySustain" | "release",
		pointerId?: number,
	) => void;
}

export default function ModEnvDisplay({
	previewSvgRef,
	envGeometry,
	envMarkers,
	attack,
	decay,
	sustain,
	release,
	mode,
	onDragHandle,
}: ModEnvDisplayProps) {
	const { t } = useTranslation("synth");
	return (
		<div className="border-cz-border/55 bg-cz-inset w-full min-w-0 rounded-md border bg-[linear-gradient(#ffffff0a_1px,transparent_1px),linear-gradient(90deg,#ffffff0a_1px,transparent_1px)] bg-size-[10%_25%] px-2 py-1.5">
			<svg
				ref={previewSvgRef}
				className="h-[clamp(3rem,calc(28cqh_-_94px),9rem)] w-full overflow-visible"
			>
				<title>{t("modEnv.displayTitle")}</title>
				{/* Scale the curve only. Markers use viewport percentages and fixed radii. */}
				<svg aria-hidden="true" viewBox="0 0 220 64" preserveAspectRatio="none">
					<defs>
						<linearGradient id="mod-env-preview" x1="0" y1="0" x2="1" y2="0">
							<stop offset="0%" stopColor="#c24587" stopOpacity="0.55" />
							<stop offset="100%" stopColor="#c24587" stopOpacity="0.9" />
						</linearGradient>
					</defs>
					<line
						vectorEffect="non-scaling-stroke"
						x1="0"
						y1="56"
						x2="220"
						y2="56"
						stroke="rgba(255,255,255,0.1)"
						strokeWidth="1"
					/>
					<path
						vectorEffect="non-scaling-stroke"
						d={adsrPreviewPath(attack, decay, sustain, release, mode)}
						fill="none"
						stroke="url(#mod-env-preview)"
						strokeWidth="2"
						strokeLinecap="round"
					/>
				</svg>
				<g>
					<circle
						cx={`${(envGeometry.x1 / 220) * 100}%`}
						cy={`${(envGeometry.top / 64) * 100}%`}
						r={8}
						fill="transparent"
						onPointerDown={(e) => {
							e.preventDefault();
							onDragHandle("attack", e.pointerId);
						}}
						style={{ cursor: "ew-resize" }}
					/>
					<circle
						cx={`${(envGeometry.x1 / 220) * 100}%`}
						cy={`${(envGeometry.top / 64) * 100}%`}
						r={3.5}
						fill="#2a2a2a"
						stroke="#c24587"
						strokeWidth="1.4"
						pointerEvents="none"
					/>
					<circle
						cx={`${(envGeometry.x2 / 220) * 100}%`}
						cy={`${(envGeometry.ySustain / 64) * 100}%`}
						r={8}
						fill="transparent"
						onPointerDown={(e) => {
							e.preventDefault();
							onDragHandle("decaySustain", e.pointerId);
						}}
						style={{ cursor: "move" }}
					/>
					<circle
						cx={`${(envGeometry.x2 / 220) * 100}%`}
						cy={`${(envGeometry.ySustain / 64) * 100}%`}
						r={3.5}
						fill="#2a2a2a"
						stroke="#c24587"
						strokeWidth="1.4"
						pointerEvents="none"
					/>
					<circle
						cx={`${(envGeometry.x4 / 220) * 100}%`}
						cy={`${(envGeometry.bottom / 64) * 100}%`}
						r={8}
						fill="transparent"
						onPointerDown={(e) => {
							e.preventDefault();
							onDragHandle("release", e.pointerId);
						}}
						style={{ cursor: "ew-resize" }}
					/>
					<circle
						cx={`${(envGeometry.x4 / 220) * 100}%`}
						cy={`${(envGeometry.bottom / 64) * 100}%`}
						r={3.5}
						fill="#2a2a2a"
						stroke="#c24587"
						strokeWidth="1.4"
						pointerEvents="none"
					/>
				</g>
				{envMarkers.map((marker) => (
					<circle
						key={marker.id}
						data-testid="mod-env-voice-marker"
						cx={`${(marker.x / 220) * 100}%`}
						cy={`${(marker.y / 64) * 100}%`}
						r={3}
						fill={marker.releasing ? "#f59e0b" : "#c24587"}
						stroke="rgba(10,10,10,0.85)"
						strokeWidth="1"
					/>
				))}
			</svg>
		</div>
	);
}
