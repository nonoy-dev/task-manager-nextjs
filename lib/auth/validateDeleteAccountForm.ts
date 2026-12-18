import { z } from "zod";
import { formErrorsFromZod } from "@/lib/forms/formErrorsFromZod";

export type DeleteAccountFormValues = {
  currentPassword: string;
};

export type DeleteAccountFormErrors = Partial<
  Record<keyof DeleteAccountFormValues, string>
>;

const deleteAccountFormSchema = z.object({
  currentPassword: z.string().refine((value) => value.trim().length > 0, {
    error: "現在のパスワードは必須です",
  }),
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
