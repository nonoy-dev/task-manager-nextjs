"use client";

import { useReducer } from "react";
import {
  prepareTaskFormValues,
  taskSubmitErrorState,
} from "@/lib/tasks/taskFormSubmit";
import {
  initialTaskFormState,
  taskFormReducer,
  type TaskFormField,
} from "@/lib/tasks/taskFormReducer";
import {
  validateFormValues,
  type TaskFormValues,
  type ValidateFormOptions,
} from "@/lib/tasks/validateTaskForm";

type SubmitTaskFormOptions = {
  submit: (values: TaskFormValues) => Promise<unknown>;
  fallbackError: string;
  onSuccess: () => void;
  validateOptions?: ValidateFormOptions;
};

export function useTaskForm(initialValues: TaskFormValues) {
  const [state, dispatch] = useReducer(
    taskFormReducer,
    initialValues,
    initialTaskFormState,
  );

  function setField(field: TaskFormField, value: TaskFormValues[TaskFormField]) {
    dispatch({ type: "setField", field, value });
  }

  function setTags(tags: string[], tagDraft: string) {
    dispatch({ type: "setTags", tags, tagDraft });
  }

  function reset() {
    dispatch({ type: "reset", values: initialValues });
  }

  async function submitForm({
    submit,
    fallbackError,
    onSuccess,
    validateOptions,
  }: SubmitTaskFormOptions) {
    const nextValues = prepareTaskFormValues(state.values);
    dispatch({ type: "setValues", values: nextValues });

    const nextErrors = validateFormValues(nextValues, validateOptions);
    if (Object.keys(nextErrors).length > 0) {
      dispatch({ type: "setErrors", errors: nextErrors });
      return;
    }

    dispatch({ type: "startSubmit" });

    try {
      await submit(nextValues);
      onSuccess();
    } catch (error) {
      const submitState = taskSubmitErrorState(error, fallbackError);
      if (submitState.fieldErrors) {
        dispatch({ type: "submitFailed", errors: submitState.fieldErrors });
        return;
      }
      dispatch({
        type: "submitFailed",
        submitError: submitState.submitError ?? null,
      });
    } finally {
      dispatch({ type: "finishSubmit" });
    }
  }

  return {
    values: state.values,
    errors: state.errors,
    submitError: state.submitError,
    isSubmitting: state.isSubmitting,
    setField,
    setTags,
    reset,
    submitForm,
  };
}
