import { z } from "zod";

export const PASSWORD_MIN_LENGTH = 8;

const EMAIL_FORMAT = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const emailFieldSchema = z
  .string()
  .refine((value) => value.trim().length > 0, {
    error: "メールアドレスは必須です",
  })
  .refine(
    (value) => value.trim().length === 0 || EMAIL_FORMAT.test(value.trim()),
    {
      error: "メールアドレスの形式が正しくありません",
    },
  );

export function passwordFieldSchema(requiredMessage: string) {
  return z
    .string()
    .refine((value) => value.trim().length > 0, {
      error: requiredMessage,
    })
    .refine(
      (value) =>
        value.trim().length === 0 || value.length >= PASSWORD_MIN_LENGTH,
      {
        error: `パスワードは${PASSWORD_MIN_LENGTH}文字以上で入力してください`,
      },
    )
    .refine(
      (value) =>
        value.trim().length === 0 ||
        value.length < PASSWORD_MIN_LENGTH ||
        (/[A-Za-z]/.test(value) && /\d/.test(value)),
      {
        error: "パスワードは英字と数字を両方含めてください",
      },
    );
}

export const currentPasswordFieldSchema = z
  .string()
  .refine((value) => value.trim().length > 0, {
    error: "現在のパスワードは必須です",
  });
