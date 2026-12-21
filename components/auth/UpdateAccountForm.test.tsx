// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FieldValidationError } from "@/lib/api/fieldValidationError";
import { UpdateAccountForm } from "./UpdateAccountForm";

const { updateCurrentUserMock, pushMock, refreshMock } = vi.hoisted(() => ({
  updateCurrentUserMock: vi.fn(),
  pushMock: vi.fn(),
  refreshMock: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: pushMock,
    refresh: refreshMock,
  }),
}));

vi.mock("@/lib/api/users.client", async () => {
  const actual = await vi.importActual<typeof import("@/lib/api/users.client")>(
    "@/lib/api/users.client",
  );
  return {
    ...actual,
    updateCurrentUser: updateCurrentUserMock,
  };
});

describe("UpdateAccountForm", () => {
  afterEach(() => {
    cleanup();
    updateCurrentUserMock.mockReset();
    pushMock.mockReset();
    refreshMock.mockReset();
  });

  it("redirects to login after the email changes", async () => {
    const user = userEvent.setup();
    updateCurrentUserMock.mockResolvedValueOnce({
      id: 3,
      email: "new@example.com",
      confirmationRequired: true,
    });

    render(<UpdateAccountForm initialEmail="old@example.com" />);
    await user.clear(screen.getByLabelText("メールアドレス"));
    await user.type(screen.getByLabelText("メールアドレス"), "new@example.com");
    await user.type(screen.getByLabelText("現在のパスワード"), "password1");
    await user.click(
      screen.getByRole("button", { name: "メールアドレスを更新" }),
    );

    expect(updateCurrentUserMock).toHaveBeenCalledWith({
      email: "new@example.com",
      currentPassword: "password1",
    });
    expect(pushMock).toHaveBeenCalledWith("/login?confirm=1");
    expect(refreshMock).toHaveBeenCalled();
  });

  it("shows field errors from the API under the matching fields", async () => {
    const user = userEvent.setup();
    updateCurrentUserMock.mockRejectedValueOnce(
      new FieldValidationError({
        currentPassword: "現在のパスワードが正しくありません",
      }),
    );

    render(<UpdateAccountForm initialEmail="old@example.com" />);
    await user.type(screen.getByLabelText("現在のパスワード"), "wrong");
    await user.click(
      screen.getByRole("button", { name: "メールアドレスを更新" }),
    );

    expect(
      screen.getByText("現在のパスワードが正しくありません"),
    ).toBeInTheDocument();
  });
});
