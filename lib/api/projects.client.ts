import { NETWORK_ERROR_MESSAGE, UNAUTHORIZED_MESSAGE } from "@/lib/api/errors";
import type { ProjectFormErrors } from "@/lib/projects/validateProjectForm";
import {
  parseProjectDto,
  type ProjectDto,
} from "@/lib/types/project";

export type ProjectMutationInput = {
  name: string;
  description: string;
};

export type { ProjectFormErrors };

export class ProjectFieldValidationError extends Error {
  readonly fieldErrors: ProjectFormErrors;

  constructor(fieldErrors: ProjectFormErrors) {
    super("ProjectFieldValidationError");
    this.name = "ProjectFieldValidationError";
    this.fieldErrors = fieldErrors;
  }
}

export function isProjectFieldValidationError(
  error: unknown,
): error is ProjectFieldValidationError {
  return error instanceof ProjectFieldValidationError;
}

const PROJECTS_API_PATH = "/api/projects";

export function projectMutationBody(input: ProjectMutationInput) {
  return {
    project: {
      name: input.name.trim(),
      description: input.description.trim() || null,
    },
  };
}

async function readResponseBody(
  res: Response,
): Promise<{ error?: unknown; errors?: unknown } | null> {
  return (await res.json().catch(() => null)) as {
    error?: unknown;
    errors?: unknown;
  } | null;
}

function mapProjectValidationErrors(errors: unknown): ProjectFormErrors {
  if (!errors || typeof errors !== "object" || Array.isArray(errors)) {
    return {};
  }

  const fieldErrors: ProjectFormErrors = {};
  for (const [key, messages] of Object.entries(errors)) {
    if (key !== "name" && key !== "description") {
      continue;
    }
    const message = Array.isArray(messages) ? messages[0] : messages;
    if (typeof message === "string" && message.length > 0) {
      fieldErrors[key] = message;
    }
  }
  return fieldErrors;
}

async function throwProjectMutationError(
  res: Response,
  fallback: string,
): Promise<never> {
  if (res.status === 401) {
    throw new Error(UNAUTHORIZED_MESSAGE);
  }

  const body = await readResponseBody(res);
  if (res.status === 422 && body?.errors) {
    const fieldErrors = mapProjectValidationErrors(body.errors);
    if (Object.keys(fieldErrors).length > 0) {
      throw new ProjectFieldValidationError(fieldErrors);
    }
  }

  if (typeof body?.error === "string" && body.error.length > 0) {
    throw new Error(body.error);
  }

  throw new Error(fallback);
}

async function withNetworkError(
  promise: Promise<Response>,
): Promise<Response> {
  try {
    return await promise;
  } catch {
    throw new Error(NETWORK_ERROR_MESSAGE);
  }
}

export async function createProject(
  input: ProjectMutationInput,
): Promise<ProjectDto> {
  const res = await withNetworkError(
    fetch(PROJECTS_API_PATH, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(projectMutationBody(input)),
    }),
  );

  if (!res.ok) {
    await throwProjectMutationError(res, "プロジェクトの作成に失敗しました");
  }

  return parseProjectDto(await res.json());
}

export async function updateProject(
  id: number,
  input: ProjectMutationInput,
): Promise<ProjectDto> {
  const res = await withNetworkError(
    fetch(`${PROJECTS_API_PATH}/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(projectMutationBody(input)),
    }),
  );

  if (!res.ok) {
    await throwProjectMutationError(res, "プロジェクトの更新に失敗しました");
  }

  return parseProjectDto(await res.json());
}

export async function deleteProject(id: number): Promise<void> {
  const res = await withNetworkError(
    fetch(`${PROJECTS_API_PATH}/${id}`, {
      method: "DELETE",
    }),
  );

  if (!res.ok) {
    await throwProjectMutationError(res, "プロジェクトの削除に失敗しました");
  }
}
