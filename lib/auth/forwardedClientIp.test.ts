import { describe, expect, it } from "vitest";
import { forwardedClientIp } from "./forwardedClientIp";

describe("forwardedClientIp", () => {
  it("returns the first address from x-forwarded-for", () => {
    const headers = new Headers({
      "x-forwarded-for": " 203.0.113.10, 192.168.65.1 ",
    });

    expect(forwardedClientIp(headers)).toBe("203.0.113.10");
  });

  it("returns null when x-forwarded-for is missing", () => {
    expect(forwardedClientIp(new Headers())).toBeNull();
  });
});
