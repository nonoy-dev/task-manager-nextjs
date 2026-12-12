// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SERVER_ERROR_MESSAGE } from "@/lib/api/errors";
import GlobalError from "./global-error";

afterEach(() => {
  cleanup();
});

describe("GlobalError", () => {
  it("shows the shared friendly failure copy and a retry control", () => {
    const retry = vi.fn();

    render(<GlobalError error={new Error("secret boom")} retry={retry} />);

    expect(
      screen.getByText("ページの表示に失敗しました"),
    ).toBeInTheDocument();
    expect(screen.getByText(SERVER_ERROR_MESSAGE)).toBeInTheDocument();
    expect(screen.queryByText("secret boom")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "再試行" })).toBeInTheDocument();
  });
});
