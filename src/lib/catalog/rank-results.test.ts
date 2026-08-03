import { describe, expect, it } from "vitest";
import { rankResults } from "./rank-results";
import type { PackageRecord } from "./types";

const packages: PackageRecord[] = [
  { id: "Mozilla.Firefox", name: "Firefox", publisher: "Mozilla", tags: ["browser"], categories: [], architectures: [], installerTypes: [] },
  { id: "Google.Chrome", name: "Google Chrome", publisher: "Google", tags: ["browser"], categories: [], architectures: [], installerTypes: [] },
];

describe("catalog ranking", () => {
  it("normalizes identifier punctuation and ranks exact names first", () => {
    expect(rankResults(packages, "mozilla.firefox")[0].id).toBe("Mozilla.Firefox");
    expect(rankResults(packages, "browser")).toHaveLength(2);
  });

  it("does not crash on non-string catalog values", () => {
    const malformed = [{ ...packages[0], publisher: 123 as unknown as string, tags: [null as unknown as string] }];
    expect(rankResults(malformed, "123")).toHaveLength(1);
  });
});
