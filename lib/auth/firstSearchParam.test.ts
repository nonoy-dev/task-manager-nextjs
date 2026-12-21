import { describe, expect, it } from "vitest";
import { firstSearchParam } from "./firstSearchParam";

describe("firstSearchParam", () => {
  it("returns a single string value", () => {
    expect(firstSearchParam("1")).toBe("1");
  });

  it("returns the first value when the same key is repeated", () => {
    expect(firstSearchParam(["1", "0"])).toBe("1");
  });

  it("returns undefined when the value is missing or empty", () => {
    expect(firstSearchParam(undefined)).toBeUndefined();
    expect(firstSearchParam([])).toBeUndefined();
    expect(firstSearchParam("")).toBeUndefined();
  });
});
