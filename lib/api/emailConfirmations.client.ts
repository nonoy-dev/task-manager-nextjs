import { apiFetch } from "@/lib/api/http";
import type { SessionUser } from "@/lib/api/sessions.client";

const EMAIL_CONFIRMATION_API_PATH = "/api/email_confirmation";

type ConfirmationErrorBody = {
  error?: string;
};

export async function confirmEmail(token: string): Promise<SessionUser> {
  const res = await apiFetch(EMAIL_CONFIRMATION_API_PATH, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token }),
  });

  if (res.ok) {
    return (await res.json()) as SessionUser;
  }

  const body = (await res.json().catch(() => null)) as
    | ConfirmationErrorBody
    | null;

  if (body?.error === "Invalid confirmation token") {
    throw new Error("確認リンクが無効か、期限切れです");
  }

  throw new Error("メール確認に失敗しました");
}
