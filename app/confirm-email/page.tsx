import { ConfirmEmailClient } from "@/components/auth/ConfirmEmailClient";
import { firstSearchParam } from "@/lib/auth/firstSearchParam";

type ConfirmEmailPageProps = {
  searchParams: Promise<{ token?: string | string[] }>;
};

export default async function ConfirmEmailPage({
  searchParams,
}: ConfirmEmailPageProps) {
  const params = await searchParams;
  const token = firstSearchParam(params.token) ?? null;

  return (
    <main className="mx-auto w-full max-w-md p-4 sm:p-8">
      <ConfirmEmailClient token={token} />
    </main>
  );
}
