"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { FormTextField } from "@/components/shared/form";
import { readApiClientError } from "@/lib/api/errors";
import { isFieldValidationError } from "@/lib/api/fieldValidationError";
import { updateCurrentUser } from "@/lib/api/users.client";
import {
  validateUpdateAccountValues,
  type UpdateAccountFormErrors,
  type UpdateAccountFormValues,
} from "@/lib/auth/validateUpdateAccountForm";

type UpdateAccountFormProps = {
  initialEmail: string;
};

export function UpdateAccountForm({ initialEmail }: UpdateAccountFormProps) {
  const router = useRouter();
  const [values, setValues] = useState<UpdateAccountFormValues>({
    email: initialEmail,
    currentPassword: "",
  });
  const [errors, setErrors] = useState<UpdateAccountFormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);
    setStatusMessage(null);

    const nextErrors = validateUpdateAccountValues(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const result = await updateCurrentUser({
        email: values.email.trim(),
        currentPassword: values.currentPassword,
      });
      if (result.confirmationRequired) {
        router.push("/login?confirm=1");
        router.refresh();
        return;
      }

      setValues({
        email: result.email,
        currentPassword: "",
      });
      setStatusMessage("アカウント情報を更新しました。");
    } catch (error) {
      if (isFieldValidationError(error)) {
        setErrors(error.fieldErrors);
        return;
      }
      setSubmitError(
        readApiClientError(error, "アカウントの更新に失敗しました"),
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
      <h2 className="text-base font-medium">メールアドレス</h2>

      <div className="mt-4 flex flex-col gap-4">
        <FormTextField
          label="メールアドレス"
          type="email"
          name="email"
          autoComplete="email"
          value={values.email}
          error={errors.email}
          onChange={(email) => {
            setValues((prev) => ({ ...prev, email }));
            setErrors((prev) => ({ ...prev, email: undefined }));
            setStatusMessage(null);
          }}
        />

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
            setStatusMessage(null);
          }}
        />

        {submitError && <ErrorBanner message={submitError} />}
        {statusMessage && !submitError && (
          <p className="text-sm text-foreground/70" role="status">
            {statusMessage}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-fit rounded-md bg-foreground px-4 py-2 text-sm text-background disabled:opacity-50"
        >
          {isSubmitting ? "更新中..." : "メールアドレスを更新"}
        </button>
      </div>
    </form>
  );
}
