import { describe, expect, it } from "vitest";
import { normalizeTagList, suggestTags } from "./suggestTags";

describe("suggestTags", () => {
  const existing = ["work", "urgent", "personal", "仕事"];

  it("returns prefix matches for the draft", () => {
    expect(suggestTags([], "wo", existing)).toEqual(["work"]);
    expect(suggestTags(["a"], "ur", existing)).toEqual(["urgent"]);
  });

  it("matches Japanese prefixes", () => {
    expect(suggestTags([], "仕", existing)).toEqual(["仕事"]);
  });

  it("returns no suggestions when the draft is blank", () => {
    expect(suggestTags([], "", existing)).toEqual([]);
    expect(suggestTags(["work"], "  ", existing)).toEqual([]);
  });

  it("excludes tags already confirmed", () => {
    expect(suggestTags(["work"], "w", existing)).toEqual([]);
  });

  it("preserves existing order and limits to five", () => {
    const many = ["aa", "ab", "ac", "ad", "ae", "af"];
    expect(suggestTags([], "a", many)).toEqual(["aa", "ab", "ac", "ad", "ae"]);
  });

  it("matches prefixes case-insensitively", () => {
    expect(suggestTags([], "W", existing)).toEqual(["work"]);
    expect(suggestTags(["WORK"], "u", existing)).toEqual(["urgent"]);
  });

  it("treats confirmed tags as used case-insensitively", () => {
    expect(suggestTags(["Work"], "w", existing)).toEqual([]);
  });

  it("hides a tag that already exactly matches the draft", () => {
    expect(suggestTags([], "work", existing)).toEqual([]);
    expect(suggestTags([], "WORK", existing)).toEqual([]);
    expect(suggestTags(["a"], "urgent", existing)).toEqual([]);
  });
});

describe("normalizeTagList", () => {
  it("trims and lowercases tags", () => {
    expect(normalizeTagList([" work ", "Urgent"])).toEqual(["work", "urgent"]);
  });

  it("removes duplicates while preserving first-seen order", () => {
    expect(normalizeTagList(["work", "urgent", "work"])).toEqual([
      "work",
      "urgent",
    ]);
  });

  it("treats case variants as duplicates", () => {
    expect(normalizeTagList(["Work", "URGENT", "work"])).toEqual([
      "work",
      "urgent",
    ]);
  });

  it("drops blank tags", () => {
    expect(normalizeTagList(["work", " ", "", "urgent"])).toEqual([
      "work",
      "urgent",
    ]);
  });

  it("returns an empty list when nothing remains", () => {
    expect(normalizeTagList([" ", ""])).toEqual([]);
  });
});
