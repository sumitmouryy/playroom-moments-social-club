import { describe, expect, it } from "vitest";

import { isDemoOtpValid, isRoomPinValid } from "@/lib/broup-rules";

describe("BroUp demo access rules", () => {
  it("requires four digits for a password-protected room", () => {
    expect(isRoomPinValid(true, "123")).toBe(false);
    expect(isRoomPinValid(true, "1234")).toBe(true);
    expect(isRoomPinValid(true, "12a4")).toBe(false);
    expect(isRoomPinValid(false, "")).toBe(true);
  });

  it("accepts only the supplied demo verification code 1234", () => {
    expect(isDemoOtpValid("1234")).toBe(true);
    expect(isDemoOtpValid("4321")).toBe(false);
  });
});