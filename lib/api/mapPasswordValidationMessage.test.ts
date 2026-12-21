import { describe, expect, it } from "vitest";
import { mapPasswordValidationMessage } from "./mapPasswordValidationMessage";

describe("mapPasswordValidationMessage", () => {
  it("maps a blank password message", () => {
    expect(mapPasswordValidationMessage("password", "can't be blank")).toBe(
      "パスワードは必須です",
    );
  });

  it("maps a too-short password message", () => {
    expect(
      mapPasswordValidationMessage(
        "password",
        "is too short (minimum is 8 characters)",
      ),
    ).toBe("パスワードは8文字以上で入力してください");
  });

  it("maps a complexity password message", () => {
    expect(
      mapPasswordValidationMessage(
        "password",
        "must include both letters and numbers",
      ),
    ).toBe("パスワードは英字と数字を両方含めてください");
  });

  it("maps an invalid current password message", () => {
    expect(
      mapPasswordValidationMessage("current_password", "is invalid"),
    ).toBe("現在のパスワードが正しくありません");
  });

  it("returns the original message when it is unknown", () => {
    expect(mapPasswordValidationMessage("password", "is too common")).toBe(
      "is too common",
    );
  });
});
