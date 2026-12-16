import { z } from "zod";
import { formErrorsFromZod } from "@/lib/forms/formErrorsFromZod";

export type UpdateAccountFormValues = {
  email: string;
  currentPassword: string;
};

export type UpdateAccountFormErrors = Partial<
  Record<keyof UpdateAccountFormValues, string>
>;

const EMAIL_FORMAT = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const updateAccountFormSchema = z.object({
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
  currentPassword: z.string().refine((value) => value.trim().length > 0, {
    error: "現在のパスワードは必須です",
  }),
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
