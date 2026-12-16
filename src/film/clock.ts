// Ambient (non-scroll) motion clock: breathing, sway, dove wingbeats, drifting sparkles.
// Everything ambient reads now() so the flicker test can drive it frame by frame (window.__clock = seconds).
declare global {
  interface Window {
    __clock?: number;
  }
}
export const now = () => (window.__clock ?? performance.now() / 1000);
