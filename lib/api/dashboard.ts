import "server-only";

import {
  SERVER_ERROR_MESSAGE,
  UNAUTHORIZED_MESSAGE,
} from "@/lib/api/errors";
import { apiFetch } from "@/lib/api/http";
import { sessionCookieHeader } from "@/lib/auth/sessionCookieHeader";
import {
  parseDashboardResponse,
  type DashboardResponse,
} from "@/lib/types/task";

const DASHBOARD_API_PATH = "/api/dashboard";

function dashboardUrl(): string {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3001";
  return `${base}${DASHBOARD_API_PATH}`;
}

function fetchDashboardError(status: number): Error {
  if (status === 401 || status === 403) {
    return new Error(UNAUTHORIZED_MESSAGE);
  }
  return new Error(SERVER_ERROR_MESSAGE);
}

export async function fetchDashboard(): Promise<DashboardResponse> {
  const res = await apiFetch(dashboardUrl(), {
    cache: "no-store",
    headers: await sessionCookieHeader(),
  });

  if (!res.ok) {
    throw fetchDashboardError(res.status);
  }

  return parseDashboardResponse(await res.json());
}
