import Link from "next/link";
import { cookies } from "next/headers";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { appShellClass } from "@/components/layout/appShell";
import { AppHeaderNav } from "@/components/layout/AppHeaderNav";
import { SESSION_COOKIE_NAME } from "@/lib/auth/sessionCookie";

export async function AppHeader() {
  const cookieStore = await cookies();
  const isLoggedIn = cookieStore.has(SESSION_COOKIE_NAME);

  return (
    <header className="border-b border-foreground/10">
      <div
        className={`${appShellClass} flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:py-4`}
      >
        <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2">
          <Link href="/" className="shrink-0 text-lg font-semibold">
            Task Manager
          </Link>
          {isLoggedIn ? <AppHeaderNav /> : null}
        </div>
        {isLoggedIn ? (
          <div className="flex shrink-0 flex-wrap items-center gap-3 self-start sm:self-auto">
            <Link
              href="/account"
              className="text-sm text-foreground/70 underline hover:text-foreground"
            >
              アカウント
            </Link>
            <LogoutButton />
          </div>
        ) : null}
      </div>
    </header>
  );
}
