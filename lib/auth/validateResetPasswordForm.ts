import { z } from "zod";
import { formErrorsFromZod } from "@/lib/forms/formErrorsFromZod";
import { passwordFieldSchema } from "@/lib/auth/authFormFields";

export type ResetPasswordFormValues = {
  password: string;
};

export type ResetPasswordFormErrors = Partial<
  Record<keyof ResetPasswordFormValues, string>
>;

const resetPasswordFormSchema = z.object({
  password: passwordFieldSchema("パスワードは必須です"),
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
