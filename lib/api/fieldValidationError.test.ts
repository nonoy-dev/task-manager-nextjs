import { describe, expect, it } from "vitest";
import {
  FieldValidationError,
  isFieldValidationError,
} from "./fieldValidationError";

describe("FieldValidationError", () => {
  it("stores fieldErrors", () => {
    const error = new FieldValidationError({
      title: "タイトルは必須です",
    });

    expect(error).toBeInstanceOf(Error);
    expect(error).toBeInstanceOf(FieldValidationError);
    expect(error.name).toBe("FieldValidationError");
    expect(error.fieldErrors).toEqual({ title: "タイトルは必須です" });
  });

  it("is detected by isFieldValidationError", () => {
    const error = new FieldValidationError({
      email: "メールアドレスは必須です",
    });

    expect(isFieldValidationError(error)).toBe(true);
    expect(isFieldValidationError(new Error("nope"))).toBe(false);
  });
});
