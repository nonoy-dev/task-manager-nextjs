// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FieldValidationError } from "@/lib/api/fieldValidationError";
import { DeleteAccountForm } from "./DeleteAccountForm";

const { deleteCurrentUserMock, pushMock, refreshMock } = vi.hoisted(() => ({
  deleteCurrentUserMock: vi.fn(),
  pushMock: vi.fn(),
  refreshMock: vi.fn(),
}));

vi.mock("@/lib/api/users.client", async () => {
  const actual = await vi.importActual<typeof import("@/lib/api/users.client")>(
    "@/lib/api/users.client",
  );
  return {
    ...actual,
    deleteCurrentUser: deleteCurrentUserMock,
  };
});

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: pushMock,
    refresh: refreshMock,
  }),
}));

describe("DeleteAccountForm", () => {
  afterEach(() => {
    cleanup();
    deleteCurrentUserMock.mockReset();
    pushMock.mockReset();
    refreshMock.mockReset();
  });

  it("deletes the account and redirects to login", async () => {
    const user = userEvent.setup();
    deleteCurrentUserMock.mockResolvedValueOnce(undefined);

    render(<DeleteAccountForm />);
    await user.type(screen.getByLabelText("現在のパスワード"), "password1");
    await user.click(
      screen.getByRole("button", { name: "アカウントを削除" }),
    );

    expect(deleteCurrentUserMock).toHaveBeenCalledWith("password1");
    expect(pushMock).toHaveBeenCalledWith("/login");
    expect(refreshMock).toHaveBeenCalled();
  });

  it("shows field errors from the API under the password field", async () => {
    const user = userEvent.setup();
    deleteCurrentUserMock.mockRejectedValueOnce(
      new FieldValidationError({
        currentPassword: "現在のパスワードが正しくありません",
      }),
    );

    render(<DeleteAccountForm />);
    await user.type(screen.getByLabelText("現在のパスワード"), "wrong");
    await user.click(
      screen.getByRole("button", { name: "アカウントを削除" }),
    );

    expect(
      screen.getByText("現在のパスワードが正しくありません"),
    ).toBeInTheDocument();
  });
});
