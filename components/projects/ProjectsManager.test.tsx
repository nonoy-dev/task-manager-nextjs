// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ProjectsManager } from "./ProjectsManager";
import type { Project } from "@/lib/types/project";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    refresh: vi.fn(),
  }),
}));

const { createProjectMock, updateProjectMock, deleteProjectMock } = vi.hoisted(
  () => ({
    createProjectMock: vi.fn(),
    updateProjectMock: vi.fn(),
    deleteProjectMock: vi.fn(),
  }),
);

vi.mock("@/lib/api/projects.client", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/lib/api/projects.client")>();
  return {
    ...actual,
    createProject: createProjectMock,
    updateProject: updateProjectMock,
    deleteProject: deleteProjectMock,
  };
});

const sampleProject: Project = {
  id: 1,
  name: "Alpha",
  description: "Main work",
  userId: 10,
  openTasksCount: 2,
  createdAt: "2026-07-14T00:00:00.000Z",
  updatedAt: "2026-07-14T00:00:00.000Z",
};

describe("ProjectsManager", () => {
  afterEach(() => {
    cleanup();
    createProjectMock.mockReset();
    updateProjectMock.mockReset();
    deleteProjectMock.mockReset();
    vi.unstubAllGlobals();
  });

  it("shows the empty message when there are no projects", () => {
    render(<ProjectsManager initialProjects={[]} />);

    expect(
      screen.getByText("プロジェクトはまだありません"),
    ).toBeInTheDocument();
  });

  it("lists projects with open task counts", () => {
    render(<ProjectsManager initialProjects={[sampleProject]} />);

    expect(screen.getByText("Alpha")).toBeInTheDocument();
    expect(screen.getByText("Main work")).toBeInTheDocument();
    expect(screen.getByText("未完了 2 件")).toBeInTheDocument();
  });

  it("creates a project from the form", async () => {
    const user = userEvent.setup();
    createProjectMock.mockResolvedValueOnce({
      id: 2,
      name: "Beta",
      description: null,
      user_id: 10,
      open_tasks_count: 0,
      created_at: "2026-07-14T00:00:00.000Z",
      updated_at: "2026-07-14T00:00:00.000Z",
    });

    render(<ProjectsManager initialProjects={[]} />);
    await user.type(screen.getByLabelText("名前"), "Beta");
    await user.click(screen.getByRole("button", { name: "作成" }));

    expect(createProjectMock).toHaveBeenCalledWith({
      name: "Beta",
      description: "",
    });
    expect(screen.getByText("Beta")).toBeInTheDocument();
    expect(screen.getByText("未完了 0 件")).toBeInTheDocument();
  });

  it("deletes a project after confirmation", async () => {
    const user = userEvent.setup();
    vi.stubGlobal("confirm", vi.fn(() => true));

    render(<ProjectsManager initialProjects={[sampleProject]} />);
    await user.click(screen.getByRole("button", { name: "削除" }));

    expect(deleteProjectMock).toHaveBeenCalledWith(1);
    expect(screen.queryByText("Alpha")).not.toBeInTheDocument();
  });

  it("shows the rejection message when delete fails", async () => {
    const user = userEvent.setup();
    vi.stubGlobal("confirm", vi.fn(() => true));
    deleteProjectMock.mockRejectedValueOnce(
      new Error("タスクのプロジェクトを外してから削除してください"),
    );

    render(<ProjectsManager initialProjects={[sampleProject]} />);
    await user.click(screen.getByRole("button", { name: "削除" }));

    expect(
      screen.getByText("タスクのプロジェクトを外してから削除してください"),
    ).toBeInTheDocument();
    expect(screen.getByText("Alpha")).toBeInTheDocument();
  });
});
