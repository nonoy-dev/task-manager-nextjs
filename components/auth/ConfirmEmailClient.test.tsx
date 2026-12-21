// @vitest-environment jsdom

import { StrictMode } from "react";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ConfirmEmailClient } from "./ConfirmEmailClient";

const { confirmEmailMock, pushMock, refreshMock } = vi.hoisted(() => ({
  confirmEmailMock: vi.fn(),
  pushMock: vi.fn(),
  refreshMock: vi.fn(),
}));

vi.mock("@/lib/api/emailConfirmations.client", () => ({
  confirmEmail: confirmEmailMock,
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: pushMock,
    refresh: refreshMock,
  }),
}));

describe("ConfirmEmailClient", () => {
  afterEach(() => {
    cleanup();
    confirmEmailMock.mockReset();
    pushMock.mockReset();
    refreshMock.mockReset();
  });

  it("redirects home when a repeated confirmation request would fail after the first success", async () => {
    confirmEmailMock
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            setTimeout(() => {
              resolve({ id: 1, email: "pending@example.com" });
            }, 20);
          }),
      )
      .mockRejectedValueOnce(new Error("確認リンクが無効か、期限切れです"));

    render(
      <StrictMode>
        <ConfirmEmailClient token="confirm-token" />
      </StrictMode>,
    );

    await waitFor(() => {
      expect(pushMock).toHaveBeenCalledWith("/");
    });
    expect(refreshMock).toHaveBeenCalled();
    expect(
      screen.queryByText("確認リンクが無効か、期限切れです"),
    ).not.toBeInTheDocument();
  });
});
