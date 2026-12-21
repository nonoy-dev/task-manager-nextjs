import { z } from "zod";
import { formErrorsFromZod } from "@/lib/forms/formErrorsFromZod";
import { emailFieldSchema } from "@/lib/auth/authFormFields";

export type ForgotPasswordFormValues = {
  email: string;
};

export type ForgotPasswordFormErrors = Partial<
  Record<keyof ForgotPasswordFormValues, string>
>;

const forgotPasswordFormSchema = z.object({
  email: emailFieldSchema,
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
