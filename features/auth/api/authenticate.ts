import { apiFetch, storeToken } from "@/libs/api-client";
import type {
  ApiErrorResponse,
  AuthResponse,
  CredentialsAuthMode,
  AuthPayload,
} from "@/features/auth/types";

const FALLBACK_ERROR = "We could not complete that request.";

export async function authenticate(
  mode: CredentialsAuthMode,
  payload: AuthPayload,
) {
  const response = await apiFetch(
    mode === "register" ? "/api/auth/register" : "/api/auth/login",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    },
  );

  if (!response.ok) {
    const data = (await response.json().catch(() => null)) as
      | ApiErrorResponse
      | null;

    throw new Error(data?.error?.message ?? FALLBACK_ERROR);
  }

  const data = (await response.json()) as AuthResponse;

  storeToken(data.token);
}
