import type { DiveSession } from "@/domain/entities";
import { getWidgetDiveSyncSignature } from "./snapshotSyncPolicy";

const session: DiveSession = {
  id: "dive_1",
  startedAt: 1_000,
  endedAt: null,
  targetSeconds: 1_500,
  elapsedSeconds: 10,
  status: "diving",
  zone: "surface",
  depthMeters: 0,
  oxygenPct: 1,
  discoveries: [],
  seed: 7
};

describe("getWidgetDiveSyncSignature", () => {
  test("does not change for per-second ticks within the same minute", () => {
    expect(
      getWidgetDiveSyncSignature({ ...session, elapsedSeconds: 10 }, 0)
    ).toBe(getWidgetDiveSyncSignature({ ...session, elapsedSeconds: 59 }, 0));
  });

  test("changes when the widget-visible minute or session state changes", () => {
    const baseline = getWidgetDiveSyncSignature(session, 0);

    expect(
      getWidgetDiveSyncSignature({ ...session, elapsedSeconds: 60 }, 0)
    ).not.toBe(baseline);
    expect(
      getWidgetDiveSyncSignature({ ...session, zone: "twilight" }, 0)
    ).not.toBe(baseline);
    expect(
      getWidgetDiveSyncSignature({ ...session, status: "paused" }, 0)
    ).not.toBe(baseline);
    expect(getWidgetDiveSyncSignature(session, 5_000)).not.toBe(baseline);
  });

  test("collapses terminal and missing sessions to the idle signature", () => {
    expect(getWidgetDiveSyncSignature(null, 0)).toBe("idle");
    expect(
      getWidgetDiveSyncSignature({ ...session, status: "surfaced" }, 0)
    ).toBe("idle");
  });
});
