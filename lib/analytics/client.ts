export function track(
  event_type: string,
  metadata: Record<string, unknown> = {},
) {
  if (typeof window !== "undefined")
    window.dispatchEvent(
      new CustomEvent("aa:track", { detail: { event_type, metadata } }),
    );
}
