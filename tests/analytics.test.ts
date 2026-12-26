import { describe, expect, it } from "vitest";
import { gaMeasurementId, shouldLoadGa } from "@/lib/analytics";

describe("Google Analytics", () => {
  it("is a no-op when the measurement id is unset or empty", () => {
    expect(shouldLoadGa(undefined)).toBe(false);
    expect(shouldLoadGa("")).toBe(false);
    expect(shouldLoadGa("   ")).toBe(false);
    expect(gaMeasurementId("")).toBe("");
  });

  it("loads when a measurement id is set", () => {
    expect(shouldLoadGa("G-TEST123")).toBe(true);
    expect(gaMeasurementId(" G-TEST123 ")).toBe("G-TEST123");
  });

  it("accepts a valid G-XXZ44NSZW6 id and rejects malformed strings", () => {
    expect(shouldLoadGa("G-XXZ44NSZW6")).toBe(true);
    expect(gaMeasurementId("G-XXZ44NSZW6")).toBe("G-XXZ44NSZW6");
    expect(shouldLoadGa("G-xxz44nszw6")).toBe(false);
    expect(shouldLoadGa("UA-123456-1")).toBe(false);
    expect(shouldLoadGa("G-")).toBe(false);
    expect(shouldLoadGa("XXZ44NSZW6")).toBe(false);
    expect(shouldLoadGa("G-XXZ44NSZW6 extra")).toBe(false);
    expect(gaMeasurementId("not-a-ga-id")).toBe("");
  });
});
