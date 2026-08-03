import { describe, expect, it } from "vitest";
import { loadSelectedPackages, saveSelectedPackages } from "./package-storage";

describe("package storage", () => {
  it("handles empty, corrupt, valid and duplicate data", () => {
    const storage = new Map<string, string>();
    const adapter = {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
      removeItem: () => undefined,
      clear: () => storage.clear(),
      key: () => null,
      length: 0,
    } as unknown as Storage;
    expect(loadSelectedPackages(adapter)).toEqual([]);
    storage.set("winget-kit:selected-packages", "broken");
    expect(loadSelectedPackages(adapter)).toEqual([]);
    saveSelectedPackages(["Git.Git", "Git.Git"], adapter);
    expect(loadSelectedPackages(adapter)).toEqual(["Git.Git"]);
  });
});
