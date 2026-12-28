// Keep the existing database keys for booking history.
export const TIME_SLOTS = ["lunch", "evening"] as const;
export function packageLabel(slot: string, gu = false) {
  if (slot === "lunch")
    return gu
      ? "દિવસનું પેકેજ · સવારે ૧૧ થી બપોરે ૩"
      : "Day Package · 11:00 AM – 3:00 PM";
  if (slot === "evening")
    return gu
      ? "સાંજનું પેકેજ · સાંજે ૫ થી રાત્રે ૧૦"
      : "Evening Package · 5:00 PM – 10:00 PM";
  return slot;
}
export const packageHours = TIME_SLOTS.map((slot) => packageLabel(slot)).join(
  " | ",
);
