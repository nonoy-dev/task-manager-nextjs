// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import NotFound from "./not-found";

afterEach(() => {
  cleanup();
});

describe("NotFound", () => {
  it("shows a generic missing-page message, not a task-only one", () => {
    render(<NotFound />);

    expect(screen.getByRole("heading", { name: "ページが見つかりません" })).toBeInTheDocument();
    expect(
      screen.getByText(
        "お探しのページは存在しないか、URL が正しくない可能性があります。",
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText(/お探しのタスク/)).not.toBeInTheDocument();
  });
});
