"use client";

import { useState } from "react";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { FormTextField } from "@/components/shared/form";
import { readApiClientError } from "@/lib/api/errors";
import { isFieldValidationError } from "@/lib/api/fieldValidationError";
import { changePassword } from "@/lib/api/password.client";
import {
  validateChangePasswordValues,
  type ChangePasswordFormErrors,
  type ChangePasswordFormValues,
} from "@/lib/auth/validateChangePasswordForm";

const initialValues: ChangePasswordFormValues = {
  currentPassword: "",
  password: "",
};

export function ChangePasswordForm() {
  const [values, setValues] = useState<ChangePasswordFormValues>(initialValues);
  const [errors, setErrors] = useState<ChangePasswordFormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isChanged, setIsChanged] = useState(false);

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);

    const nextErrors = validateChangePasswordValues(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      await changePassword({
        currentPassword: values.currentPassword,
        password: values.password,
      });
      setValues(initialValues);
      setIsChanged(true);
    } catch (error) {
      if (isFieldValidationError(error)) {
        setErrors(error.fieldErrors);
        return;
      }
      setSubmitError(
        readApiClientError(error, "パスワードの変更に失敗しました"),
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      className="rounded-lg border border-foreground/10 p-4"
      noValidate
      onSubmit={handleSubmit}
    >
      <h2 className="text-base font-medium">パスワード変更</h2>

      <div className="mt-4 flex flex-col gap-4">
        <FormTextField
          label="現在のパスワード"
          type="password"
          name="currentPassword"
          autoComplete="current-password"
          value={values.currentPassword}
          error={errors.currentPassword}
          onChange={(currentPassword) => {
            setValues((prev) => ({ ...prev, currentPassword }));
            setErrors((prev) => ({ ...prev, currentPassword: undefined }));
            setIsChanged(false);
          }}
        />

        <FormTextField
          label="新しいパスワード"
          type="password"
          name="password"
          autoComplete="new-password"
          value={values.password}
          error={errors.password}
          onChange={(password) => {
            setValues((prev) => ({ ...prev, password }));
            setErrors((prev) => ({ ...prev, password: undefined }));
            setIsChanged(false);
          }}
        />

        {submitError && <ErrorBanner message={submitError} />}
        {isChanged && !submitError && (
          <p className="text-sm text-foreground/70" role="status">
            パスワードを変更しました。
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-fit rounded-md bg-foreground px-4 py-2 text-sm text-background disabled:opacity-50"
        >
          {isSubmitting ? "更新中..." : "パスワードを更新"}
        </button>
      </div>
    </form>
  );
}
