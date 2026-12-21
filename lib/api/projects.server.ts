import "server-only";

import { UNAUTHORIZED_MESSAGE } from "@/lib/api/errors";
import { apiFetch } from "@/lib/api/http";
import { sessionCookieHeader } from "@/lib/auth/sessionCookieHeader";
import {
  parseProjectDtos,
  type ProjectDto,
} from "@/lib/types/project";

const PROJECTS_API_PATH = "/api/projects";

function projectsUrl(): string {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3001";
  return `${base}${PROJECTS_API_PATH}`;
}

function fetchProjectsError(status: number): Error {
  if (status === 401 || status === 403) {
    return new Error(UNAUTHORIZED_MESSAGE);
  }
  return new Error(`プロジェクトの取得に失敗しました (${status})`);
}

export async function fetchProjects(): Promise<ProjectDto[]> {
  const res = await apiFetch(projectsUrl(), {
    cache: "no-store",
    headers: await sessionCookieHeader(),
  });

  if (!res.ok) {
    throw fetchProjectsError(res.status);
  }

  return parseProjectDtos(await res.json());
}
