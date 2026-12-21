import { z } from "zod";
import { formErrorsFromZod } from "@/lib/forms/formErrorsFromZod";
import {
  currentPasswordFieldSchema,
  emailFieldSchema,
} from "@/lib/auth/authFormFields";

export type UpdateAccountFormValues = {
  email: string;
  currentPassword: string;
};

export type UpdateAccountFormErrors = Partial<
  Record<keyof UpdateAccountFormValues, string>
>;

const updateAccountFormSchema = z.object({
  email: emailFieldSchema,
  currentPassword: currentPasswordFieldSchema,
});

export function validateUpdateAccountValues(
  values: UpdateAccountFormValues,
): UpdateAccountFormErrors {
  const result = updateAccountFormSchema.safeParse(values);
  if (result.success) {
    return {};
  }
  return formErrorsFromZod<keyof UpdateAccountFormValues>(result.error);
}
