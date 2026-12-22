import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ActivityOverview } from "@/app/components/activity-overview";
import type { ContributionDay } from "@/lib/github";

const timing = { timezone: "UTC", totalCommits: 0, maxCellCount: 0, cells: [] };

function render(days: ContributionDay[]) {
  return renderToStaticMarkup(
    <ActivityOverview days={days} commitTimingHeatmap={timing} compact />,
  );
}

describe("ActivityOverview contribution edge cases", () => {
  it("renders the empty fallback and finite metrics", () => {
    const html = render([]);
    expect(html).toMatch(/Best day:.*N\/A.*0/);
    expect(html).toContain("0/30");
    expect(html).toContain("0.0");
    expect(html).toContain("0%");
    expect(html).not.toMatch(/NaN|Infinity/);
  });

  it.each([
    ["single active", [{ date: "2026-09-24", count: 3, level: 1 }], "1/30"],
    ["single zero", [{ date: "2026-09-24", count: 0, level: 0 }], "0/30"],
    [
      "all zero",
      [
        { date: "2026-09-23", count: 0, level: 0 },
        { date: "2026-09-24", count: 0, level: 0 },
      ],
      "0/30",
    ],
  ] as [string, ContributionDay[], string][])(
    "renders %s days",
    (_name, days, active) => {
      const html = render(days);
      expect(html).toContain(active);
      expect(html).toContain("Best day:");
      expect(html).not.toContain("N/A");
      expect(html).not.toMatch(/NaN|Infinity/);
    },
  );
});
