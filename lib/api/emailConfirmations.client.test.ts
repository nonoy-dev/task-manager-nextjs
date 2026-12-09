import { afterEach, describe, expect, it, vi } from "vitest";
import { NETWORK_ERROR_MESSAGE } from "./errors";
import { confirmEmail } from "./emailConfirmations.client";

function mockResponse(status: number, body?: unknown): Response {
  return new Response(body !== undefined ? JSON.stringify(body) : null, {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("confirmEmail", () => {
  it("posts the token and returns the session user", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      mockResponse(200, { id: 3, email: "new@example.com" }),
    );

    await expect(confirmEmail("token-123")).resolves.toEqual({
      id: 3,
      email: "new@example.com",
    });

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/email_confirmation",
      expect.objectContaining({
        method: "POST",
        credentials: "include",
        body: JSON.stringify({ token: "token-123" }),
      }),
    );
  });

  it("maps an invalid token error", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      mockResponse(422, { error: "Invalid confirmation token" }),
    );

    await expect(confirmEmail("bad")).rejects.toThrow(
      "確認リンクが無効か、期限切れです",
    );
  });

  it("throws NETWORK_ERROR_MESSAGE when fetch rejects", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(
      new TypeError("Failed to fetch"),
    );

    await expect(confirmEmail("token-123")).rejects.toThrow(
      NETWORK_ERROR_MESSAGE,
    );
  });
});
