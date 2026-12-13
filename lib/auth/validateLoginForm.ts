import { z } from "zod";
import { formErrorsFromZod } from "@/lib/forms/formErrorsFromZod";

export type LoginFormValues = {
  email: string;
  password: string;
};

export type LoginFormErrors = Partial<Record<keyof LoginFormValues, string>>;

const loginFormSchema = z.object({
  email: z.string().refine((value) => value.trim().length > 0, {
    error: "メールアドレスは必須です",
  }),
  password: z.string().refine((value) => value.trim().length > 0, {
    error: "パスワードは必須です",
  }),

});

export function validateLoginValues(
  values: LoginFormValues,
): LoginFormErrors {
  const result = loginFormSchema.safeParse(values);
  if (result.success) {
    return {};
  }
  return formErrorsFromZod<keyof LoginFormValues>(result.error);
}
