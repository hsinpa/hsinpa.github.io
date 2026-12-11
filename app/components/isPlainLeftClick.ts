import type { MouseEvent } from "react";

// Other clicks keep the link's own behavior, e.g. "open in new tab".
export function isPlainLeftClick(event: MouseEvent) {
  const hasModifier = event.metaKey || event.ctrlKey || event.shiftKey;

  return event.button === 0 && !hasModifier;
}
