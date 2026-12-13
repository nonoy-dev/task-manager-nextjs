import type { z } from "zod";

type FormErrorsFromZodOptions = {
  remapPath?: (pathKey: string) => string;
};

export function formErrorsFromZod<Keys extends string>(
  error: z.ZodError,
  options?: FormErrorsFromZodOptions,
): Partial<Record<Keys, string>> {
  const errors: Partial<Record<Keys, string>> = {};

  for (const issue of error.issues) {
    const rawKey = issue.path[0];
    if (typeof rawKey !== "string") {
      continue;
    }
    const key = (options?.remapPath?.(rawKey) ?? rawKey) as Keys;
    if (errors[key]) {
      continue;
    }
    errors[key] = issue.message;
  }

  return errors;
}
