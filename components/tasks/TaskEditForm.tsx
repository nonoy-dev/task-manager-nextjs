"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { updateTask } from "@/lib/api/tasks.client";
import { useTaskForm } from "@/lib/hooks/useTaskForm";
import { valuesFromTask } from "@/lib/tasks/valuesFromTask";
import type { Task } from "@/lib/types/task";
import { TaskFormFields } from "./TaskFormFields";

type TaskEditFormProps = {
  task: Task;
  projects?: readonly { id: number; name: string }[];
  existingTags?: readonly string[];
};

export function TaskEditForm({
  task,
  projects = [],
  existingTags = [],
}: TaskEditFormProps) {
  const router = useRouter();
  const {
    values,
    errors,
    submitError,
    isSubmitting,
    setField,
    setTags,
    submitForm,
  } = useTaskForm({
    ...valuesFromTask(task),
    tagDraft: "",
  });

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    await submitForm({
      submit: (nextValues) => updateTask(task.id, nextValues),
      fallbackError: "タスクの更新に失敗しました",
      validateOptions: { allowPastDueDate: true },
      onSuccess: () => {
        router.push("/");
      },
    });
  }

  return (
    <form
      className="mt-4 rounded-lg border border-foreground/10 p-4"
      noValidate
      onSubmit={handleSubmit}
    >
      <div className="flex flex-col gap-4">
        <TaskFormFields
          values={values}
          errors={errors}
          projects={projects}
          existingTags={existingTags}
          onFieldChange={setField}
          onTagsChange={setTags}
        />

        {submitError && <ErrorBanner message={submitError} />}

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-fit rounded-md bg-foreground px-4 py-2 text-sm text-background disabled:opacity-50"
          >
            {isSubmitting ? "更新中..." : "更新"}
          </button>
          <Link
            href="/"
            className="inline-flex items-center rounded-md border border-foreground/20 px-4 py-2 text-sm hover:bg-foreground/5"
          >
            キャンセル
          </Link>
        </div>
      </div>
    </form>
  );
}
