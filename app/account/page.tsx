import { appMainClass, pageTitleClass } from "@/components/layout/appShell";
import { ChangePasswordForm } from "@/components/auth/ChangePasswordForm";

export default function AccountPage() {
  return (
    <main className={`${appMainClass} max-w-md`}>
      <h1 className={pageTitleClass}>アカウント</h1>
      <div className="mt-4">
        <ChangePasswordForm />
      </div>
    </main>
  );
}
