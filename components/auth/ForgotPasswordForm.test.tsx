// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NETWORK_ERROR_MESSAGE } from "@/lib/api/errors";
import { ForgotPasswordForm } from "./ForgotPasswordForm";

const { requestPasswordResetMock } = vi.hoisted(() => ({
  requestPasswordResetMock: vi.fn(),
}));

vi.mock("@/lib/api/passwordResets.client", async () => {
  const actual =
    await vi.importActual<typeof import("@/lib/api/passwordResets.client")>(
      "@/lib/api/passwordResets.client",
    );
  return {
    ...actual,
    requestPasswordReset: requestPasswordResetMock,
  };
});

describe("ForgotPasswordForm", () => {
  afterEach(() => {
    cleanup();
    requestPasswordResetMock.mockReset();
  });

  it("shows a success message after requesting a reset", async () => {
    const user = userEvent.setup();
    requestPasswordResetMock.mockResolvedValueOnce(undefined);

    render(<ForgotPasswordForm />);
    await user.type(
      screen.getByLabelText("メールアドレス"),
      "reset@example.com",
    );
    await user.click(
      screen.getByRole("button", { name: "再設定リンクを送る" }),
    );

    expect(requestPasswordResetMock).toHaveBeenCalledWith("reset@example.com");
    expect(
      screen.getByRole("heading", { name: "再設定メールを送信しました" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/ログに再設定 URL が出ます/, { exact: false }),
    ).toBeInTheDocument();
  });

  it("shows a non-field submit failure in ErrorBanner", async () => {
    const user = userEvent.setup();
    requestPasswordResetMock.mockRejectedValueOnce(
      new Error(NETWORK_ERROR_MESSAGE),
    );

    render(<ForgotPasswordForm />);
    await user.type(
      screen.getByLabelText("メールアドレス"),
      "reset@example.com",
    );
    await user.click(
      screen.getByRole("button", { name: "再設定リンクを送る" }),
    );

    expect(screen.getByRole("alert")).toHaveTextContent(NETWORK_ERROR_MESSAGE);
  });
});
