/**
 * Remembers a sibling-row navigation across a route replace, so the replaced
 * screen can announce "Showing {label}" once it reaches the ready state.
 */
const MAX_AGE_MS = 10000;

let pendingKey: string | null = null;
let pendingAt = 0;

export function markSiblingNavigation(key: string): void {
  pendingKey = key;
  pendingAt = Date.now();
}

export function shouldAnnounceSibling(key: string): boolean {
  const matches = pendingKey === key && Date.now() - pendingAt <= MAX_AGE_MS;
  pendingKey = null;
  return matches;
}

export function clearPendingSibling(): void {
  pendingKey = null;
}
