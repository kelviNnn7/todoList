import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import App from "./App";

describe("纸面浮层", () => {
  beforeEach(() => localStorage.clear());

  it("打开新增浮层不篡改背景标题或清单节点", async () => {
    const { container } = render(<App/>);
    await screen.findByText("这一天很清爽");
    const title = container.querySelector<HTMLElement>(".day-anchor h2");
    if (!title) throw new Error("agenda title missing");

    fireEvent.click(screen.getByRole("button", { name: /^新增事项$/ }));
    await screen.findByRole("dialog", { name: "新建事项" });
    expect(container.querySelector(".calendar-title")).not.toHaveClass("overlay-occluded");
    expect(title).not.toHaveClass("overlay-occluded");
    expect(title.textContent).toContain("今天");
    expect(screen.getByLabelText("标题")).toHaveFocus();

    fireEvent.keyDown(window, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "新建事项" })).not.toBeInTheDocument());
    await waitFor(() => expect(container.querySelector(".calendar-title")).not.toHaveClass("overlay-occluded"));
  });
});
