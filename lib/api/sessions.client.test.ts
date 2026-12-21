import { afterEach, describe, expect, it, vi } from "vitest";
import { NETWORK_ERROR_MESSAGE, RATE_LIMITED_MESSAGE } from "./errors";
import { login } from "./sessions.client";

function mockResponse(status: number, body?: unknown): Response {
  return new Response(body !== undefined ? JSON.stringify(body) : null, {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("login", () => {
  it("maps rate limit responses", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      mockResponse(429, { error: "Too many requests" }),
    );

    await expect(
      login("demo@example.com", "password1"),
    ).rejects.toThrow(RATE_LIMITED_MESSAGE);
  });

  it("throws NETWORK_ERROR_MESSAGE when fetch rejects", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(
      new TypeError("Failed to fetch"),
    );

    await expect(
      login("demo@example.com", "password1"),
    ).rejects.toThrow(NETWORK_ERROR_MESSAGE);
  });
});
