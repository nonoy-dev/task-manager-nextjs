"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { FormTextField } from "@/components/shared/form";
import { readApiClientError } from "@/lib/api/errors";
import { isFieldValidationError } from "@/lib/api/fieldValidationError";
import { deleteCurrentUser } from "@/lib/api/users.client";
import {
  validateDeleteAccountValues,
  type DeleteAccountFormErrors,
  type DeleteAccountFormValues,
} from "@/lib/auth/validateDeleteAccountForm";

const initialValues: DeleteAccountFormValues = {
  currentPassword: "",
};

export function DeleteAccountForm() {
  const router = useRouter();
  const [values, setValues] = useState<DeleteAccountFormValues>(initialValues);
  const [errors, setErrors] = useState<DeleteAccountFormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);

    const nextErrors = validateDeleteAccountValues(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      await deleteCurrentUser(values.currentPassword);
      router.push("/login");
      router.refresh();
    } catch (error) {
      if (isFieldValidationError(error)) {
        setErrors(error.fieldErrors);
        return;
      }
      setSubmitError(
        readApiClientError(error, "アカウントの削除に失敗しました"),
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      className="rounded-lg border border-red-700/30 p-4"
      noValidate
      onSubmit={handleSubmit}
    >
      <h2 className="text-base font-medium text-red-800">
        アカウント削除
      </h2>
      <p className="mt-2 text-sm text-foreground/70">
        削除すると、タスク・プロジェクト・タグなどのデータもすべて消えます。この操作は元に戻せません。
      </p>

      <div className="mt-4 flex flex-col gap-4">
        <FormTextField
          label="現在のパスワード"
          type="password"
          name="deleteCurrentPassword"
          autoComplete="current-password"
          value={values.currentPassword}
          error={errors.currentPassword}
          onChange={(currentPassword) => {
            setValues((prev) => ({ ...prev, currentPassword }));
            setErrors((prev) => ({ ...prev, currentPassword: undefined }));
          }}
        />

        {submitError && <ErrorBanner message={submitError} />}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-fit rounded-md border border-red-700/40 bg-red-700 px-4 py-2 text-sm text-white disabled:opacity-50"
        >
          {isSubmitting ? "削除中..." : "アカウントを削除"}
        </button>
      </div>
    </form>
  );
}
