import { afterEach, describe, expect, it, vi } from "vitest";
import { prefersReducedMotion } from "../../src/lib/motion/motion-preferences";

describe("reduced motion preference", () => {
  afterEach(() => { vi.restoreAllMocks(); });

  it("reads the media preference", () => {
    vi.stubGlobal("matchMedia", (query: string) => ({ matches: query.includes("reduce") }));
    expect(prefersReducedMotion()).toBe(true);
  });
});
