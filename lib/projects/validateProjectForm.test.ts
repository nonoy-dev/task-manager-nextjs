import { describe, expect, it } from "vitest";
import {
  DESCRIPTION_MAX_LENGTH,
  NAME_MAX_LENGTH,
  validateProjectFormValues,
  type ProjectFormValues,
} from "./validateProjectForm";

const validValues: ProjectFormValues = {
  name: "Alpha",
  description: "Main work",
};

describe("validateProjectFormValues", () => {
  it("accepts valid values", () => {
    expect(validateProjectFormValues(validValues)).toEqual({});
  });

  it("requires a non-blank name", () => {
    expect(validateProjectFormValues({ ...validValues, name: "" }).name).toBe(
      "名前は必須です",
    );
    expect(validateProjectFormValues({ ...validValues, name: "  " }).name).toBe(
      "名前は必須です",
    );
  });

  it("rejects a name longer than the limit", () => {
    expect(
      validateProjectFormValues({
        ...validValues,
        name: "a".repeat(NAME_MAX_LENGTH + 1),
      }).name,
    ).toBe(`名前は${NAME_MAX_LENGTH}文字以内で入力してください`);
  });

  it("rejects a description longer than the limit", () => {
    expect(
      validateProjectFormValues({
        ...validValues,
        description: "a".repeat(DESCRIPTION_MAX_LENGTH + 1),
      }).description,
    ).toBe(`説明は${DESCRIPTION_MAX_LENGTH}文字以内で入力してください`);
  });
});
