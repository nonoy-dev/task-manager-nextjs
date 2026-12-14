import { z } from "zod";
import { formErrorsFromZod } from "@/lib/forms/formErrorsFromZod";

export type ForgotPasswordFormValues = {
  email: string;
};

export type ForgotPasswordFormErrors = Partial<
  Record<keyof ForgotPasswordFormValues, string>
>;

const EMAIL_FORMAT = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const forgotPasswordFormSchema = z.object({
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
});

export function validateForgotPasswordValues(
  values: ForgotPasswordFormValues,
): ForgotPasswordFormErrors {
  const result = forgotPasswordFormSchema.safeParse(values);
  if (result.success) {
    return {};
  }
  return formErrorsFromZod<keyof ForgotPasswordFormValues>(result.error);
}
