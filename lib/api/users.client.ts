import { RATE_LIMITED_MESSAGE } from "@/lib/api/errors";
import { FieldValidationError } from "@/lib/api/fieldValidationError";
import { apiFetch } from "@/lib/api/http";
import type { SessionUser } from "@/lib/api/sessions.client";
import type { SignupFormErrors } from "@/lib/auth/validateSignupForm";

export type SignupInput = {
  email: string;
  password: string;
};

export type UpdateAccountInput = {
  email: string;
  currentPassword: string;
};

export type UpdateAccountResult = SessionUser & {
  confirmationRequired: boolean;
};

export type UpdateAccountFormErrors = {
  email?: string;
  currentPassword?: string;
};

const USERS_API_PATH = "/api/users";
const USER_API_PATH = "/api/user";

function mapUserValidationMessage(field: string, message: string): string {
  if (field === "email" && message.includes("taken")) {
    return "このメールアドレスは既に登録されています";
  }
  if (field === "email" && message.includes("blank")) {
    return "メールアドレスは必須です";
  }
  if (field === "email" && message.includes("invalid")) {
    return "メールアドレスの形式が正しくありません";
  }
  if (field === "current_password" && message.includes("invalid")) {
    return "現在のパスワードが正しくありません";
  }
  if (field === "password" && message.includes("blank")) {
    return "パスワードは必須です";
  }
  if (field === "password" && message.includes("too short")) {
    return "パスワードは8文字以上で入力してください";
  }
  if (
    field === "password" &&
    message.includes("letters and numbers")
  ) {
    return "パスワードは英字と数字を両方含めてください";
  }
  return message;
}

function mapUserValidationErrors(errors: unknown): SignupFormErrors {
  if (!errors || typeof errors !== "object" || Array.isArray(errors)) {
    return {};
  }

  const fieldErrors: SignupFormErrors = {};
  for (const [key, messages] of Object.entries(errors)) {
    if (key !== "email" && key !== "password") {
      continue;
    }
    const message = Array.isArray(messages) ? messages[0] : messages;
    if (typeof message === "string" && message.length > 0) {
      fieldErrors[key] = mapUserValidationMessage(key, message);
    }
  }
  return fieldErrors;
}

function mapUpdateAccountValidationErrors(
  errors: unknown,
): UpdateAccountFormErrors {
  if (!errors || typeof errors !== "object" || Array.isArray(errors)) {
    return {};
  }

  const fieldErrors: UpdateAccountFormErrors = {};
  for (const [key, messages] of Object.entries(errors)) {
    const message = Array.isArray(messages) ? messages[0] : messages;
    if (typeof message !== "string" || message.length === 0) {
      continue;
    }
    if (key === "email") {
      fieldErrors.email = mapUserValidationMessage(key, message);
    } else if (key === "current_password") {
      fieldErrors.currentPassword = mapUserValidationMessage(key, message);
    }
  }
  return fieldErrors;
}

async function readResponseBody(
  res: Response,
): Promise<{ error?: unknown; errors?: unknown } | null> {
  return (await res.json().catch(() => null)) as {
    error?: unknown;
    errors?: unknown;
  } | null;
}

export async function createUser(input: SignupInput): Promise<SessionUser> {
  const res = await apiFetch(USERS_API_PATH, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      user: {
        email: input.email.trim(),
        password: input.password,
      },
    }),
  });

  if (res.ok) {
    return (await res.json()) as SessionUser;
  }

  if (res.status === 429) {
    throw new Error(RATE_LIMITED_MESSAGE);
  }

  const body = await readResponseBody(res);
  if (res.status === 422 && body?.errors) {
    const fieldErrors = mapUserValidationErrors(body.errors);
    if (Object.keys(fieldErrors).length > 0) {
      throw new FieldValidationError(fieldErrors);
    }
  }

  if (body?.error === "Too many requests") {
    throw new Error(RATE_LIMITED_MESSAGE);
  }

  if (typeof body?.error === "string" && body.error.length > 0) {
    throw new Error(body.error);
  }

  throw new Error("登録に失敗しました");
}

export async function updateCurrentUser(
  input: UpdateAccountInput,
): Promise<UpdateAccountResult> {
  const res = await apiFetch(USER_API_PATH, {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: input.email.trim(),
      current_password: input.currentPassword,
    }),
  });

  if (res.ok) {
    const body = (await res.json()) as {
      id: number;
      email: string;
      confirmation_required?: boolean;
    };
    return {
      id: body.id,
      email: body.email,
      confirmationRequired: Boolean(body.confirmation_required),
    };
  }

  const body = await readResponseBody(res);
  if (res.status === 422 && body?.errors) {
    const fieldErrors = mapUpdateAccountValidationErrors(body.errors);
    if (Object.keys(fieldErrors).length > 0) {
      throw new FieldValidationError(fieldErrors);
    }
  }

  if (typeof body?.error === "string" && body.error.length > 0) {
    throw new Error(body.error);
  }

  throw new Error("アカウントの更新に失敗しました");
}

export async function deleteCurrentUser(
  currentPassword: string,
): Promise<void> {
  const res = await apiFetch(USER_API_PATH, {
    method: "DELETE",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      current_password: currentPassword,
    }),
  });

  if (res.ok || res.status === 204) {
    return;
  }

  const body = await readResponseBody(res);
  if (res.status === 422 && body?.errors) {
    const fieldErrors = mapUpdateAccountValidationErrors(body.errors);
    if (Object.keys(fieldErrors).length > 0) {
      throw new FieldValidationError(fieldErrors);
    }
  }

  if (typeof body?.error === "string" && body.error.length > 0) {
    throw new Error(body.error);
  }

  throw new Error("アカウントの削除に失敗しました");
}
