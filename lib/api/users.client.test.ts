import { afterEach, describe, expect, it, vi } from "vitest";
import { FieldValidationError, isFieldValidationError } from "./fieldValidationError";
import { NETWORK_ERROR_MESSAGE, RATE_LIMITED_MESSAGE } from "./errors";
import {
  createUser,
  deleteCurrentUser,
  updateCurrentUser,
} from "./users.client";

function mockResponse(status: number, body?: unknown): Response {
  return new Response(body !== undefined ? JSON.stringify(body) : null, {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("createUser", () => {
  it("posts the user body and returns the session user", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      mockResponse(201, { id: 3, email: "new@example.com" }),
    );

    await expect(
      createUser({ email: "  New@Example.com  ", password: "password1" }),
    ).resolves.toEqual({ id: 3, email: "new@example.com" });

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/users",
      expect.objectContaining({
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user: { email: "New@Example.com", password: "password1" },
        }),
      }),
    );
  });

  it("throws field validation errors on 422", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      mockResponse(422, {
        errors: { email: ["has already been taken"] },
      }),
    );

    await expect(
      createUser({ email: "taken@example.com", password: "password1" }),
    ).rejects.toSatisfy((error: unknown) => {
      expect(isFieldValidationError(error)).toBe(true);
      expect((error as FieldValidationError).fieldErrors).toEqual({
        email: "このメールアドレスは既に登録されています",
      });
      return true;
    });
  });

  it("maps short password validation errors on 422", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      mockResponse(422, {
        errors: { password: ["is too short (minimum is 8 characters)"] },
      }),
    );

    await expect(
      createUser({ email: "new@example.com", password: "short" }),
    ).rejects.toSatisfy((error: unknown) => {
      expect(isFieldValidationError(error)).toBe(true);
      expect((error as FieldValidationError).fieldErrors).toEqual({
        password: "パスワードは8文字以上で入力してください",
      });
      return true;
    });
  });

  it("maps password complexity validation errors on 422", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      mockResponse(422, {
        errors: { password: ["must include both letters and numbers"] },
      }),
    );

    await expect(
      createUser({ email: "new@example.com", password: "password" }),
    ).rejects.toSatisfy((error: unknown) => {
      expect(isFieldValidationError(error)).toBe(true);
      expect((error as FieldValidationError).fieldErrors).toEqual({
        password: "パスワードは英字と数字を両方含めてください",
      });
      return true;
    });
  });

  it("throws NETWORK_ERROR_MESSAGE when fetch rejects", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(
      new TypeError("Failed to fetch"),
    );

    await expect(
      createUser({ email: "new@example.com", password: "password1" }),
    ).rejects.toThrow(NETWORK_ERROR_MESSAGE);
  });

  it("maps rate limit responses", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      mockResponse(429, { error: "Too many requests" }),
    );

    await expect(
      createUser({ email: "new@example.com", password: "password1" }),
    ).rejects.toThrow(RATE_LIMITED_MESSAGE);
  });
});

describe("updateCurrentUser", () => {
  it("patches the current user and maps confirmation_required", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      mockResponse(200, {
        id: 3,
        email: "new@example.com",
        confirmation_required: true,
      }),
    );

    await expect(
      updateCurrentUser({
        email: "  New@Example.com  ",
        currentPassword: "password1",
      }),
    ).resolves.toEqual({
      id: 3,
      email: "new@example.com",
      confirmationRequired: true,
    });

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/user",
      expect.objectContaining({
        method: "PATCH",
        credentials: "include",
        body: JSON.stringify({
          email: "New@Example.com",
          current_password: "password1",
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

    await expect(
      updateCurrentUser({
        email: "new@example.com",
        currentPassword: "wrong",
      }),
    ).rejects.toSatisfy((error: unknown) => {
      expect(isFieldValidationError(error)).toBe(true);
      expect((error as FieldValidationError).fieldErrors).toEqual({
        currentPassword: "現在のパスワードが正しくありません",
      });
      return true;
    });
  });
});

describe("deleteCurrentUser", () => {
  it("deletes the current user with the current password", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(mockResponse(204));

    await expect(deleteCurrentUser("password1")).resolves.toBeUndefined();

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/user",
      expect.objectContaining({
        method: "DELETE",
        credentials: "include",
        body: JSON.stringify({
          current_password: "password1",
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

    await expect(deleteCurrentUser("wrong")).rejects.toSatisfy(
      (error: unknown) => {
        expect(isFieldValidationError(error)).toBe(true);
        expect((error as FieldValidationError).fieldErrors).toEqual({
          currentPassword: "現在のパスワードが正しくありません",
        });
        return true;
      },
    );
  });
});

