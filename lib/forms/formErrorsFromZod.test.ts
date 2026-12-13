import { describe, expect, it } from "vitest";
import { z } from "zod";
import { formErrorsFromZod } from "@/lib/forms/formErrorsFromZod";

describe("formErrorsFromZod", () => {
  it("maps the first path segment to a field error", () => {
    const parsed = z
      .object({ email: z.string().min(1, "メールアドレスは必須です") })
      .safeParse({ email: "" });

    expect(parsed.success).toBe(false);
    if (parsed.success) {
      return;
    }

    expect(formErrorsFromZod<"email">(parsed.error)).toEqual({
      email: "メールアドレスは必須です",
    });
  });

  it("keeps the first message when the same key appears twice", () => {
    const schema = z
      .object({
        password: z.string(),
      })
      .superRefine((value, ctx) => {
        ctx.addIssue({
          code: "custom",
          path: ["password"],
          message: "first",
        });
        ctx.addIssue({
          code: "custom",
          path: ["password"],
          message: "second",
        });
        if (value.password.length === 0) {
          // keep schema happy about unused value in some runners
        }
      });

    const parsed = schema.safeParse({ password: "x" });
    expect(parsed.success).toBe(false);
    if (parsed.success) {
      return;
    }

    expect(formErrorsFromZod<"password">(parsed.error)).toEqual({
      password: "first",
    });
  });

  it("remaps path keys when remapPath is provided", () => {
    const schema = z.object({
      tagDraft: z.string().min(1, "タグが不正です"),
    });
    const parsed = schema.safeParse({ tagDraft: "" });
    expect(parsed.success).toBe(false);
    if (parsed.success) {
      return;
    }

    expect(
      formErrorsFromZod<"tags">(parsed.error, {
        remapPath: (key) => (key === "tagDraft" ? "tags" : key),
      }),
    ).toEqual({ tags: "タグが不正です" });
  });
});
