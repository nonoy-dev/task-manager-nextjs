import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import { firstSearchParam } from "@/lib/auth/firstSearchParam";

type ResetPasswordPageProps = {
  searchParams: Promise<{ token?: string | string[] }>;
};

export default async function ResetPasswordPage({
  searchParams,
}: ResetPasswordPageProps) {
  const params = await searchParams;
  const token = firstSearchParam(params.token) ?? null;

  return (
    <main className="mx-auto w-full max-w-md p-4 sm:p-8">
      <ResetPasswordForm token={token} />
    </main>
  );
}
