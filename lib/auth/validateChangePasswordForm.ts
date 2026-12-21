import { z } from "zod";
import { formErrorsFromZod } from "@/lib/forms/formErrorsFromZod";
import {
  currentPasswordFieldSchema,
  passwordFieldSchema,
} from "@/lib/auth/authFormFields";

export type ChangePasswordFormValues = {
  currentPassword: string;
  password: string;
};

export type ChangePasswordFormErrors = Partial<
  Record<keyof ChangePasswordFormValues, string>
>;

const changePasswordFormSchema = z.object({
  currentPassword: currentPasswordFieldSchema,
  password: passwordFieldSchema("新しいパスワードは必須です"),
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
