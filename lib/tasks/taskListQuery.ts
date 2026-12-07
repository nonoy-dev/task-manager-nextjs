import {
  taskPrioritySchema,
  taskStatusSchema,
  type TaskPriority,
  type TaskStatus,
} from "@/lib/types/task";

export const TASK_LIST_SORTS = ["created_at", "due_date"] as const;
export const TASK_LIST_DIRECTIONS = ["asc", "desc"] as const;

export type TaskListSort = (typeof TASK_LIST_SORTS)[number];
export type TaskListDirection = (typeof TASK_LIST_DIRECTIONS)[number];

export type TaskListProjectFilter = number | "none";

export type TaskListQuery = {
  q?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  project?: TaskListProjectFilter;
  tag?: string;
  sort?: TaskListSort;
  direction?: TaskListDirection;
  page?: number;
};

export type TaskListSearchParams = {
  q?: string | string[];
  status?: string | string[];
  priority?: string | string[];
  project?: string | string[];
  tag?: string | string[];
  sort?: string | string[];
  direction?: string | string[];
  page?: string | string[];
};

const QUERY_KEY_ORDER = [
  "q",
  "status",
  "priority",
  "project",
  "tag",
  "sort",
  "direction",
] as const;

function firstParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) {
    return value[0] ?? "";
  }
  return value ?? "";
}

function isTaskListSort(value: string): value is TaskListSort {
  return (TASK_LIST_SORTS as readonly string[]).includes(value);
}

function isTaskListDirection(value: string): value is TaskListDirection {
  return (TASK_LIST_DIRECTIONS as readonly string[]).includes(value);
}

function normalizePage(rawPage: string): number {
  const page = Number.parseInt(rawPage, 10);
  if (!Number.isFinite(page) || page < 1) {
    return 1;
  }
  return page;
}

function normalizeProjectFilter(
  rawProject: string,
): TaskListProjectFilter | undefined {
  if (rawProject === "none") {
    return "none";
  }

  if (!/^\d+$/.test(rawProject)) {
    return undefined;
  }

  const projectId = Number.parseInt(rawProject, 10);
  if (!Number.isFinite(projectId) || projectId < 1) {
    return undefined;
  }

  return projectId;
}

export function parseTaskListQuery(
  params: TaskListSearchParams = {},
): TaskListQuery {
  const query: TaskListQuery = {};

  const q = firstParam(params.q).trim();
  if (q) {
    query.q = q;
  }

  const status = taskStatusSchema.safeParse(firstParam(params.status).trim());
  if (status.success) {
    query.status = status.data;
  }

  const priority = taskPrioritySchema.safeParse(
    firstParam(params.priority).trim(),
  );
  if (priority.success) {
    query.priority = priority.data;
  }

  const project = normalizeProjectFilter(firstParam(params.project).trim());
  if (project != null) {
    query.project = project;
  }

  const tag = firstParam(params.tag).trim();
  if (tag) {
    query.tag = tag;
  }

  const sort = firstParam(params.sort).trim();
  if (isTaskListSort(sort)) {
    query.sort = sort;
  }

  const direction = firstParam(params.direction).trim().toLowerCase();
  if (isTaskListDirection(direction)) {
    query.direction = direction;
  }

  const page = normalizePage(firstParam(params.page).trim());
  if (page > 1) {
    query.page = page;
  }

  return query;
}

export function taskListQuerySearchParams(
  query: TaskListQuery,
): URLSearchParams {
  const search = new URLSearchParams();

  for (const key of QUERY_KEY_ORDER) {
    const value = query[key];
    if (value) {
      search.set(key, String(value));
    }
  }

  if (query.page != null && query.page > 1) {
    search.set("page", String(query.page));
  }

  return search;
}

export function taskListQueryString(query: TaskListQuery): string {
  return taskListQuerySearchParams(query).toString();
}

export function taskListHref(query: TaskListQuery): string {
  const qs = taskListQueryString(query);
  return qs ? `/?${qs}` : "/";
}

export function taskListTagHref(query: TaskListQuery, tag: string): string {
  const nextQuery: TaskListQuery = { ...query, tag };
  delete nextQuery.page;
  return taskListHref(nextQuery);
}

export function taskListHrefWithoutTag(query: TaskListQuery): string {
  const nextQuery: TaskListQuery = { ...query };
  delete nextQuery.tag;
  delete nextQuery.page;
  return taskListHref(nextQuery);
}

export function taskListPageHref(query: TaskListQuery, page: number): string {
  const targetPage = page < 1 ? 1 : page;
  const nextQuery: TaskListQuery = { ...query };

  if (targetPage > 1) {
    nextQuery.page = targetPage;
  } else {
    delete nextQuery.page;
  }

  return taskListHref(nextQuery);
}

export function hasTaskListFilters(query: TaskListQuery): boolean {
  return Boolean(
    query.q || query.status || query.priority || query.project || query.tag,
  );
}
