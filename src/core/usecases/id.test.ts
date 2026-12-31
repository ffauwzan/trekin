import {
  describe,
  expect,
  it,
} from "vitest";
import { createId } from "@/core/usecases/id";

describe("createId", () => {
  it("returns a string", () => {
    const id = createId("session");
    expect(typeof id).toBe("string");
    expect(id.length).toBeGreaterThan(0);
  });

  it("returns unique IDs on consecutive calls", () => {
    const id1 = createId("tryout");
    const id2 = createId("tryout");
    expect(id1).not.toBe(id2);
  });

  it("includes a UUID when crypto.randomUUID is available", () => {
    const id = createId("test");
    // UUIDs contain hyphens and are longer than timestamp-based IDs
    expect(id.split("-").length).toBeGreaterThan(2);
  });

  it("falls back to timestamp-based ID if crypto is unavailable", () => {
    const originalCrypto = globalThis.crypto;
    Object.defineProperty(globalThis, "crypto", {
      value: { randomUUID: undefined as unknown as () => string },
      configurable: true,
    });

    try {
      const id = createId("fallback");
      expect(id.startsWith("fallback-")).toBe(true);
      // Should contain a timestamp (Date.now) and a hex random portion
      expect(id.split("-").length).toBeGreaterThanOrEqual(3);
    } finally {
      Object.defineProperty(globalThis, "crypto", {
        value: originalCrypto,
        configurable: true,
      });
    }
  });
});
