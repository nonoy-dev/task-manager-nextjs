import { afterEach, describe, expect, it, vi } from "vitest";
import { NETWORK_ERROR_MESSAGE } from "./errors";
import { FieldValidationError } from "./fieldValidationError";
import {
  completePasswordReset,
  requestPasswordReset,
} from "./passwordResets.client";

function mockResponse(status: number, body?: unknown): Response {
  return new Response(body !== undefined ? JSON.stringify(body) : null, {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("requestPasswordReset", () => {
  it("posts the email", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(mockResponse(200, { ok: true }));

    await expect(
      requestPasswordReset("reset@example.com"),
    ).resolves.toBeUndefined();

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/password_reset",
      expect.objectContaining({
        method: "POST",
        credentials: "include",
        body: JSON.stringify({ email: "reset@example.com" }),
      }),
    );
  });

  it("throws NETWORK_ERROR_MESSAGE when fetch rejects", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(
      new TypeError("Failed to fetch"),
    );

    await expect(
      requestPasswordReset("reset@example.com"),
    ).rejects.toThrow(NETWORK_ERROR_MESSAGE);
  });
});

describe("completePasswordReset", () => {
  it("patches the token and password and returns the session user", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      mockResponse(200, { id: 3, email: "reset@example.com" }),
    );

    await expect(
      completePasswordReset({
        token: "reset-token",
        password: "password2",
      }),
    ).resolves.toEqual({
      id: 3,
      email: "reset@example.com",
    });

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/password_reset",
      expect.objectContaining({
        method: "PATCH",
        credentials: "include",
        body: JSON.stringify({
          token: "reset-token",
          password: "password2",
        }),
      }),
    );
  });

  it("maps an invalid token error", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      mockResponse(422, { error: "Invalid reset token" }),
    );

    await expect(
      completePasswordReset({
        token: "bad",
        password: "password2",
      }),
    ).rejects.toThrow("再設定リンクが無効か、期限切れです");
  });

  it("maps password validation errors", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      mockResponse(422, {
        errors: { password: ["is too short (minimum is 8 characters)"] },
      }),
    );

    await expect(
      completePasswordReset({
        token: "reset-token",
        password: "short1",
      }),
    ).rejects.toBeInstanceOf(FieldValidationError);
  });
});
