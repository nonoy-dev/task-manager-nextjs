import { NETWORK_ERROR_MESSAGE } from "@/lib/api/errors";
import type { SessionUser } from "@/lib/api/sessions.client";
import type { SignupFormErrors } from "@/lib/auth/validateSignupForm";

export type SignupInput = {
  email: string;
  password: string;
};

export class UserFieldValidationError extends Error {
  readonly fieldErrors: SignupFormErrors;

  constructor(fieldErrors: SignupFormErrors) {
    super("UserFieldValidationError");
    this.name = "UserFieldValidationError";
    this.fieldErrors = fieldErrors;
  }
}

export function isUserFieldValidationError(
  error: unknown,
): error is UserFieldValidationError {
  return error instanceof UserFieldValidationError;
}

const USERS_API_PATH = "/api/users";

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

async function readResponseBody(
  res: Response,
): Promise<{ error?: unknown; errors?: unknown } | null> {
  return (await res.json().catch(() => null)) as {
    error?: unknown;
    errors?: unknown;
  } | null;
}

async function withNetworkError(
  promise: Promise<Response>,
): Promise<Response> {
  try {
    return await promise;
  } catch {
    throw new Error(NETWORK_ERROR_MESSAGE);
  }
}

export async function createUser(input: SignupInput): Promise<SessionUser> {
  const res = await withNetworkError(
    fetch(USERS_API_PATH, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        user: {
          email: input.email.trim(),
          password: input.password,
        },
      }),
    }),
  );

  if (res.ok) {
    return (await res.json()) as SessionUser;
  }

  const body = await readResponseBody(res);
  if (res.status === 422 && body?.errors) {
    const fieldErrors = mapUserValidationErrors(body.errors);
    if (Object.keys(fieldErrors).length > 0) {
      throw new UserFieldValidationError(fieldErrors);
    }
  }

  if (typeof body?.error === "string" && body.error.length > 0) {
    throw new Error(body.error);
  }

  throw new Error("登録に失敗しました");
}
