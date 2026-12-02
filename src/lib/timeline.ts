import type { TodoItem } from "../types";
import { itemOccurrenceForDate, itemsForDate, sortItems } from "./calendar";

export const timelineStart = 8 * 60;
export const timelineEnd = 18 * 60;

export function timelineDay(items: TodoItem[], day: Date) {
  const at = (hour: number) => new Date(day.getFullYear(), day.getMonth(), day.getDate(), hour).getTime();
  const midnight = at(0);
  const nextMidnight = at(24);
  const first = at(timelineStart / 60);
  const last = at(timelineEnd / 60);
  const allDay = sortItems(itemsForDate(items, day).map((item) => itemOccurrenceForDate(item, day)))
    .filter((item) => !item.completed && (item.type === "task" || !item.endAt));
  const beforeHours: TodoItem[] = [];
  const afterHours: TodoItem[] = [];
  const ranged = sortItems(items).flatMap((item) => {
    if (item.type !== "meeting" || item.completed || !item.startAt || !item.endAt) return [];
    const start = Math.max(midnight, Date.parse(item.startAt));
    const end = Math.min(nextMidnight, Date.parse(item.endAt));
    if (!(end > start)) return [];
    if (end <= first) {
      beforeHours.push(item);
      return [];
    }
    if (start >= last) {
      afterHours.push(item);
      return [];
    }
    return [{ item, start: (Math.max(first, start) - first) / 60_000, end: (Math.min(last, end) - first) / 60_000 }];
  }).sort((a, b) => a.start - b.start || b.end - a.end);
  const groups: { end: number; lanes: number[]; blocks: typeof ranged; hidden: TodoItem[] }[] = [];
  for (const block of ranged) {
    const last = groups.at(-1);
    const group = last && block.start < last.end ? last : { end: block.end, lanes: [], blocks: [], hidden: [] };
    if (group !== last) groups.push(group);
    group.end = Math.max(block.end, group.end);
    let lane = group.lanes.findIndex((end) => end <= block.start);
    if (lane < 0) lane = group.lanes.length;
    if (lane === 2) group.hidden.push(block.item);
    else { group.lanes[lane] = block.end; group.blocks.push(block); }
  }
  return { allDay, beforeHours, afterHours, groups: groups.map(({ lanes, blocks, hidden }) => {
    const endByLane = [0, 0];
    return { width: lanes.length, hidden, blocks: blocks.map((block) => {
      const lane = endByLane[0] <= block.start ? 0 : 1;
      endByLane[lane] = block.end;
      return { ...block, lane };
    }) };
  }) };
}
