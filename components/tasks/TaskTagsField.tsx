"use client";

import { useId, useRef, useState } from "react";
import { fieldClass, labelClass } from "@/components/shared/form";
import { TAGS_MAX_LENGTH } from "@/lib/tasks/validateTaskForm";
import { suggestTags } from "@/lib/tasks/suggestTags";

type TaskTagsValue = {
  tags: string[];
  draft: string;
};

type TaskTagsFieldProps = {
  tags: readonly string[];
  draft: string;
  onChange: (value: TaskTagsValue) => void;
  existingTags?: readonly string[];
  error?: string;
  maxLength?: number;
};

export function TaskTagsField({
  tags,
  draft,
  onChange,
  existingTags = [],
  error,
  maxLength = TAGS_MAX_LENGTH,
}: TaskTagsFieldProps) {
  const errorId = useId();
  const hintId = useId();
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const allowHoverHighlightRef = useRef(false);
  const ignoreDraftRef = useRef<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [listDismissed, setListDismissed] = useState(false);

  const suggestions = listDismissed ? [] : suggestTags(tags, draft, existingTags);
  const highlightedIndex =
    activeIndex >= 0 && activeIndex < suggestions.length ? activeIndex : -1;
  const describedBy = [hintId, error ? errorId : null].filter(Boolean).join(" ");

  function clearSuggestionHighlight() {
    allowHoverHighlightRef.current = false;
    setActiveIndex(-1);
  }

  function emit(nextTags: readonly string[], nextDraft: string) {
    onChange({ tags: [...nextTags], draft: nextDraft });
  }

  function applySuggestion(tag: string) {
    ignoreDraftRef.current = draft;
    emit([...tags, tag], "");
    setListDismissed(true);
    clearSuggestionHighlight();
  }

  function handleDraftChange(nextDraft: string) {
    if (ignoreDraftRef.current !== null) {
      const ignoredDraft = ignoreDraftRef.current;
      ignoreDraftRef.current = null;
      if (nextDraft === ignoredDraft) {
        return;
      }
    }

    setListDismissed(false);
    clearSuggestionHighlight();

    if (!nextDraft.includes(",")) {
      emit(tags, nextDraft);
      return;
    }

    const parts = nextDraft.split(",");
    const trailingDraft = parts.at(-1) ?? "";
    const confirmed = parts
      .slice(0, -1)
      .map((part) => part.trim())
      .filter((part) => part.length > 0);
    emit([...tags, ...confirmed], trailingDraft);
  }

  function removeChip(index: number) {
    clearSuggestionHighlight();
    emit(
      tags.filter((_, i) => i !== index),
      draft,
    );
    inputRef.current?.focus();
  }

  function confirmDraft() {
    const tag = draft.trim();
    if (tag.length === 0) {
      return false;
    }
    ignoreDraftRef.current = draft;
    emit([...tags, tag], "");
    setListDismissed(true);
    clearSuggestionHighlight();
    return true;
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) {
      return;
    }

    if (event.key === "Backspace" && draft.length === 0 && tags.length > 0) {
      event.preventDefault();
      removeChip(tags.length - 1);
      return;
    }

    if (event.key === "ArrowDown" && suggestions.length > 0) {
      event.preventDefault();
      setActiveIndex((index) => {
        const current =
          index >= 0 && index < suggestions.length ? index : -1;
        return current < suggestions.length - 1 ? current + 1 : current;
      });
      return;
    }

    if (event.key === "ArrowUp" && suggestions.length > 0) {
      event.preventDefault();
      setActiveIndex((index) => {
        const current =
          index >= 0 && index < suggestions.length ? index : -1;
        return current >= 0 ? current - 1 : -1;
      });
      return;
    }

    if (event.key === ",") {
      if (confirmDraft()) {
        event.preventDefault();
      }
      return;
    }

    if (event.key === "Enter") {
      if (suggestions.length > 0 && highlightedIndex >= 0) {
        event.preventDefault();
        applySuggestion(suggestions[highlightedIndex]!);
        return;
      }
      if (confirmDraft()) {
        event.preventDefault();
      }
      return;
    }

    if (event.key === "Escape" && suggestions.length > 0) {
      event.preventDefault();
      setListDismissed(true);
      clearSuggestionHighlight();
    }
  }

  return (
    <div>
      <label htmlFor={inputId} className={labelClass}>
        タグ
      </label>
      <div
        className={`${fieldClass(Boolean(error))} flex flex-wrap items-center gap-1.5`}
        onClick={() => inputRef.current?.focus()}
      >
        {tags.map((tag, index) => (
          <span
            key={`${tag}-${index}`}
            className="inline-flex items-center gap-1 rounded-md bg-foreground/10 px-2 py-0.5 text-sm"
          >
            {tag}
            <button
              type="button"
              aria-label={`${tag}を削除`}
              className="text-foreground/60 hover:text-foreground"
              onClick={(event) => {
                event.stopPropagation();
                removeChip(index);
              }}
            >
              ×
            </button>
          </span>
        ))}
        <input
          ref={inputRef}
          id={inputId}
          type="text"
          className="min-w-[8rem] flex-1 border-0 bg-transparent p-0 text-sm outline-none"
          value={draft}
          maxLength={maxLength}
          placeholder={tags.length === 0 ? "work,urgent" : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
          onChange={(event) => handleDraftChange(event.target.value)}
          onKeyDown={handleKeyDown}
          onClick={(event) => event.stopPropagation()}
        />
      </div>
      {suggestions.length > 0 ? (
        <ul
          className="mt-1 rounded-md border border-foreground/15 bg-background"
          onMouseMove={() => {
            allowHoverHighlightRef.current = true;
          }}
        >
          {suggestions.map((tag, index) => {
            const selected = index === highlightedIndex;
            return (
              <li key={tag}>
                <button
                  type="button"
                  tabIndex={-1}
                  className={
                    selected
                      ? "w-full cursor-pointer bg-foreground/10 px-3 py-1.5 text-left text-sm"
                      : "w-full cursor-pointer px-3 py-1.5 text-left text-sm hover:bg-foreground/5"
                  }
                  onMouseDown={(event) => {
                    event.preventDefault();
                    applySuggestion(tag);
                  }}
                  onMouseEnter={() => {
                    if (!allowHoverHighlightRef.current) {
                      return;
                    }
                    setActiveIndex(index);
                  }}
                >
                  {tag}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
      <p id={hintId} className="mt-1 text-sm text-foreground/60">
        カンマまたは Enter で追加。↑↓で候補
      </p>
      {error ? (
        <p id={errorId} className="mt-1 text-sm text-red-600">
          {error}
        </p>
      ) : null}
    </div>
  );
}
