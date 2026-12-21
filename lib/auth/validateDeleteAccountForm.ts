import { z } from "zod";
import { formErrorsFromZod } from "@/lib/forms/formErrorsFromZod";
import { currentPasswordFieldSchema } from "@/lib/auth/authFormFields";

export type DeleteAccountFormValues = {
  currentPassword: string;
};

export type DeleteAccountFormErrors = Partial<
  Record<keyof DeleteAccountFormValues, string>
>;

const deleteAccountFormSchema = z.object({
  currentPassword: currentPasswordFieldSchema,
});

export function validateDeleteAccountValues(
  values: DeleteAccountFormValues,
): DeleteAccountFormErrors {
  const result = deleteAccountFormSchema.safeParse(values);
  if (result.success) {
    return {};
  }
  return formErrorsFromZod<keyof DeleteAccountFormValues>(result.error);
}
