"use client";

import {
  FormDateField,
  FormSelect,
  FormTextArea,
  FormTextField,
} from "@/components/shared/form";
import { projectSelectOptions } from "@/lib/tasks/projectSelectOptions";
import type { TaskFormField } from "@/lib/tasks/taskFormReducer";
import {
  TASK_PRIORITY_OPTIONS,
  TASK_STATUS_OPTIONS,
} from "@/lib/tasks/taskLabels";
import {
  DESCRIPTION_MAX_LENGTH,
  TITLE_MAX_LENGTH,
  todayDateString,
  type TaskFormErrors,
  type TaskFormValues,
} from "@/lib/tasks/validateTaskForm";
import { TaskTagsField } from "./TaskTagsField";

type TaskFormFieldsProps = {
  values: TaskFormValues;
  errors: TaskFormErrors;
  projects?: readonly { id: number; name: string }[];
  existingTags?: readonly string[];
  onFieldChange: (
    field: TaskFormField,
    value: TaskFormValues[TaskFormField],
  ) => void;
  onTagsChange: (tags: string[], tagDraft: string) => void;
};

export function TaskFormFields({
  values,
  errors,
  projects = [],
  existingTags = [],
  onFieldChange,
  onTagsChange,
}: TaskFormFieldsProps) {
  const projectOptions = projectSelectOptions(projects);

  return (
    <>
      <FormTextField
        label="タイトル"
        value={values.title}
        maxLength={TITLE_MAX_LENGTH}
        error={errors.title}
        onChange={(title) => onFieldChange("title", title)}
      />

      <FormTextArea
        label="説明"
        value={values.description}
        maxLength={DESCRIPTION_MAX_LENGTH}
        error={errors.description}
        onChange={(description) => onFieldChange("description", description)}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <FormSelect
          label="ステータス"
          value={values.status}
          options={TASK_STATUS_OPTIONS}
          onChange={(status) => onFieldChange("status", status)}
        />

        <FormSelect
          label="優先度"
          value={values.priority}
          options={TASK_PRIORITY_OPTIONS}
          onChange={(priority) => onFieldChange("priority", priority)}
        />
      </div>

      <FormDateField
        label="期限"
        value={values.dueDate}
        min={todayDateString()}
        error={errors.dueDate}
        onChange={(dueDate) => onFieldChange("dueDate", dueDate)}
      />

      <FormSelect
        label="プロジェクト"
        value={values.projectId}
        options={projectOptions}
        hint="タスクをまとめる単位です。未分類のままでも保存できます。"
        error={errors.projectId}
        onChange={(projectId) => onFieldChange("projectId", projectId)}
      />

      <TaskTagsField
        tags={values.tags}
        draft={values.tagDraft}
        existingTags={existingTags}
        error={errors.tags}
        onChange={({ tags, draft }) => onTagsChange(tags, draft)}
      />
    </>
  );
}
