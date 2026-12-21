// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NETWORK_ERROR_MESSAGE } from "@/lib/api/errors";
import { LoginForm } from "./LoginForm";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    refresh: vi.fn(),
    push: vi.fn(),
  }),
}));

const { loginMock } = vi.hoisted(() => ({
  loginMock: vi.fn(),
}));

vi.mock("@/lib/api/sessions.client", () => ({
  login: loginMock,
}));

describe("LoginForm", () => {
  afterEach(() => {
    cleanup();
    loginMock.mockReset();
  });

  it("shows a non-field submit failure in ErrorBanner", async () => {
    const user = userEvent.setup();
    loginMock.mockRejectedValueOnce(new Error(NETWORK_ERROR_MESSAGE));

    render(<LoginForm />);
    await user.type(screen.getByLabelText("メールアドレス"), "demo@example.com");
    await user.type(screen.getByLabelText("パスワード"), "password");
    await user.click(screen.getByRole("button", { name: "ログイン" }));

    expect(screen.getByRole("alert")).toHaveTextContent(NETWORK_ERROR_MESSAGE);
  });

  it("shows a login prompt after a successful password reset", () => {
    render(<LoginForm passwordReset />);

    expect(screen.getByRole("status")).toHaveTextContent(
      "パスワードを再設定しました。新しいパスワードでログインしてください。",
    );
  });

  it("asks the user to confirm the new email before login", () => {
    render(<LoginForm emailConfirmationRequired />);

    expect(screen.getByRole("status")).toHaveTextContent(
      "メールアドレスを更新しました。確認リンクを開いてからログインしてください。開発環境では Rails ログに確認 URL が出ます。",
    );
  });
});
