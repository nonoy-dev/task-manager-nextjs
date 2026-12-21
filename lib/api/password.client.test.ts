import { afterEach, describe, expect, it, vi } from "vitest";
import { NETWORK_ERROR_MESSAGE } from "./errors";
import { FieldValidationError } from "./fieldValidationError";
import { changePassword } from "./password.client";

function mockResponse(status: number, body?: unknown): Response {
  return new Response(body !== undefined ? JSON.stringify(body) : null, {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("changePassword", () => {
  it("patches current and new passwords and returns the session user", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      mockResponse(200, { id: 3, email: "change@example.com" }),
    );

    await expect(
      changePassword({
        currentPassword: "password1",
        password: "password2",
      }),
    ).resolves.toEqual({
      id: 3,
      email: "change@example.com",
    });

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/password",
      expect.objectContaining({
        method: "PATCH",
        credentials: "include",
        body: JSON.stringify({
          current_password: "password1",
          password: "password2",
        }),
      }),
    );
  });

  it("maps an invalid current password error", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      mockResponse(422, {
        errors: { current_password: ["is invalid"] },
      }),
    );

    try {
      await changePassword({
        currentPassword: "wrong",
        password: "password2",
      });
      expect.unreachable("expected changePassword to reject");
    } catch (error) {
      expect(error).toBeInstanceOf(FieldValidationError);
      expect((error as FieldValidationError).fieldErrors).toEqual({
        currentPassword: "現在のパスワードが正しくありません",
      });
    }
  });

  it("maps new password validation errors", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      mockResponse(422, {
        errors: { password: ["is too short (minimum is 8 characters)"] },
      }),
    );

    await expect(
      changePassword({
        currentPassword: "password1",
        password: "short1",
      }),
    ).rejects.toBeInstanceOf(FieldValidationError);
  });

  it("throws NETWORK_ERROR_MESSAGE when fetch rejects", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(
      new TypeError("Failed to fetch"),
    );

    await expect(
      changePassword({
        currentPassword: "password1",
        password: "password2",
      }),
    ).rejects.toThrow(NETWORK_ERROR_MESSAGE);
  });
});
