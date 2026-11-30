import type { ProjectMutationInput } from "@/lib/api/projects.client";
import { z } from "zod";

export type ProjectFormValues = ProjectMutationInput;

export type ProjectFormErrors = Partial<
  Record<keyof ProjectFormValues, string>
>;

export const NAME_MAX_LENGTH = 50;
export const DESCRIPTION_MAX_LENGTH = 300;

const projectFormSchema = z.object({
  name: z
    .string()
    .refine((value) => value.trim().length > 0, {
      error: "名前は必須です",
    })
    .refine((value) => value.length <= NAME_MAX_LENGTH, {
      error: `名前は${NAME_MAX_LENGTH}文字以内で入力してください`,
    }),
  description: z.string().refine(
    (value) => value.length <= DESCRIPTION_MAX_LENGTH,
    {
      error: `説明は${DESCRIPTION_MAX_LENGTH}文字以内で入力してください`,
    },
  ),
});

function formErrorsFromZod(error: z.ZodError): ProjectFormErrors {
  const errors: ProjectFormErrors = {};

  for (const issue of error.issues) {
    const key = issue.path[0];
    if (typeof key !== "string" || errors[key as keyof ProjectFormValues]) {
      continue;
    }
    errors[key as keyof ProjectFormValues] = issue.message;
  }

  return errors;
}

export function validateProjectFormValues(
  values: ProjectFormValues,
): ProjectFormErrors {
  const result = projectFormSchema.safeParse(values);
  if (result.success) {
    return {};
  }
  return formErrorsFromZod(result.error);
}
