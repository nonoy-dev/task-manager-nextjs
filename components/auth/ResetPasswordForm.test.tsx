// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FieldValidationError } from "@/lib/api/fieldValidationError";
import { ResetPasswordForm } from "./ResetPasswordForm";

const { completePasswordResetMock, pushMock, refreshMock } = vi.hoisted(() => ({
  completePasswordResetMock: vi.fn(),
  pushMock: vi.fn(),
  refreshMock: vi.fn(),
}));

vi.mock("@/lib/api/passwordResets.client", async () => {
  const actual =
    await vi.importActual<typeof import("@/lib/api/passwordResets.client")>(
      "@/lib/api/passwordResets.client",
    );
  return {
    ...actual,
    completePasswordReset: completePasswordResetMock,
  };
});

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: pushMock,
    refresh: refreshMock,
  }),
}));

describe("ResetPasswordForm", () => {
  afterEach(() => {
    cleanup();
    completePasswordResetMock.mockReset();
    pushMock.mockReset();
    refreshMock.mockReset();
  });

  it("shows an invalid link state when token is missing", () => {
    render(<ResetPasswordForm token={null} />);

    expect(screen.getByRole("alert")).toHaveTextContent(
      "再設定リンクが無効です",
    );
    expect(
      screen.getByRole("link", { name: "再設定をやり直す" }),
    ).toHaveAttribute("href", "/forgot-password");
  });

  it("submits a new password and redirects home", async () => {
    const user = userEvent.setup();
    completePasswordResetMock.mockResolvedValueOnce({
      id: 3,
      email: "reset@example.com",
    });

    render(<ResetPasswordForm token="reset-token" />);
    await user.type(screen.getByLabelText("パスワード"), "password2");
    await user.click(
      screen.getByRole("button", { name: "パスワードを更新" }),
    );

    expect(completePasswordResetMock).toHaveBeenCalledWith({
      token: "reset-token",
      password: "password2",
    });
    expect(pushMock).toHaveBeenCalledWith("/");
    expect(refreshMock).toHaveBeenCalled();
  });

  it("shows field errors from the API under the password field", async () => {
    const user = userEvent.setup();
    completePasswordResetMock.mockRejectedValueOnce(
      new FieldValidationError({
        password: "パスワードは8文字以上で入力してください",
      }),
    );

    render(<ResetPasswordForm token="reset-token" />);
    await user.type(screen.getByLabelText("パスワード"), "password2");
    await user.click(
      screen.getByRole("button", { name: "パスワードを更新" }),
    );

    expect(
      screen.getByText("パスワードは8文字以上で入力してください"),
    ).toBeInTheDocument();
  });
});
