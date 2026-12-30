import { act, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Auv3StandaloneSettingsSection from "./Auv3StandaloneSettingsSection";
import type { StandaloneAppSettings } from "./lib/auv3Bridge";

describe("Auv3StandaloneSettingsSection", () => {
	afterEach(() => {
		delete window.__czGetStandaloneAppSettings;
		delete window.__czSetStandaloneAppSettings;
	});

	it("renders all buffer options, updates requested size, and reflects live active audio status", async () => {
		window.__czGetStandaloneAppSettings = vi.fn(async () => ({
			midiChannel: 0,
			keepRunningInBackground: false,
			bufferSize: 128,
			activeBufferSize: 128,
			activeSampleRate: 48000,
		}));
		const setStandaloneAppSettings = vi.fn(
			async (next: StandaloneAppSettings) => ({
				...next,
				activeBufferSize: next.bufferSize,
				activeSampleRate: 48000,
			}),
		);
		window.__czSetStandaloneAppSettings = setStandaloneAppSettings;

		const { getByRole, getByText } = render(<Auv3StandaloneSettingsSection />);

		await waitFor(() => {
			expect(getByText("Active: 128 smp @ 48 kHz")).toBeInstanceOf(HTMLElement);
		});

		for (const size of ["64", "128", "256", "512", "1024"]) {
			expect(getByRole("button", { name: size })).toBeInstanceOf(HTMLElement);
		}

		fireEvent.click(getByRole("button", { name: "64" }));
		await waitFor(() => {
			expect(setStandaloneAppSettings).toHaveBeenCalledWith({
				midiChannel: 0,
				keepRunningInBackground: false,
				bufferSize: 64,
			});
			expect(getByText("Active: 64 smp @ 48 kHz")).toBeInstanceOf(HTMLElement);
		});

		// Hardware route change overrides active buffer size to 512 @ 44.1 kHz
		act(() => {
			window.dispatchEvent(
				new CustomEvent("cz-standalone-app-settings", {
					detail: {
						midiChannel: 0,
						keepRunningInBackground: false,
						bufferSize: 64,
						activeBufferSize: 512,
						activeSampleRate: 44100,
					},
				}),
			);
		});

		expect(
			getByText("Active: 512 smp @ 44.1 kHz (hardware override)"),
		).toBeInstanceOf(HTMLElement);
	});
});
