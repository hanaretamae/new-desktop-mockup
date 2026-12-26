// The first workspace with Notes and Porthole open beside each other, the latter in use. The system itself starts
// without open windows.
import { createInitialState } from "../src/state.js";

export function twoWindows() {
  const state = createInitialState();
  const open = (id, z) => ({ ...state.windows[id], open: true, workspaceId: "ws-1", z });
  return { ...state, focusedWindowId: "win-browser", windows: { ...state.windows, "win-notes": open("win-notes", 1), "win-browser": open("win-browser", 2) } };
}
