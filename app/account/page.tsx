import { redirect } from "next/navigation";
import { ChangePasswordForm } from "@/components/auth/ChangePasswordForm";
import { DeleteAccountForm } from "@/components/auth/DeleteAccountForm";
import { UpdateAccountForm } from "@/components/auth/UpdateAccountForm";
import { appMainClass, pageTitleClass } from "@/components/layout/appShell";
import {
  isUnauthorizedError,
  readApiClientError,
} from "@/lib/api/errors";
import { fetchSessionUser } from "@/lib/api/sessions.server";
import { RefreshableErrorBanner } from "@/components/shared/ErrorBanner";

export default async function AccountPage() {
  let email: string | null = null;
  let loadError: string | null = null;
  let unauthorized = false;

  try {
    const user = await fetchSessionUser();
    email = user.email;
  } catch (error) {
    unauthorized = isUnauthorizedError(error);
    if (unauthorized) {
      redirect("/login");
    }
    loadError = readApiClientError(
      error,
      "アカウント情報の取得に失敗しました",
    );
  }

  return (
    <main className={`${appMainClass} max-w-md`}>
      <h1 className={pageTitleClass}>アカウント</h1>
      {loadError ? (
        <div className="mt-4">
          <RefreshableErrorBanner
            title="アカウント情報の取得に失敗しました"
            message={loadError}
            unauthorized={unauthorized}
          />
        </div>
      ) : (
        <div className="mt-4 flex flex-col gap-6">
          <UpdateAccountForm initialEmail={email!} />
          <ChangePasswordForm />
          <DeleteAccountForm />
        </div>
      )}
    </main>
  );
}
