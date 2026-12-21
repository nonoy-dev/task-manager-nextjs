import { redirect } from "next/navigation";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";
import { fetchSessionUser } from "@/lib/api/sessions.server";

export default async function ForgotPasswordPage() {
  let isAuthenticated = false;

  try {
    await fetchSessionUser();
    isAuthenticated = true;
  } catch {
    isAuthenticated = false;
  }

  if (isAuthenticated) {
    redirect("/");
  }

  return (
    <main className="mx-auto w-full max-w-md p-4 sm:p-8">
      <ForgotPasswordForm />
    </main>
  );
}
