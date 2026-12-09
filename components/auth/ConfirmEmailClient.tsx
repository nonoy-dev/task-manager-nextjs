"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { confirmEmail } from "@/lib/api/emailConfirmations.client";
import { readApiClientError } from "@/lib/api/errors";

type ConfirmEmailClientProps = {
  token: string | null;
};

export function ConfirmEmailClient({ token }: ConfirmEmailClientProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(
    token ? null : "確認リンクが無効です",
  );
  const [isConfirming, setIsConfirming] = useState(Boolean(token));

  useEffect(() => {
    if (!token) {
      return;
    }

    let cancelled = false;

    async function run() {
      try {
        await confirmEmail(token!);
        if (cancelled) {
          return;
        }
        router.push("/");
        router.refresh();
      } catch (err) {
        if (cancelled) {
          return;
        }
        setError(readApiClientError(err, "メール確認に失敗しました"));
        setIsConfirming(false);
      }
    }

    void run();

    return () => {
      cancelled = true;
    };
  }, [token, router]);

  return (
    <div className="rounded-lg border border-foreground/10 p-4">
      <h1 className="text-lg font-medium">メール確認</h1>

      <div className="mt-4 flex flex-col gap-4">
        {isConfirming && !error && (
          <p className="text-sm text-foreground/70">確認しています...</p>
        )}

        {error && (
          <>
            <ErrorBanner message={error} />
            <p className="text-sm text-foreground/70">
              <Link href="/login" className="underline hover:text-foreground">
                ログインへ
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
