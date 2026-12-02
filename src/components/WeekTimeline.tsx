import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { format, isSameDay } from "date-fns";
import { zhCN } from "date-fns/locale";
import { dateKey } from "../lib/calendar";
import { timelineDay, timelineEnd, timelineStart } from "../lib/timeline";
import type { TodoItem } from "../types";

const unit = 24 / 30;

export function WeekTimeline({ days, items, selected, now, onOpen }: {
  days: Date[]; items: TodoItem[]; selected: Date; now: Date; onOpen: (day: Date, item: TodoItem) => void;
}) {
  const viewport = useRef<HTMLDivElement>(null);
  const [overflow, setOverflow] = useState<{ day: Date; items: TodoItem[] } | null>(null);
  const schedule = useMemo(() => days.map((day) => timelineDay(items, day)), [days, items]);
  const currentMinute = now.getHours() * 60 + now.getMinutes();
  const initialScroll = useRef(Math.max(0, (currentMinute - timelineStart) * unit - 125));
  useLayoutEffect(() => { if (viewport.current) viewport.current.scrollTop = initialScroll.current; }, []);
  const outsideHours = (key: "beforeHours" | "afterHours", label: string) =>
    schedule.some((day) => day[key].length > 0) && <div className="timeline-hours">
      <span aria-hidden="true"/>
      {days.map((day, index) => {
        const meetings = schedule[index][key];
        return <div key={dateKey(day)} className="timeline-all-day">{meetings.length > 0 && <button
          aria-label={`${format(day, "M月d日")} ${label} +${meetings.length}`}
          onClick={() => setOverflow({ day, items: meetings })}
        >{label} +{meetings.length}</button>}</div>;
      })}
    </div>;
  return <section className="week-timeline" aria-label="每周时间轴">
    {outsideHours("beforeHours", "早间")}
    <div className="timeline-scroll" ref={viewport} tabIndex={0}>
      <div className="timeline-sticky">
        <span>全天</span>
        {days.map((day, index) => <div key={dateKey(day)} className="timeline-all-day" aria-label={format(day, "M月d日 EEEE", { locale: zhCN })}>
          {schedule[index].allDay.slice(0, 3).map((item) => <button key={item.id} title={item.title} onClick={() => onOpen(day, item)}>{item.title}</button>)}
          {schedule[index].allDay.length > 3 && <button onClick={() => setOverflow({ day, items: schedule[index].allDay.slice(3) })}>+{schedule[index].allDay.length - 3}</button>}
        </div>)}
      </div>
      <div className="timeline-grid">
        <div className="timeline-labels">{Array.from({ length: 10 }, (_, index) => <time key={index}>{String(index + 8).padStart(2, "0")}:00</time>)}</div>
        {days.map((day, index) => <div key={dateKey(day)} className={`timeline-day ${isSameDay(day, selected) ? "timeline-selected" : ""}`}>
          {schedule[index].groups.map((group, groupIndex) => <div key={groupIndex}>
            {group.blocks.map(({ item, start, end, lane }) => <button key={item.id} className="timeline-meeting" title={item.title} onClick={() => onOpen(day, item)} style={{ top: start * unit, height: Math.max(20, (end - start) * unit), left: `${100 * lane / group.width}%`, width: `${100 / group.width}%` }}>
              <strong>{item.title}</strong>{end - start >= 60 && item.startAt && <time>{format(new Date(item.startAt), "HH:mm")}</time>}
            </button>)}
            {group.hidden.length > 0 && <button className="timeline-more" style={{ top: group.blocks[0].start * unit }} onClick={() => setOverflow({ day, items: group.hidden })}>+{group.hidden.length}</button>}
          </div>)}
        </div>)}
        {days.some((day) => isSameDay(day, now)) && currentMinute >= timelineStart && currentMinute < timelineEnd && <div className="timeline-now" style={{ top: (currentMinute - timelineStart) * unit }}><time>{format(now, "HH:mm")}</time></div>}
      </div>
    </div>
    {outsideHours("afterHours", "晚间")}
    {overflow && <div className="timeline-overflow"><button onClick={() => setOverflow(null)}>收起</button>{overflow.items.map((item) => <button key={item.id} onClick={() => { onOpen(overflow.day, item); setOverflow(null); }}>{item.title}</button>)}</div>}
  </section>;
}
