import { z } from "zod";
import { formErrorsFromZod } from "@/lib/forms/formErrorsFromZod";
import { PASSWORD_MIN_LENGTH } from "@/lib/auth/validateSignupForm";

export type ResetPasswordFormValues = {
  password: string;
};

export type ResetPasswordFormErrors = Partial<
  Record<keyof ResetPasswordFormValues, string>
>;

const resetPasswordFormSchema = z.object({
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

export function validateResetPasswordValues(
  values: ResetPasswordFormValues,
): ResetPasswordFormErrors {
  const result = resetPasswordFormSchema.safeParse(values);
  if (result.success) {
    return {};
  }
  return formErrorsFromZod<keyof ResetPasswordFormValues>(result.error);
}
