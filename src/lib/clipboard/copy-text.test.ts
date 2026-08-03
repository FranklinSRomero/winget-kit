import { beforeEach, describe, expect, it, vi } from "vitest";
import { copyText } from "./copy-text";

describe("copyText", () => {
  beforeEach(() => {
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: undefined });
    document.execCommand = vi.fn(() => true);
  });

  it("uses the Clipboard API when available", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    expect(await copyText("winget install")).toBe(true);
    expect(writeText).toHaveBeenCalledWith("winget install");
  });

  it("falls back to a temporary textarea", async () => {
    expect(await copyText("fallback command")).toBe(true);
    expect(document.querySelector("textarea")).toBeNull();
  });

  it("returns false when copying fails", async () => {
    document.execCommand = vi.fn(() => false);
    expect(await copyText("rejected command")).toBe(false);
  });
});
