"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import {
  FormTextArea,
  FormTextField,
} from "@/components/shared/form";
import { readApiClientError } from "@/lib/api/errors";
import { isFieldValidationError } from "@/lib/api/fieldValidationError";
import {
  createProject,
  deleteProject,
  updateProject,
  type ProjectFormErrors,
  type ProjectMutationInput,
} from "@/lib/api/projects.client";
import {
  DESCRIPTION_MAX_LENGTH,
  NAME_MAX_LENGTH,
  validateProjectFormValues,
} from "@/lib/projects/validateProjectForm";
import {
  projectFromDto,
  type Project,
} from "@/lib/types/project";

type ProjectsManagerProps = {
  initialProjects: Project[];
};

const emptyForm: ProjectMutationInput = {
  name: "",
  description: "",
};

export function ProjectsManager({ initialProjects }: ProjectsManagerProps) {
  const router = useRouter();
  const [projects, setProjects] = useState(initialProjects);
  const [createValues, setCreateValues] = useState(emptyForm);
  const [createErrors, setCreateErrors] = useState<ProjectFormErrors>({});
  const [createError, setCreateError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editValues, setEditValues] = useState(emptyForm);
  const [editErrors, setEditErrors] = useState<ProjectFormErrors>({});
  const [editError, setEditError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  function startEdit(project: Project) {
    setEditingId(project.id);
    setEditValues({
      name: project.name,
      description: project.description ?? "",
    });
    setEditErrors({});
    setEditError(null);
  }

  function cancelEdit() {
    setEditingId(null);
    setEditValues(emptyForm);
    setEditErrors({});
    setEditError(null);
  }

  async function handleDelete(project: Project) {
    if (!window.confirm(`「${project.name}」を削除しますか？`)) {
      return;
    }

    setDeleteError(null);
    setDeletingId(project.id);
    try {
      await deleteProject(project.id);
      setProjects((prev) => prev.filter((item) => item.id !== project.id));
      router.refresh();
    } catch (error) {
      setDeleteError(
        readApiClientError(error, "プロジェクトの削除に失敗しました"),
      );
    } finally {
      setDeletingId(null);
    }
  }

  async function handleCreate(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateProjectFormValues(createValues);
    if (Object.keys(nextErrors).length > 0) {
      setCreateErrors(nextErrors);
      return;
    }

    setCreateErrors({});
    setCreateError(null);
    setIsCreating(true);
    try {
      const created = projectFromDto(await createProject(createValues));
      setProjects((prev) =>
        [...prev, created].sort((a, b) =>
          a.name === b.name ? a.id - b.id : a.name.localeCompare(b.name, "ja"),
        ),
      );
      setCreateValues(emptyForm);
      router.refresh();
    } catch (error) {
      if (isFieldValidationError(error)) {
        setCreateErrors(error.fieldErrors);
        return;
      }
      setCreateError(
        error instanceof Error ? error.message : "プロジェクトの作成に失敗しました",
      );
    } finally {
      setIsCreating(false);
    }
  }

  async function handleUpdate(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (editingId == null) {
      return;
    }

    const nextErrors = validateProjectFormValues(editValues);
    if (Object.keys(nextErrors).length > 0) {
      setEditErrors(nextErrors);
      return;
    }

    setEditErrors({});
    setEditError(null);
    setIsSaving(true);
    try {
      const updated = projectFromDto(
        await updateProject(editingId, editValues),
      );
      setProjects((prev) =>
        prev
          .map((project) => (project.id === updated.id ? updated : project))
          .sort((a, b) =>
            a.name === b.name ? a.id - b.id : a.name.localeCompare(b.name, "ja"),
          ),
      );
      cancelEdit();
      router.refresh();
    } catch (error) {
      if (isFieldValidationError(error)) {
        setEditErrors(error.fieldErrors);
        return;
      }
      setEditError(
        error instanceof Error ? error.message : "プロジェクトの更新に失敗しました",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="mt-6 space-y-8">
      <section>
        <h2 className="text-lg font-medium">新しいプロジェクト</h2>
        <form onSubmit={handleCreate} className="mt-3 space-y-3">
          <FormTextField
            label="名前"
            value={createValues.name}
            maxLength={NAME_MAX_LENGTH}
            error={createErrors.name}
            onChange={(name) => {
              setCreateValues((prev) => ({ ...prev, name }));
              setCreateErrors((prev) => ({ ...prev, name: undefined }));
            }}
          />
          <FormTextArea
            label="説明"
            value={createValues.description}
            maxLength={DESCRIPTION_MAX_LENGTH}
            error={createErrors.description}
            onChange={(description) => {
              setCreateValues((prev) => ({ ...prev, description }));
              setCreateErrors((prev) => ({ ...prev, description: undefined }));
            }}
          />
          {createError ? <ErrorBanner message={createError} /> : null}
          <button
            type="submit"
            disabled={isCreating}
            className="w-fit rounded-md bg-foreground px-4 py-2 text-sm text-background disabled:opacity-50"
          >
            {isCreating ? "作成中..." : "作成"}
          </button>
        </form>
      </section>

      <section>
        <h2 className="text-lg font-medium">プロジェクト一覧</h2>
        {deleteError ? (
          <div className="mt-3">
            <ErrorBanner message={deleteError} />
          </div>
        ) : null}
        {projects.length === 0 ? (
          <p className="mt-3 text-sm text-foreground/70">
            プロジェクトはまだありません
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-foreground/10 border-y border-foreground/10">
            {projects.map((project) => (
              <li key={project.id} className="py-4">
                {editingId === project.id ? (
                  <form onSubmit={handleUpdate} className="space-y-3">
                    <FormTextField
                      label="名前"
                      value={editValues.name}
                      maxLength={NAME_MAX_LENGTH}
                      error={editErrors.name}
                      onChange={(name) => {
                        setEditValues((prev) => ({ ...prev, name }));
                        setEditErrors((prev) => ({ ...prev, name: undefined }));
                      }}
                    />
                    <FormTextArea
                      label="説明"
                      value={editValues.description}
                      maxLength={DESCRIPTION_MAX_LENGTH}
                      error={editErrors.description}
                      onChange={(description) => {
                        setEditValues((prev) => ({ ...prev, description }));
                        setEditErrors((prev) => ({
                          ...prev,
                          description: undefined,
                        }));
                      }}
                    />
                    {editError ? <ErrorBanner message={editError} /> : null}
                    <div className="flex flex-wrap gap-3">
                      <button
                        type="submit"
                        disabled={isSaving}
                        className="rounded-md bg-foreground px-4 py-2 text-sm text-background disabled:opacity-50"
                      >
                        {isSaving ? "保存中..." : "保存"}
                      </button>
                      <button
                        type="button"
                        onClick={cancelEdit}
                        className="rounded-md border border-foreground/20 px-4 py-2 text-sm"
                      >
                        キャンセル
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="break-words font-medium">{project.name}</p>
                      {project.description ? (
                        <p className="mt-1 break-words text-sm text-foreground/70">
                          {project.description}
                        </p>
                      ) : null}
                      <p className="mt-1 text-sm text-foreground/60">
                        未完了 {project.openTasksCount} 件
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => startEdit(project)}
                        className="rounded-md border border-foreground/20 px-3 py-1.5 text-sm"
                      >
                        編集
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(project)}
                        disabled={deletingId === project.id}
                        className="rounded-md border border-foreground/20 px-3 py-1.5 text-sm disabled:opacity-50"
                      >
                        {deletingId === project.id ? "削除中..." : "削除"}
                      </button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
