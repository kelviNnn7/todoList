import { describe, expect, it } from "vitest";
import type { TodoItem } from "../types";
import { timelineDay } from "./timeline";

const day = new Date(2026, 10, 18);
const at = (hour: number, offset = 0) => new Date(2026, 10, 18 + offset, hour).toISOString();
function meeting(id: string, startAt: string | null, endAt: string | null, completed = false): TodoItem {
  return { id, type: "meeting", title: id, startAt, endAt, completed, dueAt: null, notes: "", location: "", meetingUrl: "", reminderAt: null, reminderMinutes: null, reminderStatus: "none", snoozeCount: 0, lastReminderAt: null, reminderSentAt: null, subtasks: [], source: "local", createdAt: at(0), updatedAt: at(0) };
}

describe("周时间轴", () => {
  it("剪裁跨日会议，跳过无效和已完成会议，缺失结束时间进全天栏", () => {
    const result = timelineDay([
      meeting("跨日", at(19, -1), at(10)), meeting("全天栏", at(9), null),
      meeting("无开始", null, null), meeting("已完成", at(10), at(11), true),
      meeting("窗口之外", at(18), at(20)), meeting("截尾", at(17), at(20)),
    ], day);
    expect(result.allDay.map((item) => item.id)).toEqual(["全天栏"]);
    expect(result.groups.map((group) => group.blocks.map(({ start, end }) => [start, end]))).toEqual([[[0, 120]], [[540, 600]]]);
  });

  it("以每天的 08:00 和 18:00 为界，保留窗口外的有效会议", () => {
    const result = timelineDay([
      meeting("晚间", at(19), at(20)), meeting("早间", at(7), at(8)),
      meeting("跨午夜晚间", at(23), at(2, 1)), meeting("跨午夜早间", at(23, -1), at(1)),
      meeting("无效", "invalid", at(20)), meeting("倒置", at(10), at(9)),
      meeting("在其他日期", at(7, 1), at(8, 1)), meeting("整点开始", at(8), at(9)),
      { ...meeting("任务", null, null), type: "task", dueAt: at(12) },
    ], day);
    expect(result.beforeHours.map(({ id }) => id)).toEqual(["跨午夜早间", "早间"]);
    expect(result.afterHours.map(({ id }) => id)).toEqual(["晚间", "跨午夜晚间"]);
    expect(result.groups.map(({ blocks }) => blocks.map(({ item }) => item.id))).toEqual([["整点开始"]]);
    expect(result.allDay.map(({ id }) => id)).toEqual(["任务"]);
  });

  it("同时显示最多两列，第三项留在展开列表，后续不重叠项复用原列", () => {
    const result = timelineDay([meeting("长", at(8), at(13)), meeting("短", at(9), at(10)), meeting("折叠", at(9), at(10)), meeting("复用", at(10), at(11))], day);
    expect(result.groups[0].width).toBe(2);
    expect(result.groups[0].blocks.map(({ item, lane }) => [item.id, lane])).toEqual([["长", 0], ["短", 1], ["复用", 1]]);
    expect(result.groups[0].hidden.map((item) => item.id)).toEqual(["折叠"]);
  });
});
