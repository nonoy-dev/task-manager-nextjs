// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FieldValidationError } from "@/lib/api/fieldValidationError";
import { ChangePasswordForm } from "./ChangePasswordForm";

const { changePasswordMock } = vi.hoisted(() => ({
  changePasswordMock: vi.fn(),
}));

vi.mock("@/lib/api/password.client", async () => {
  const actual = await vi.importActual<typeof import("@/lib/api/password.client")>(
    "@/lib/api/password.client",
  );
  return {
    ...actual,
    changePassword: changePasswordMock,
  };
});

describe("ChangePasswordForm", () => {
  afterEach(() => {
    cleanup();
    changePasswordMock.mockReset();
  });

  it("shows a success message after changing the password", async () => {
    const user = userEvent.setup();
    changePasswordMock.mockResolvedValueOnce({
      id: 3,
      email: "change@example.com",
    });

    render(<ChangePasswordForm />);
    await user.type(screen.getByLabelText("現在のパスワード"), "password1");
    await user.type(screen.getByLabelText("新しいパスワード"), "password2");
    await user.click(
      screen.getByRole("button", { name: "パスワードを更新" }),
    );

    expect(changePasswordMock).toHaveBeenCalledWith({
      currentPassword: "password1",
      password: "password2",
    });
    expect(screen.getByRole("status")).toHaveTextContent(
      "パスワードを変更しました。",
    );
  });

  it("shows field errors from the API under the matching fields", async () => {
    const user = userEvent.setup();
    changePasswordMock.mockRejectedValueOnce(
      new FieldValidationError({
        currentPassword: "現在のパスワードが正しくありません",
      }),
    );

    render(<ChangePasswordForm />);
    await user.type(screen.getByLabelText("現在のパスワード"), "wrong");
    await user.type(screen.getByLabelText("新しいパスワード"), "password2");
    await user.click(
      screen.getByRole("button", { name: "パスワードを更新" }),
    );

    expect(
      screen.getByText("現在のパスワードが正しくありません"),
    ).toBeInTheDocument();
  });
});
