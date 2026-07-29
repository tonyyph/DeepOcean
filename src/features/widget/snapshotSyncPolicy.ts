import type { DiveSession } from "@/domain/entities";

type WidgetDiveSession = Pick<
  DiveSession,
  "elapsedSeconds" | "id" | "startedAt" | "status" | "targetSeconds" | "zone"
>;

/**
 * Limits expensive widget snapshot rebuilds to values the native widgets
 * actually render. The app timer still updates every second; widgets only
 * need a new bridge payload when the active minute or session state changes.
 */
export function getWidgetDiveSyncSignature(
  session: WidgetDiveSession | null,
  pausedAccumulatedMs: number
): string {
  if (
    !session ||
    (session.status !== "diving" && session.status !== "paused")
  ) {
    return "idle";
  }

  return [
    session.id,
    session.status,
    session.startedAt,
    session.targetSeconds ?? "free",
    session.zone,
    Math.floor(session.elapsedSeconds / 60),
    pausedAccumulatedMs
  ].join("|");
}
