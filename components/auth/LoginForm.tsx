"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { FormTextField } from "@/components/shared/form";
import { readApiClientError } from "@/lib/api/errors";
import { login } from "@/lib/api/sessions.client";
import {
  validateLoginValues,
  type LoginFormErrors,
  type LoginFormValues,
} from "@/lib/auth/validateLoginForm";

const initialValues: LoginFormValues = {
  email: "",
  password: "",
};

type LoginFormProps = {
  passwordReset?: boolean;
  emailConfirmationRequired?: boolean;
};

export function LoginForm({
  passwordReset = false,
  emailConfirmationRequired = false,
}: LoginFormProps) {
  const router = useRouter();
  const [values, setValues] = useState<LoginFormValues>(initialValues);
  const [errors, setErrors] = useState<LoginFormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);

    const nextErrors = validateLoginValues(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      await login(values.email.trim(), values.password);
      router.push("/");
      router.refresh();
    } catch (error) {
      setSubmitError(readApiClientError(error, "ログインに失敗しました"));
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
      <h1 className="text-lg font-medium">ログイン</h1>

      {passwordReset ? (
        <p className="mt-4 text-sm text-foreground/70" role="status">
          パスワードを再設定しました。新しいパスワードでログインしてください。
        </p>
      ) : null}
      {emailConfirmationRequired ? (
        <p className="mt-4 text-sm text-foreground/70" role="status">
          メールアドレスを更新しました。確認リンクを開いてからログインしてください。開発環境では Rails ログに確認 URL が出ます。
        </p>
      ) : null}

      <div className="mt-4 flex flex-col gap-4">
        <FormTextField
          label="メールアドレス"
          type="email"
          name="email"
          autoComplete="email"
          value={values.email}
          placeholder="demo@example.com"
          error={errors.email}
          onChange={(email) => {
            setValues((prev) => ({ ...prev, email }));
            setErrors((prev) => ({ ...prev, email: undefined }));
          }}
        />

        <FormTextField
          label="パスワード"
          type="password"
          name="password"
          autoComplete="current-password"
          value={values.password}
          error={errors.password}
          onChange={(password) => {
            setValues((prev) => ({ ...prev, password }));
            setErrors((prev) => ({ ...prev, password: undefined }));
          }}
        />

        <p className="text-sm text-foreground/70">
          <Link
            href="/forgot-password"
            className="underline hover:text-foreground"
          >
            パスワードを忘れた場合
          </Link>
        </p>

        {submitError && <ErrorBanner message={submitError} />}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-fit rounded-md bg-foreground px-4 py-2 text-sm text-background disabled:opacity-50"
        >
          {isSubmitting ? "ログイン中..." : "ログイン"}
        </button>

        <p className="text-sm text-foreground/70">
          アカウントがない場合は{" "}
          <Link href="/signup" className="underline hover:text-foreground">
            新規登録
          </Link>
        </p>
      </div>
    </form>
  );
}
