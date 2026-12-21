import { z } from "zod";
import { formErrorsFromZod } from "@/lib/forms/formErrorsFromZod";
import {
  emailFieldSchema,
  passwordFieldSchema,
} from "@/lib/auth/authFormFields";

export type SignupFormValues = {
  email: string;
  password: string;
};

export type SignupFormErrors = Partial<Record<keyof SignupFormValues, string>>;

export { PASSWORD_MIN_LENGTH } from "@/lib/auth/authFormFields";

const signupFormSchema = z.object({
  email: emailFieldSchema,
  password: passwordFieldSchema("パスワードは必須です"),
});

export function validateSignupValues(
  values: SignupFormValues,
): SignupFormErrors {
  const result = signupFormSchema.safeParse(values);
  if (result.success) {
    return {};
  }
  return formErrorsFromZod<keyof SignupFormValues>(result.error);
}
