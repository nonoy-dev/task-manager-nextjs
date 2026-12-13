import { afterEach, describe, expect, it, vi } from "vitest";
import { NETWORK_ERROR_MESSAGE } from "@/lib/api/errors";
import { apiFetch, withNetworkError } from "@/lib/api/http";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("withNetworkError", () => {
  it("returns the response when the promise resolves", async () => {
    const res = new Response(null, { status: 204 });
    await expect(withNetworkError(Promise.resolve(res))).resolves.toBe(res);
  });

  it("throws NETWORK_ERROR_MESSAGE when the promise rejects", async () => {
    await expect(
      withNetworkError(Promise.reject(new TypeError("Failed to fetch"))),
    ).rejects.toThrow(NETWORK_ERROR_MESSAGE);
  });
});

describe("apiFetch", () => {
  it("delegates to fetch and wraps network failures", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("ok", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const res = await apiFetch("/api/tasks", {
      method: "GET",
      credentials: "include",
    });

    expect(fetchMock).toHaveBeenCalledWith("/api/tasks", {
      method: "GET",
      credentials: "include",
    });
    expect(res.status).toBe(200);
  });

  it("maps fetch rejection to NETWORK_ERROR_MESSAGE", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new TypeError("Failed to fetch")),
    );

    await expect(apiFetch("/api/tasks")).rejects.toThrow(NETWORK_ERROR_MESSAGE);
  });
});
