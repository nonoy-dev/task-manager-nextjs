import { z } from "zod";
import { formErrorsFromZod } from "@/lib/forms/formErrorsFromZod";

export type SignupFormValues = {
  email: string;
  password: string;
};

export type SignupFormErrors = Partial<Record<keyof SignupFormValues, string>>;

export const PASSWORD_MIN_LENGTH = 8;

const EMAIL_FORMAT = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const signupFormSchema = z.object({
  email: z
    .string()
    .refine((value) => value.trim().length > 0, {
      error: "メールアドレスは必須です",
    })
    .refine(
      (value) =>
        value.trim().length === 0 || EMAIL_FORMAT.test(value.trim()),
      {
        error: "メールアドレスの形式が正しくありません",
      },
    ),
  password: z
    .string()
    .refine((value) => value.trim().length > 0, {
      error: "パスワードは必須です",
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
    ),
});

export function validateSignupValues(
  values: SignupFormValues,
): SignupFormErrors {
  const result = signupFormSchema.safeParse(values);
  if (result.success) {
    return {};
  }
  return formErrorsFromZod<keyof SignupFormValues>(result.error);
}
