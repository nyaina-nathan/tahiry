import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  apiFetch,
  clearStoredToken,
  getStoredToken,
  storeToken,
} from "@/libs/api-client";

function createStorage() {
  const values = new Map<string, string>();

  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      values.set(key, value);
    },
    removeItem: (key: string) => {
      values.delete(key);
    },
  };
}

describe("api client token storage", () => {
  beforeEach(() => {
    vi.stubGlobal("localStorage", createStorage());
  });

  it("stores, reads and clears the token", () => {
    expect(getStoredToken()).toBeNull();

    storeToken("token-1");
    expect(getStoredToken()).toBe("token-1");

    clearStoredToken();
    expect(getStoredToken()).toBeNull();
  });
});

describe("apiFetch", () => {
  beforeEach(() => {
    vi.stubGlobal("localStorage", createStorage());
  });

  it("attaches the stored bearer token", async () => {
    storeToken("token-1");
    const fetchMock = vi.fn().mockResolvedValue(Response.json({}));
    vi.stubGlobal("fetch", fetchMock);

    await apiFetch("/api/accounts", { method: "POST" });

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(new Headers(init.headers).get("Authorization")).toBe(
      "Bearer token-1",
    );
    expect(init.method).toBe("POST");
  });

  it("sends no Authorization header without a stored token", async () => {
    const fetchMock = vi.fn().mockResolvedValue(Response.json({}));
    vi.stubGlobal("fetch", fetchMock);

    await apiFetch("/api/auth/login", { method: "POST" });

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(new Headers(init.headers).has("Authorization")).toBe(false);
  });

  it("clears the stored token when an authenticated request returns 401", async () => {
    storeToken("expired-token");
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        Response.json(
          { error: { message: "Authentication is missing or invalid." } },
          { status: 401 },
        ),
      ),
    );

    const response = await apiFetch("/api/auth/me");

    expect(response.status).toBe(401);
    expect(getStoredToken()).toBeNull();
  });

  it("keeps the stored token for other error statuses", async () => {
    storeToken("token-1");
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(Response.json({}, { status: 500 })),
    );

    await apiFetch("/api/accounts");

    expect(getStoredToken()).toBe("token-1");
  });
});
