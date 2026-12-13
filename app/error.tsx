"use client";

import Link from "next/link";
import { useEffect } from "react";
import { appMainClass } from "@/components/layout/appShell";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { SERVER_ERROR_MESSAGE } from "@/lib/api/errors";

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className={appMainClass}>
      <ErrorBanner
        title="ページの表示に失敗しました"
        message={SERVER_ERROR_MESSAGE}
        onRetry={() => retry()}
      />
      <Link
        href="/"
        className="mt-4 inline-block text-sm text-foreground/70 hover:text-foreground hover:underline"
      >
        ← 一覧に戻る
      </Link>
    </main>
  );
}
