"use client";

import Link from "next/link";
import { useState } from "react";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { FormTextField } from "@/components/shared/form";
import { readApiClientError } from "@/lib/api/errors";
import { requestPasswordReset } from "@/lib/api/passwordResets.client";
import {
  validateForgotPasswordValues,
  type ForgotPasswordFormErrors,
  type ForgotPasswordFormValues,
} from "@/lib/auth/validateForgotPasswordForm";

const initialValues: ForgotPasswordFormValues = {
  email: "",
};

export function ForgotPasswordForm() {
  const [values, setValues] = useState<ForgotPasswordFormValues>(initialValues);
  const [errors, setErrors] = useState<ForgotPasswordFormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRequested, setIsRequested] = useState(false);

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);

    const nextErrors = validateForgotPasswordValues(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      await requestPasswordReset(values.email.trim());
      setIsRequested(true);
    } catch (error) {
      setSubmitError(
        readApiClientError(error, "再設定メールの送信に失敗しました"),
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isRequested) {
    return (
      <div className="rounded-lg border border-foreground/10 p-4">
        <h1 className="text-lg font-medium">再設定メールを送信しました</h1>
        <p className="mt-4 text-sm text-foreground/70">
          登録があれば受け付けました。開発環境では Rails
          ログに再設定 URL が出ます。そのリンクを開いて新しいパスワードを設定してください。
        </p>
      </div>
    );
  }

  return (
    <form
      className="rounded-lg border border-foreground/10 p-4"
      noValidate
      onSubmit={handleSubmit}
    >
      <h1 className="text-lg font-medium">パスワード再設定</h1>
      <p className="mt-2 text-sm text-foreground/70">
        登録済みのメールアドレスを入力してください。
      </p>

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
          }}
        />

        {submitError && <ErrorBanner message={submitError} />}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-fit rounded-md bg-foreground px-4 py-2 text-sm text-background disabled:opacity-50"
        >
          {isSubmitting ? "送信中..." : "再設定リンクを送る"}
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
