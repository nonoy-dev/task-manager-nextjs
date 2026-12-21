import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/LoginForm";
import { fetchSessionUser } from "@/lib/api/sessions.server";
import { firstSearchParam } from "@/lib/auth/firstSearchParam";

type LoginPageProps = {
  searchParams: Promise<{
    reset?: string | string[];
    confirm?: string | string[];
  }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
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

  const params = await searchParams;
  const passwordReset = firstSearchParam(params.reset) === "1";
  const emailConfirmationRequired = firstSearchParam(params.confirm) === "1";

  return (
    <main className="mx-auto w-full max-w-md p-4 sm:p-8">
      <LoginForm
        passwordReset={passwordReset}
        emailConfirmationRequired={emailConfirmationRequired}
      />
    </main>
  );
}
