// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NETWORK_ERROR_MESSAGE } from "@/lib/api/errors";
import { UserFieldValidationError } from "@/lib/api/users.client";
import { SignupForm } from "./SignupForm";

const pushMock = vi.fn();
const refreshMock = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    refresh: refreshMock,
    push: pushMock,
  }),
}));

const { createUserMock } = vi.hoisted(() => ({
  createUserMock: vi.fn(),
}));

vi.mock("@/lib/api/users.client", async () => {
  const actual = await vi.importActual<typeof import("@/lib/api/users.client")>(
    "@/lib/api/users.client",
  );
  return {
    ...actual,
    createUser: createUserMock,
  };
});

describe("SignupForm", () => {
  afterEach(() => {
    cleanup();
    createUserMock.mockReset();
    pushMock.mockReset();
    refreshMock.mockReset();
  });

  it("shows field errors from the API under the matching fields", async () => {
    const user = userEvent.setup();
    createUserMock.mockRejectedValueOnce(
      new UserFieldValidationError({
        email: "このメールアドレスは既に登録されています",
      }),
    );

    render(<SignupForm />);
    await user.type(screen.getByLabelText("メールアドレス"), "taken@example.com");
    await user.type(screen.getByLabelText("パスワード"), "password1");
    await user.click(screen.getByRole("button", { name: "登録" }));

    expect(
      screen.getByText("このメールアドレスは既に登録されています"),
    ).toBeInTheDocument();
    expect(pushMock).not.toHaveBeenCalled();
  });

  it("shows a non-field submit failure in ErrorBanner", async () => {
    const user = userEvent.setup();
    createUserMock.mockRejectedValueOnce(new Error(NETWORK_ERROR_MESSAGE));

    render(<SignupForm />);
    await user.type(screen.getByLabelText("メールアドレス"), "new@example.com");
    await user.type(screen.getByLabelText("パスワード"), "password1");
    await user.click(screen.getByRole("button", { name: "登録" }));

    expect(screen.getByRole("alert")).toHaveTextContent(NETWORK_ERROR_MESSAGE);
  });

  it("redirects home after a successful signup", async () => {
    const user = userEvent.setup();
    createUserMock.mockResolvedValueOnce({
      id: 3,
      email: "new@example.com",
    });

    render(<SignupForm />);
    await user.type(screen.getByLabelText("メールアドレス"), "new@example.com");
    await user.type(screen.getByLabelText("パスワード"), "password1");
    await user.click(screen.getByRole("button", { name: "登録" }));

    expect(createUserMock).toHaveBeenCalledWith({
      email: "new@example.com",
      password: "password1",
    });
    expect(pushMock).toHaveBeenCalledWith("/");
    expect(refreshMock).toHaveBeenCalled();
  });
});
