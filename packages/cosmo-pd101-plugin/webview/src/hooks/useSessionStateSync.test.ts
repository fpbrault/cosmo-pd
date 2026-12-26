import { type EditorState, useSynthUiStore } from "@cosmo/cosmo-pd101";
import { act, renderHook } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { useSessionStateSync } from "./useSessionStateSync";

it("does not overwrite the saved editor while a new view is hydrating", async () => {
	const original = useSynthUiStore.getState();
	let resolve!: (state: EditorState) => void;
	const pending = new Promise<EditorState>((done) => {
		resolve = done;
	});
	window.__czGetEditorState = () => pending;
	const write = vi.fn();
	window.__czSetEditorState = write;
	const hook = renderHook(() => useSessionStateSync());
	try {
		useSynthUiStore.setState({ keyboardVisible: false });
		expect(write).not.toHaveBeenCalled();
		await act(async () => {
			resolve({ keyboardVisible: true } as EditorState);
			await pending;
		});
		expect(useSynthUiStore.getState().keyboardVisible).toBe(true);
		expect(write).not.toHaveBeenCalled();
		useSynthUiStore.setState({ keyboardVisible: false });
		expect(write).toHaveBeenCalledWith(
			expect.objectContaining({ keyboardVisible: false }),
		);
	} finally {
		hook.unmount();
		delete window.__czGetEditorState;
		delete window.__czSetEditorState;
		useSynthUiStore.setState(original);
	}
});
