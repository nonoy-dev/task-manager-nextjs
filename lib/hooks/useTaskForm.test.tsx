// @vitest-environment jsdom

import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { FieldValidationError } from "@/lib/api/fieldValidationError";
import { useTaskForm } from "@/lib/hooks/useTaskForm";
import type { TaskFormValues } from "@/lib/tasks/validateTaskForm";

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

describe("useTaskForm", () => {
  it("shows a title error when submit values are invalid", async () => {
    const submit = vi.fn();
    const { result } = renderHook(() => useTaskForm(initialValues));

    await act(async () => {
      await result.current.submitForm({
        submit,
        fallbackError: "タスクの作成に失敗しました",
        onSuccess: vi.fn(),
      });
    });

    expect(result.current.errors.title).toBe("タイトルは必須です");
    expect(submit).not.toHaveBeenCalled();
  });

  it("maps API field errors after a failed submit", async () => {
    const submit = vi.fn().mockRejectedValue(
      new FieldValidationError({
        title: "タイトルは50文字以内で入力してください",
      }),
    );
    const { result } = renderHook(() => useTaskForm(initialValues));

    act(() => {
      result.current.setField("title", "買い物");
    });

    await act(async () => {
      await result.current.submitForm({
        submit,
        fallbackError: "タスクの作成に失敗しました",
        onSuccess: vi.fn(),
      });
    });

    expect(result.current.errors.title).toBe(
      "タイトルは50文字以内で入力してください",
    );
    expect(result.current.submitError).toBeNull();
    expect(result.current.isSubmitting).toBe(false);
  });
});
