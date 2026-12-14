import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";

type ResetPasswordPageProps = {
  searchParams: Promise<{ token?: string | string[] }>;
};

export default async function ResetPasswordPage({
  searchParams,
}: ResetPasswordPageProps) {
  const params = await searchParams;
  const rawToken = params.token;
  const token =
    typeof rawToken === "string" && rawToken.length > 0 ? rawToken : null;

  return (
    <main className="mx-auto w-full max-w-md p-4 sm:p-8">
      <ResetPasswordForm token={token} />
    </main>
  );
}
