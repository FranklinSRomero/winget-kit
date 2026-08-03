import { describe, expect, it } from "vitest";
import { buildPackageCommand, buildSinglePackageCommand } from "./build-command";

describe("WinGet commands", () => {
  it("builds one command", () => expect(buildSinglePackageCommand("Git.Git")).toContain("--exact"));
  it("preserves order and removes duplicates", () => {
    expect(buildPackageCommand(["Git.Git", "Mozilla.Firefox", "Git.Git"])).toBe(
      "winget install --id Git.Git --exact --accept-package-agreements --accept-source-agreements; winget install --id Mozilla.Firefox --exact --accept-package-agreements --accept-source-agreements",
    );
  });
  it("returns an empty command for an empty list", () => expect(buildPackageCommand([])).toBe(""));
  it("rejects invalid ids", () => expect(() => buildSinglePackageCommand("Git Git")).toThrow());
});
