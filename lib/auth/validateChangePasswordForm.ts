import { z } from "zod";
import { formErrorsFromZod } from "@/lib/forms/formErrorsFromZod";
import { PASSWORD_MIN_LENGTH } from "@/lib/auth/validateSignupForm";

export type ChangePasswordFormValues = {
  currentPassword: string;
  password: string;
};

export type ChangePasswordFormErrors = Partial<
  Record<keyof ChangePasswordFormValues, string>
>;

const changePasswordFormSchema = z.object({
  currentPassword: z.string().refine((value) => value.trim().length > 0, {
    error: "現在のパスワードは必須です",
  }),
  password: z
    .string()
    .refine((value) => value.trim().length > 0, {
      error: "新しいパスワードは必須です",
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

export function validateChangePasswordValues(
  values: ChangePasswordFormValues,
): ChangePasswordFormErrors {
  const result = changePasswordFormSchema.safeParse(values);
  if (result.success) {
    return {};
  }
  return formErrorsFromZod<keyof ChangePasswordFormValues>(result.error);
}
