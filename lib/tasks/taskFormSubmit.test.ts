import { describe, expect, it } from "vitest";
import { FieldValidationError } from "@/lib/api/fieldValidationError";
import {
  prepareTaskFormValues,
  taskSubmitErrorState,
} from "@/lib/tasks/taskFormSubmit";
import type { TaskFormValues } from "@/lib/tasks/validateTaskForm";

const baseValues: TaskFormValues = {
  title: "買い物",
  description: "",
  status: "todo",
  priority: "medium",
  dueDate: "",
  tags: ["home"],
  tagDraft: "urgent",
  projectId: "",
};

describe("prepareTaskFormValues", () => {
  it("merges tagDraft into tags and clears the draft", () => {
    expect(prepareTaskFormValues(baseValues)).toEqual({
      ...baseValues,
      tags: ["home", "urgent"],
      tagDraft: "",
    });
  });
});

describe("taskSubmitErrorState", () => {
  it("maps field validation errors", () => {
    expect(
      taskSubmitErrorState(
        new FieldValidationError({ title: "タイトルは必須です" }),
        "失敗",
      ),
    ).toEqual({ fieldErrors: { title: "タイトルは必須です" } });
  });

  it("maps other errors to submitError", () => {
    expect(taskSubmitErrorState(new Error("boom"), "失敗")).toEqual({
      submitError: "boom",
    });
  });
});
