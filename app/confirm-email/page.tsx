import { ConfirmEmailClient } from "@/components/auth/ConfirmEmailClient";

type ConfirmEmailPageProps = {
  searchParams: Promise<{ token?: string | string[] }>;
};

export default async function ConfirmEmailPage({
  searchParams,
}: ConfirmEmailPageProps) {
  const params = await searchParams;
  const rawToken = params.token;
  const token =
    typeof rawToken === "string" && rawToken.length > 0 ? rawToken : null;

  return (
    <main className="mx-auto w-full max-w-md p-4 sm:p-8">
      <ConfirmEmailClient token={token} />
    </main>
  );
}
