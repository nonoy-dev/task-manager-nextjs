import type {
  TaskFormErrors,
  TaskFormValues,
} from "@/lib/tasks/validateTaskForm";

export type TaskFormState = {
  values: TaskFormValues;
  errors: TaskFormErrors;
  submitError: string | null;
  isSubmitting: boolean;
};

export type TaskFormField = Exclude<keyof TaskFormValues, "tags" | "tagDraft">;

export type TaskFormAction =
  | {
      type: "setField";
      field: TaskFormField;
      value: TaskFormValues[TaskFormField];
    }
  | { type: "setTags"; tags: string[]; tagDraft: string }
  | { type: "setValues"; values: TaskFormValues }
  | { type: "setErrors"; errors: TaskFormErrors }
  | { type: "startSubmit" }
  | {
      type: "submitFailed";
      errors?: TaskFormErrors;
      submitError?: string | null;
    }
  | { type: "finishSubmit" }
  | { type: "reset"; values: TaskFormValues };

const FIELDS_THAT_CLEAR_ERROR = new Set<TaskFormField>([
  "title",
  "description",
  "dueDate",
  "projectId",
]);

export function initialTaskFormState(values: TaskFormValues): TaskFormState {
  return {
    values,
    errors: {},
    submitError: null,
    isSubmitting: false,
  };
}

export function taskFormReducer(
  state: TaskFormState,
  action: TaskFormAction,
): TaskFormState {
  switch (action.type) {
    case "setField": {
      const errors = FIELDS_THAT_CLEAR_ERROR.has(action.field)
        ? { ...state.errors, [action.field]: undefined }
        : state.errors;

      return {
        ...state,
        values: { ...state.values, [action.field]: action.value },
        errors,
      };
    }
    case "setTags":
      return {
        ...state,
        values: {
          ...state.values,
          tags: action.tags,
          tagDraft: action.tagDraft,
        },
        errors: { ...state.errors, tags: undefined },
      };
    case "setValues":
      return { ...state, values: action.values };
    case "setErrors":
      return { ...state, errors: action.errors };
    case "startSubmit":
      return {
        ...state,
        errors: {},
        submitError: null,
        isSubmitting: true,
      };
    case "submitFailed":
      return {
        ...state,
        errors: action.errors ?? state.errors,
        submitError:
          action.submitError === undefined
            ? state.submitError
            : action.submitError,
      };
    case "finishSubmit":
      return { ...state, isSubmitting: false };
    case "reset":
      return initialTaskFormState(action.values);
    default:
      return state;
  }
}
