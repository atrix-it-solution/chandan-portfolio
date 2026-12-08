/**
 * Which door the page should zoom back out of, if any.
 *
 * - "Back to the doors" button: CategoryView sets sessionStorage "door-exit".
 * - Browser back button: Doors stamps `doorOpened` into the home page's history entry when a
 *   door is clicked, so going back to that entry brings the slug with it.
 */
export function pendingDoorReturn(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const flag = sessionStorage.getItem("door-exit");
    if (flag) return flag;
  } catch {}
  const st = window.history.state as { doorOpened?: string } | null;
  return st?.doorOpened ?? null;
}

export function markDoorOpened(slug: string) {
  try {
    window.history.replaceState({ ...window.history.state, doorOpened: slug }, "");
  } catch {}
}

export function clearDoorReturn() {
  try {
    sessionStorage.removeItem("door-exit");
  } catch {}
  const st = window.history.state as { doorOpened?: string } | null;
  if (st?.doorOpened) {
    const rest = { ...st };
    delete rest.doorOpened;
    try {
      window.history.replaceState(rest, "");
    } catch {}
  }
}
