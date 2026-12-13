import { readApiClientError } from "@/lib/api/errors";
import { isFieldValidationError } from "@/lib/api/fieldValidationError";
import { normalizeTagList } from "@/lib/tasks/suggestTags";
import type {
  TaskFormErrors,
  TaskFormValues,
} from "@/lib/tasks/validateTaskForm";

export function prepareTaskFormValues(
  values: TaskFormValues,
): TaskFormValues {
  return {
    ...values,
    tags: normalizeTagList([...values.tags, values.tagDraft]),
    tagDraft: "",
  };
}

export function taskSubmitErrorState(
  error: unknown,
  fallback: string,
): { fieldErrors?: TaskFormErrors; submitError?: string } {
  if (isFieldValidationError(error)) {
    return { fieldErrors: error.fieldErrors };
  }

  return {
    submitError: readApiClientError(error, fallback),
  };
}
