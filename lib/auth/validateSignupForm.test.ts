import { describe, expect, it } from "vitest";
import { validateSignupValues } from "./validateSignupForm";

describe("validateSignupValues", () => {
  it("returns errors when email or password is missing", () => {
    expect(
      validateSignupValues({ email: "", password: "password1" }).email,
    ).toBe("メールアドレスは必須です");
    expect(
      validateSignupValues({ email: "   ", password: "password1" }).email,
    ).toBe("メールアドレスは必須です");
    expect(
      validateSignupValues({ email: "new@example.com", password: "" }).password,
    ).toBe("パスワードは必須です");
  });

  it("returns no errors for valid email and password", () => {
    expect(
      validateSignupValues({
        email: "new@example.com",
        password: "password1",
      }),
    ).toEqual({});
  });

  it("rejects a whitespace-only password", () => {
    expect(
      validateSignupValues({
        email: "new@example.com",
        password: "   ",
      }).password,
    ).toBe("パスワードは必須です");
  });

  it("rejects an invalid email format", () => {
    expect(
      validateSignupValues({
        email: "not-an-email",
        password: "password1",
      }).email,
    ).toBe("メールアドレスの形式が正しくありません");
  });

  it("rejects a password shorter than 8 characters", () => {
    expect(
      validateSignupValues({
        email: "new@example.com",
        password: "short",
      }).password,
    ).toBe("パスワードは8文字以上で入力してください");
  });

  it("rejects a password without a digit", () => {
    expect(
      validateSignupValues({
        email: "new@example.com",
        password: "password",
      }).password,
    ).toBe("パスワードは英字と数字を両方含めてください");
  });
});
