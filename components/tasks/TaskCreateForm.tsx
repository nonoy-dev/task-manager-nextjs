"use client";

import { useRouter } from "next/navigation";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { createTask } from "@/lib/api/tasks.client";
import { useTaskForm } from "@/lib/hooks/useTaskForm";
import type { TaskFormValues } from "@/lib/tasks/validateTaskForm";
import { TaskFormFields } from "./TaskFormFields";

const initialValues: TaskFormValues = {
  title: "",
  description: "",
  status: "todo",
  priority: "medium",
  dueDate: "",
  tags: [],
  tagDraft: "",
  projectId: "",
};

type TaskCreateFormProps = {
  projects?: readonly { id: number; name: string }[];
  existingTags?: readonly string[];
  onCreated: () => void;
  onCancel: () => void;
};

export function TaskCreateForm({
  projects = [],
  existingTags = [],
  onCreated,
  onCancel,
}: TaskCreateFormProps) {
  const router = useRouter();
  const {
    values,
    errors,
    submitError,
    isSubmitting,
    setField,
    setTags,
    reset,
    submitForm,
  } = useTaskForm(initialValues);

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    await submitForm({
      submit: createTask,
      fallbackError: "タスクの作成に失敗しました",
      onSuccess: () => {
        reset();
        onCreated();
        router.refresh();
      },
    });
  }

  return (
    <form className="flex flex-col" noValidate onSubmit={handleSubmit}>
      <h2 className="text-lg font-medium">タスク作成</h2>

      <div className="mt-4 flex flex-col gap-4">
        <TaskFormFields
          values={values}
          errors={errors}
          projects={projects}
          existingTags={existingTags}
          onFieldChange={setField}
          onTagsChange={setTags}
        />

        {submitError && <ErrorBanner message={submitError} />}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-fit rounded-md bg-foreground px-4 py-2 text-sm text-background disabled:opacity-50"
          >
            {isSubmitting ? "作成中..." : "作成"}
          </button>
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="text-sm text-foreground/70 underline-offset-2 hover:underline disabled:opacity-50"
          >
            キャンセル
          </button>
        </div>
      </div>
    </form>
  );
}
