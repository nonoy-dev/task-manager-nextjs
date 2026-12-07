import { z } from "zod";

export const INVALID_PROJECT_DTO_MESSAGE = "データの形式が不正です";

export const projectDtoSchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string().nullable(),
  user_id: z.number(),
  open_tasks_count: z.number().int().nonnegative(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type ProjectDto = z.infer<typeof projectDtoSchema>;

const projectDtoListSchema = z.array(projectDtoSchema);

export type Project = {
  id: number;
  name: string;
  description: string | null;
  userId: number;
  openTasksCount: number;
  createdAt: string;
  updatedAt: string;
};

export function parseProjectDto(data: unknown): ProjectDto {
  const result = projectDtoSchema.safeParse(data);
  if (!result.success) {
    throw new Error(INVALID_PROJECT_DTO_MESSAGE);
  }
  return result.data;
}

export function parseProjectDtos(data: unknown): ProjectDto[] {
  const result = projectDtoListSchema.safeParse(data);
  if (!result.success) {
    throw new Error(INVALID_PROJECT_DTO_MESSAGE);
  }
  return result.data;
}

export function projectFromDto(dto: ProjectDto): Project {
  return {
    id: dto.id,
    name: dto.name,
    description: dto.description,
    userId: dto.user_id,
    openTasksCount: dto.open_tasks_count,
    createdAt: dto.created_at,
    updatedAt: dto.updated_at,
  };
}

export function projectsFromDto(dtos: ProjectDto[]): Project[] {
  return dtos.map(projectFromDto);
}
