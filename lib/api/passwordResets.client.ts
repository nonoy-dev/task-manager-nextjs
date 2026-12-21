import { FieldValidationError } from "@/lib/api/fieldValidationError";
import { apiFetch } from "@/lib/api/http";
import { mapPasswordValidationMessage } from "@/lib/api/mapPasswordValidationMessage";

const PASSWORD_RESET_API_PATH = "/api/password_reset";

type PasswordResetErrorBody = {
  error?: string;
  errors?: unknown;
};

function mapPasswordValidationErrors(
  errors: unknown,
): { password?: string } {
  if (!errors || typeof errors !== "object" || Array.isArray(errors)) {
    return {};
  }

  const messages = (errors as Record<string, unknown>).password;
  const message = Array.isArray(messages) ? messages[0] : messages;
  if (typeof message !== "string" || message.length === 0) {
    return {};
  }

  return { password: mapPasswordValidationMessage("password", message) };
}

export async function requestPasswordReset(email: string): Promise<void> {
  const res = await apiFetch(PASSWORD_RESET_API_PATH, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: email.trim() }),
  });

  if (res.ok) {
    return;
  }

  throw new Error("再設定メールの送信に失敗しました");
}

export async function completePasswordReset(input: {
  token: string;
  password: string;
}): Promise<void> {
  const res = await apiFetch(PASSWORD_RESET_API_PATH, {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      token: input.token,
      password: input.password,
    }),
  });

  if (res.ok) {
    return;
  }

  const body = (await res.json().catch(() => null)) as
    | PasswordResetErrorBody
    | null;

  if (res.status === 422 && body?.errors) {
    const fieldErrors = mapPasswordValidationErrors(body.errors);
    if (Object.keys(fieldErrors).length > 0) {
      throw new FieldValidationError(fieldErrors);
    }
  }

  if (body?.error === "Invalid reset token") {
    throw new Error("再設定リンクが無効か、期限切れです");
  }

  throw new Error("パスワードの再設定に失敗しました");
}
