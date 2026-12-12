import { redirect } from "next/navigation";
import { SignupForm } from "@/components/auth/SignupForm";
import { fetchSessionUser } from "@/lib/api/sessions.server";

export default async function SignupPage() {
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
      <SignupForm />
    </main>
  );
}
