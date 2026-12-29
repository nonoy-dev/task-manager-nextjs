import { describe, expect, it } from "vitest";
import {
  initialTaskFormState,
  taskFormReducer,
} from "@/lib/tasks/taskFormReducer";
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

describe("taskFormReducer", () => {
  it("updates a field and clears that field error", () => {
    const withError = {
      ...initialTaskFormState(initialValues),
      errors: { title: "タイトルは必須です" },
    };

    const next = taskFormReducer(withError, {
      type: "setField",
      field: "title",
      value: "買い物",
    });

    expect(next.values.title).toBe("買い物");
    expect(next.errors.title).toBeUndefined();
  });

  it("keeps status and priority errors when those fields change", () => {
    const withError = {
      ...initialTaskFormState(initialValues),
      errors: { status: "不正なステータスです" },
    };

    const next = taskFormReducer(withError, {
      type: "setField",
      field: "status",
      value: "done",
    });

    expect(next.values.status).toBe("done");
    expect(next.errors.status).toBe("不正なステータスです");
  });

  it("updates tags and clears the tags error", () => {
    const withError = {
      ...initialTaskFormState(initialValues),
      errors: { tags: "タグは20文字以内で入力してください" },
    };

    const next = taskFormReducer(withError, {
      type: "setTags",
      tags: ["home"],
      tagDraft: "ur",
    });

    expect(next.values.tags).toEqual(["home"]);
    expect(next.values.tagDraft).toBe("ur");
    expect(next.errors.tags).toBeUndefined();
  });

  it("starts submit by clearing errors and submitError", () => {
    const dirty = {
      ...initialTaskFormState(initialValues),
      errors: { title: "タイトルは必須です" },
      submitError: "失敗",
    };

    const next = taskFormReducer(dirty, { type: "startSubmit" });

    expect(next.errors).toEqual({});
    expect(next.submitError).toBeNull();
    expect(next.isSubmitting).toBe(true);
  });

  it("resets to the given values", () => {
    const edited = taskFormReducer(initialTaskFormState(initialValues), {
      type: "setField",
      field: "title",
      value: "買い物",
    });

    const next = taskFormReducer(edited, {
      type: "reset",
      values: initialValues,
    });

    expect(next).toEqual(initialTaskFormState(initialValues));
  });
});
