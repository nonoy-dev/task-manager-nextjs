"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useOptimistic, useState, useTransition } from "react";
import { readApiClientError } from "@/lib/api/errors";
import { deleteTask, updateTask } from "@/lib/api/tasks.client";
import {
  classifyDueDateUrgency,
  formatDueDate,
  type DueDateUrgency,
} from "@/lib/tasks/dateUtils";
import { dueDateUrgencyLabel } from "@/lib/tasks/dueDateUrgencyLabels";
import {
  taskPriorityLabel,
  taskStatusLabel,
} from "@/lib/tasks/taskLabels";
import {
  taskListTagHref,
  type TaskListQuery,
} from "@/lib/tasks/taskListQuery";
import { valuesFromTask } from "@/lib/tasks/valuesFromTask";
import type { Task, TaskPriority, TaskStatus } from "@/lib/types/task";

type TaskItemProps = {
  task: Task;
  listQuery?: TaskListQuery;
};

/** Same geometry; shared tone tokens so reds/greens never drift. */
const metaChipBaseClass =
  "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs";

const quietToneClass = "bg-foreground/5 text-foreground/70";
const alertToneClass = "bg-red-600/10 text-red-700";
const todayToneClass = "bg-green-600/10 font-medium text-green-800";

const quietChipClass = `${metaChipBaseClass} ${quietToneClass}`;
const tagChipClass = `${quietChipClass} hover:bg-foreground/10 hover:text-foreground`;
const alertChipClass = `${metaChipBaseClass} ${alertToneClass}`;
const todayChipClass = `${metaChipBaseClass} ${todayToneClass}`;

const PRIORITY_CHIP_CLASS: Record<TaskPriority, string> = {
  high: alertChipClass,
  medium: `${metaChipBaseClass} bg-amber-500/10 text-amber-800`,
  low: quietChipClass,
};

const DUE_DATE_CHIP_CLASS: Record<DueDateUrgency, string> = {
  none: quietChipClass,
  overdue: alertChipClass,
  today: todayChipClass,
  this_week: quietChipClass,
  later: quietChipClass,
};

const DUE_DATE_BADGE_CLASS: Record<
  Extract<DueDateUrgency, "overdue" | "today" | "this_week">,
  string
> = {
  overdue: alertChipClass,
  today: todayChipClass,
  this_week: quietChipClass,
};

function nextStatus(current: TaskStatus): TaskStatus {
  if (current === "todo") return "in_progress";
  if (current === "in_progress") return "done";
  return "todo";
}

export function TaskItem({ task, listQuery = {} }: TaskItemProps) {
  const router = useRouter();
  const dueDate = formatDueDate(task.dueDate);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [isUpdatingStatus, startStatusTransition] = useTransition();
  const [status, setOptimisticStatus] = useOptimistic(
    task.status,
    (_current, next: TaskStatus) => next,
  );
  const next = nextStatus(status);
  const urgency = classifyDueDateUrgency(task.dueDate);
  const showDueDateUrgency = status !== "done";
  const urgencyLabel = showDueDateUrgency
    ? dueDateUrgencyLabel(urgency)
    : null;
  const urgencyBadgeClass =
    showDueDateUrgency &&
    (urgency === "overdue" || urgency === "today" || urgency === "this_week")
      ? DUE_DATE_BADGE_CLASS[urgency]
      : null;
  const dueChipClass = showDueDateUrgency
    ? DUE_DATE_CHIP_CLASS[urgency]
    : DUE_DATE_CHIP_CLASS.later;

  function handleStatusToggle() {
    const target = next;
    setStatusError(null);

    startStatusTransition(async () => {
      setOptimisticStatus(target);
      try {
        await updateTask(task.id, {
          ...valuesFromTask(task),
          status: target,
        });
        router.refresh();
      } catch (error) {
        setStatusError(
          readApiClientError(error, "ステータスの更新に失敗しました"),
        );
      }
    });
  }

  async function handleDelete() {
    if (!window.confirm(`「${task.title}」を削除しますか？`)) {
      return;
    }

    setDeleteError(null);
    setIsDeleting(true);

    try {
      await deleteTask(task.id);
      router.refresh();
    } catch (error) {
      setDeleteError(readApiClientError(error, "タスクの削除に失敗しました"));
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <li className="rounded-lg border border-foreground/10 p-4">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-lg font-medium">{task.title}</h2>
        <span className={`${metaChipBaseClass} bg-foreground/10 text-foreground`}>
          {taskStatusLabel(status)}
        </span>
        {dueDate ? (
          <span className={dueChipClass}>期限: {dueDate}</span>
        ) : null}
        {urgencyLabel && urgencyBadgeClass ? (
          <span className={urgencyBadgeClass}>{urgencyLabel}</span>
        ) : null}
      </div>
      <p className="mt-2 text-sm text-foreground/70">
        {task.description ?? "説明はありません。"}
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <span className={PRIORITY_CHIP_CLASS[task.priority]}>
          優先度: {taskPriorityLabel(task.priority)}
        </span>
        {task.project ? (
          <span className={quietChipClass}>
            プロジェクト: {task.project.name}
          </span>
        ) : null}
        {task.tagList.map((tag, index) => (
          <Link
            key={`${tag}-${index}`}
            href={taskListTagHref(listQuery, tag)}
            className={tagChipClass}
          >
            {tag}
          </Link>
        ))}
      </div>
      {(statusError || deleteError) && (
        <p className="mt-2 text-sm text-red-600">
          {statusError ?? deleteError}
        </p>
      )}
      <div className="mt-4 flex flex-wrap gap-4">
        <button
          type="button"
          disabled={isUpdatingStatus || isDeleting}
          onClick={handleStatusToggle}
          className="text-sm text-foreground/70 hover:text-foreground hover:underline disabled:opacity-50"
        >
          {`${taskStatusLabel(next)}へ`}
        </button>
        <Link
          href={`/tasks/${task.id}/edit`}
          className="text-sm text-foreground/70 hover:text-foreground hover:underline"
        >
          編集
        </Link>
        <button
          type="button"
          disabled={isDeleting || isUpdatingStatus}
          onClick={() => {
            void handleDelete();
          }}
          className="text-sm text-red-600 hover:underline disabled:opacity-50"
        >
          {isDeleting ? "削除中..." : "削除"}
        </button>
      </div>
    </li>
  );
}
