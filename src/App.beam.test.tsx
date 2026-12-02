import { Profiler } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App";
import { dateKey, weekDays } from "./lib/calendar";

const cells = (container: HTMLElement) => [...container.querySelectorAll<HTMLElement>(".day-cell")];
const pointerEvent = (type: string, relatedTarget: Node | null = null, pointerType = "mouse") => {
  const event = new MouseEvent(type, { bubbles: true, cancelable: true, buttons: 0, relatedTarget });
  Object.defineProperty(event, "pointerType", { value: pointerType });
  return event;
};

describe("日期格指针描边", () => {
  beforeEach(() => localStorage.clear());

  it("鼠标进入当帧产生唯一描边且不触发整 App 重渲染", async () => {
    const renders = vi.fn();
    const { container } = render(
      <Profiler id="app" onRender={renders}><App/></Profiler>,
    );
    await screen.findByText("这一天很清爽");
    renders.mockClear();

    const [first, second] = cells(container);
    expect(first.querySelector(".day-beam")).toBeNull();
    fireEvent.pointerOver(first, { pointerType: "mouse", buttons: 0 });

    expect(first).toHaveClass("beam-active");
    expect(container.querySelectorAll(".day-cell.beam-active")).toHaveLength(1);
    expect(container.querySelectorAll(".day-beam")).toHaveLength(1);
    expect(first.querySelectorAll(".day-beam rect")).toHaveLength(2);
    expect(first.querySelector(".day-beam-static")).toBeInTheDocument();
    expect(first.querySelector(".day-beam-trace")).toBeInTheDocument();
    expect(second.querySelector(".day-beam")).toBeNull();
    expect(renders).not.toHaveBeenCalled();

    const node = first.querySelector(".day-beam");
    expect(node).not.toBeNull();
    fireEvent(first, pointerEvent("pointerout", second));
    expect(first).not.toHaveClass("beam-active");
    expect(first.querySelector(".day-beam")).toBeNull();

    fireEvent(second, pointerEvent("pointerover", first));
    expect(first).not.toHaveClass("beam-active");
    expect(second).toHaveClass("beam-active");
    expect(container.querySelectorAll(".day-beam")).toHaveLength(1);
    expect(second.querySelector(".day-beam")).toBe(node);
    expect(renders).not.toHaveBeenCalled();

    fireEvent.pointerOver(second, { pointerType: "mouse", buttons: 0 });
    expect(container.querySelectorAll(".day-beam")).toHaveLength(1);
  });

  it("跨过间隙、滚动、失焦和切视图都不残留，重新进入复用同一节点", async () => {
    const { container } = render(<App/>);
    await screen.findByText("这一天很清爽");
    const [first, second] = cells(container);

    fireEvent.pointerOver(first, { pointerType: "mouse", buttons: 0 });
    const node = first.querySelector(".day-beam");
    expect(node).not.toBeNull();
    expect(first).toHaveClass("beam-active");
    expect(node?.querySelector("rect")).toHaveAttribute("rx", "9");

    fireEvent(first, pointerEvent("pointerout"));
    expect(first).not.toHaveClass("beam-active");
    expect(container.querySelectorAll(".day-beam")).toHaveLength(0);

    fireEvent(second, pointerEvent("pointerover"));
    expect(first).not.toHaveClass("beam-active");
    expect(second).toHaveClass("beam-active");
    expect(second.querySelector(".day-beam")).toBe(node);
    fireEvent.scroll(window);
    expect(container.querySelectorAll(".beam-active")).toHaveLength(0);
    expect(container.querySelectorAll(".day-beam")).toHaveLength(0);

    fireEvent.pointerOver(second, { pointerType: "mouse", buttons: 0 });
    expect(second.querySelector(".day-beam")).toBe(node);
    fireEvent.blur(window);
    expect(container.querySelectorAll(".beam-active")).toHaveLength(0);
    expect(container.querySelectorAll(".day-beam")).toHaveLength(0);

    fireEvent.pointerOver(first, { pointerType: "mouse", buttons: 0 });
    expect(first.querySelector(".day-beam")).toBe(node);
    fireEvent.click(screen.getByRole("button", { name: "月" }));
    expect(container.querySelectorAll(".beam-active")).toHaveLength(0);
    expect(container.querySelectorAll(".day-beam")).toHaveLength(0);

    const monthCell = cells(container)[0];
    fireEvent.pointerOver(monthCell, { pointerType: "mouse", buttons: 0 });
    const monthNode = monthCell.querySelector(".day-beam");
    expect(monthNode).not.toBeNull();
    expect(monthNode).toBe(node);
    expect(monthNode?.querySelector("rect")).toHaveAttribute("rx", "8");
  });

  it("触摸不显示粘滞描边，键盘焦点也不运行描边", async () => {
    const { container } = render(<App/>);
    await screen.findByText("这一天很清爽");
    const cell = cells(container)[0];

    fireEvent.pointerOver(cell, { pointerType: "touch", buttons: 0 });
    expect(cell).not.toHaveClass("beam-active");

    fireEvent.focus(cell);
    expect(cell).not.toHaveClass("beam-active");
    expect(cell.querySelector(".day-beam")).toBeNull();
    expect(cell).toHaveClass("day-cell");
  });

  it("键盘焦点可与指针描边同时显示，同页移动不清除", async () => {
    const { container } = render(<App/>);
    await screen.findByText("这一天很清爽");
    const cell = cells(container)[1];

    act(() => cell.focus());
    fireEvent.pointerOver(cell, { pointerType: "mouse", buttons: 0 });
    expect(document.activeElement).toBe(cell);
    expect(cell).toHaveClass("beam-active");
    expect(cell.querySelector(".day-beam")).not.toBeNull();

    fireEvent.keyDown(cell, { key: "ArrowRight" });
    expect(cell).toHaveClass("beam-active");
  });

  it("只有跨页键盘导航才清除指针描边", async () => {
    const { container } = render(<App/>);
    await screen.findByText("这一天很清爽");
    const cell = cells(container)[2];

    act(() => cell.focus());
    fireEvent.pointerOver(cell, { pointerType: "mouse", buttons: 0 });
    expect(cell).toHaveClass("beam-active");
    fireEvent.keyDown(cell, { key: "ArrowUp" });
    expect(container.querySelector(".beam-active")).toBeNull();
  });

  it("悬停不改变选中、今天下划线或周/月角标结构", async () => {
    const { container } = render(<App/>);
    await screen.findByText("这一天很清爽");
    const today = dateKey(new Date());
    const todayCell = container.querySelector<HTMLElement>(`.day-cell[data-date="${today}"]`);
    if (!todayCell) throw new Error("today missing");
    expect(container.querySelectorAll(".day-cell")).toHaveLength(weekDays(new Date()).length);

    fireEvent.pointerOver(todayCell, { pointerType: "mouse", buttons: 0 });
    expect(todayCell).toHaveClass("beam-active");
    expect(todayCell).toHaveAttribute("aria-pressed", "true");
    expect(todayCell.querySelector(".day-number")).toBeInTheDocument();
    expect(todayCell.querySelector(".day-number")).toHaveTextContent(String(new Date().getDate()));
  });
});
