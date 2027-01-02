import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SynthBrandInfoModal } from "./SynthBrandInfoModal";

vi.mock("@/assets/logo.png", () => ({ default: "logo.png" }));

describe("SynthBrandInfoModal", () => {
	afterEach(() => {
		delete (window as Window & { __czHostPlatform?: string }).__czHostPlatform;
	});

	it("renders when open and closes on escape", () => {
		const onClose = vi.fn();
		render(<SynthBrandInfoModal open onClose={onClose} appVersion="0.2.0" />);
		expect(
			screen.getByRole("dialog", { name: "Synthesizer lab information" }),
		).toBeInTheDocument();
		expect(screen.getByText("Version: 0.2.0")).toBeInTheDocument();
		fireEvent.keyDown(window, { key: "Escape" });
		expect(onClose).toHaveBeenCalled();
	});

	it("shows desktop commercial license and third-party notices on demand", () => {
		render(<SynthBrandInfoModal open onClose={vi.fn()} appVersion="0.15.2" />);
		fireEvent.click(
			screen.getByRole("button", { name: "License & Third-Party Notices" }),
		);
		expect(
			screen.getByRole("tab", { name: "Commercial License" }),
		).toBeInTheDocument();
		expect(
			screen.getByText(/Commercial End-User License Agreement/i),
		).toBeInTheDocument();

		fireEvent.click(screen.getByRole("tab", { name: "Third-Party Notices" }));
		expect(
			screen.getByText(/Third-Party Licenses for Cosmo PD-101/i),
		).toBeInTheDocument();
		expect(
			screen.getByText(/LicenseRef-TruceLicense-1.0/i),
		).toBeInTheDocument();
		const noticePre = screen.getByText(
			/Third-Party Licenses for Cosmo PD-101/i,
		);
		expect(noticePre).toHaveClass("select-text");
		expect(noticePre).toHaveAttribute("data-allow-selection", "true");
	});

	it("shows Apple Standard EULA notice on iOS host", () => {
		(window as Window & { __czHostPlatform?: string }).__czHostPlatform = "ios";
		render(<SynthBrandInfoModal open onClose={vi.fn()} appVersion="0.15.2" />);
		fireEvent.click(
			screen.getByRole("button", { name: "License & Third-Party Notices" }),
		);
		expect(
			screen.getByRole("tab", { name: "App Store Terms" }),
		).toBeInTheDocument();
		expect(
			screen.getByText(/Apple's Standard End User License Agreement/i),
		).toBeInTheDocument();
	});
});
