"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import {
  FormDateField,
  FormSelect,
  FormTextArea,
  FormTextField,
} from "@/components/shared/form";
import { readApiClientError } from "@/lib/api/errors";
import { isFieldValidationError } from "@/lib/api/fieldValidationError";
import { createTask } from "@/lib/api/tasks.client";
import { projectSelectOptions } from "@/lib/tasks/projectSelectOptions";
import {
  TASK_PRIORITY_OPTIONS,
  TASK_STATUS_OPTIONS,
} from "@/lib/tasks/taskLabels";
import { normalizeTagList } from "@/lib/tasks/suggestTags";
import {
  DESCRIPTION_MAX_LENGTH,
  TITLE_MAX_LENGTH,
  todayDateString,
  validateFormValues,
  type TaskFormErrors,
  type TaskFormValues,
} from "@/lib/tasks/validateTaskForm";
import { TaskTagsField } from "./TaskTagsField";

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
  const [values, setValues] = useState<TaskFormValues>(initialValues);
  const projectOptions = projectSelectOptions(projects);
  const [errors, setErrors] = useState<TaskFormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextValues = {
      ...values,
      tags: normalizeTagList([...values.tags, values.tagDraft]),
      tagDraft: "",
    };
    setValues(nextValues);

    const nextErrors = validateFormValues(nextValues);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitError(null);
    setIsSubmitting(true);

    try {
      await createTask(nextValues);
      setValues(initialValues);
      onCreated();
      router.refresh();
    } catch (error) {
      if (isFieldValidationError(error)) {
        setErrors(error.fieldErrors);
        return;
      }

      setSubmitError(readApiClientError(error, "タスクの作成に失敗しました"));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="flex flex-col" noValidate onSubmit={handleSubmit}>
      <h2 className="text-lg font-medium">タスク作成</h2>

      <div className="mt-4 flex flex-col gap-4">
        <FormTextField
          label="タイトル"
          value={values.title}
          maxLength={TITLE_MAX_LENGTH}
          error={errors.title}
          onChange={(title) => {
            setValues((prev) => ({ ...prev, title }));
            setErrors((prev) => ({ ...prev, title: undefined }));
          }}
        />

        <FormTextArea
          label="説明"
          value={values.description}
          maxLength={DESCRIPTION_MAX_LENGTH}
          error={errors.description}
          onChange={(description) => {
            setValues((prev) => ({ ...prev, description }));
            setErrors((prev) => ({ ...prev, description: undefined }));
          }}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <FormSelect
            label="ステータス"
            value={values.status}
            options={TASK_STATUS_OPTIONS}
            onChange={(status) =>
              setValues((prev) => ({ ...prev, status }))
            }
          />

          <FormSelect
            label="優先度"
            value={values.priority}
            options={TASK_PRIORITY_OPTIONS}
            onChange={(priority) =>
              setValues((prev) => ({ ...prev, priority }))
            }
          />
        </div>

        <FormDateField
          label="期限"
          value={values.dueDate}
          min={todayDateString()}
          error={errors.dueDate}
          onChange={(dueDate) => {
            setValues((prev) => ({ ...prev, dueDate }));
            setErrors((prev) => ({ ...prev, dueDate: undefined }));
          }}
        />

        <FormSelect
          label="プロジェクト"
          value={values.projectId}
          options={projectOptions}
          hint="タスクをまとめる単位です。未分類のままでも保存できます。"
          error={errors.projectId}
          onChange={(projectId) => {
            setValues((prev) => ({ ...prev, projectId }));
            setErrors((prev) => ({ ...prev, projectId: undefined }));
          }}
        />

        <TaskTagsField
          tags={values.tags}
          draft={values.tagDraft}
          existingTags={existingTags}
          error={errors.tags}
          onChange={({ tags, draft }) => {
            setValues((prev) => ({ ...prev, tags, tagDraft: draft }));
            setErrors((prev) => ({ ...prev, tags: undefined }));
          }}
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
