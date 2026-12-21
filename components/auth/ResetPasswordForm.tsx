"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { FormTextField } from "@/components/shared/form";
import { readApiClientError } from "@/lib/api/errors";
import { isFieldValidationError } from "@/lib/api/fieldValidationError";
import { completePasswordReset } from "@/lib/api/passwordResets.client";
import {
  validateResetPasswordValues,
  type ResetPasswordFormErrors,
  type ResetPasswordFormValues,
} from "@/lib/auth/validateResetPasswordForm";

type ResetPasswordFormProps = {
  token: string | null;
};

const initialValues: ResetPasswordFormValues = {
  password: "",
};

export function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const router = useRouter();
  const [values, setValues] = useState<ResetPasswordFormValues>(initialValues);
  const [errors, setErrors] = useState<ResetPasswordFormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(
    token ? null : "再設定リンクが無効です",
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) {
      return;
    }

    setSubmitError(null);

    const nextErrors = validateResetPasswordValues(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      await completePasswordReset({
        token,
        password: values.password,
      });
      router.push("/login?reset=1");
      router.refresh();
    } catch (error) {
      if (isFieldValidationError(error)) {
        setErrors(error.fieldErrors);
        return;
      }
      setSubmitError(
        readApiClientError(error, "パスワードの再設定に失敗しました"),
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!token) {
    return (
      <div className="rounded-lg border border-foreground/10 p-4">
        <h1 className="text-lg font-medium">パスワード再設定</h1>
        <div className="mt-4 flex flex-col gap-4">
          <ErrorBanner message={submitError ?? "再設定リンクが無効です"} />
          <p className="text-sm text-foreground/70">
            <Link href="/forgot-password" className="underline hover:text-foreground">
              再設定をやり直す
            </Link>
          </p>
        </div>
      </div>
    );
  }

  return (
    <form
      className="rounded-lg border border-foreground/10 p-4"
      noValidate
      onSubmit={handleSubmit}
    >
      <h1 className="text-lg font-medium">新しいパスワード</h1>

      <div className="mt-4 flex flex-col gap-4">
        <FormTextField
          label="パスワード"
          type="password"
          name="password"
          autoComplete="new-password"
          value={values.password}
          error={errors.password}
          onChange={(password) => {
            setValues((prev) => ({ ...prev, password }));
            setErrors((prev) => ({ ...prev, password: undefined }));
          }}
        />

        {submitError && <ErrorBanner message={submitError} />}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-fit rounded-md bg-foreground px-4 py-2 text-sm text-background disabled:opacity-50"
        >
          {isSubmitting ? "更新中..." : "パスワードを更新"}
        </button>

        <p className="text-sm text-foreground/70">
          <Link href="/login" className="underline hover:text-foreground">
            ログインへ
          </Link>
        </p>
      </div>
    </form>
  );
}
