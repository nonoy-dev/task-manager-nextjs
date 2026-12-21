import { FieldValidationError } from "@/lib/api/fieldValidationError";
import { apiFetch } from "@/lib/api/http";
import { mapPasswordValidationMessage } from "@/lib/api/mapPasswordValidationMessage";
import type { SessionUser } from "@/lib/api/sessions.client";

const PASSWORD_API_PATH = "/api/password";

type PasswordErrorBody = {
  error?: string;
  errors?: unknown;
};

export type ChangePasswordInput = {
  currentPassword: string;
  password: string;
};

export type ChangePasswordFormErrors = {
  currentPassword?: string;
  password?: string;
};

function mapPasswordValidationErrors(
  errors: unknown,
): ChangePasswordFormErrors {
  if (!errors || typeof errors !== "object" || Array.isArray(errors)) {
    return {};
  }

  const fieldErrors: ChangePasswordFormErrors = {};
  for (const [key, messages] of Object.entries(errors)) {
    const message = Array.isArray(messages) ? messages[0] : messages;
    if (typeof message !== "string" || message.length === 0) {
      continue;
    }
    if (key === "current_password") {
      fieldErrors.currentPassword = mapPasswordValidationMessage(key, message);
    } else if (key === "password") {
      fieldErrors.password = mapPasswordValidationMessage(key, message);
    }
  }
  return fieldErrors;
}

export async function changePassword(
  input: ChangePasswordInput,
): Promise<SessionUser> {
  const res = await apiFetch(PASSWORD_API_PATH, {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      current_password: input.currentPassword,
      password: input.password,
    }),
  });

  if (res.ok) {
    return (await res.json()) as SessionUser;
  }

  const body = (await res.json().catch(() => null)) as PasswordErrorBody | null;

  if (res.status === 422 && body?.errors) {
    const fieldErrors = mapPasswordValidationErrors(body.errors);
    if (Object.keys(fieldErrors).length > 0) {
      throw new FieldValidationError(fieldErrors);
    }
  }

  if (typeof body?.error === "string" && body.error.length > 0) {
    throw new Error(body.error);
  }

  throw new Error("パスワードの変更に失敗しました");
}
