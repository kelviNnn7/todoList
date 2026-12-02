import { format } from "date-fns";
import { zhCN } from "date-fns/locale";

export function DayAnchor({ date, today, task, meeting, completed, total, hasItems }: {
  date: Date; today: boolean; task: number; meeting: number; completed: number; total: number; hasItems: boolean;
}) {
  return <header className="day-anchor">
    <span className="anchor-number" aria-hidden="true">{format(date, "d")}</span>
    <div className="anchor-copy">
      <span className="anchor-kicker">{format(date, "M月 · EEEE", { locale: zhCN })}</span>
      <h2 aria-label={`${today ? "今天，" : ""}${format(date, "M月d日")}`}>{today ? "今天" : format(date, "M月d日")}</h2>
      <span className="anchor-stats">{hasItems ? `${meeting} 项未完成会议 · ${task} 项未完成待办` : today ? "今天没有安排" : "当天没有安排"}</span>
    </div>
    {total > 0 && <div className="anchor-progress" role="progressbar" aria-label="当日任务完成进度" aria-valuemin={0} aria-valuemax={total} aria-valuenow={completed} aria-valuetext={`${completed}/${total} 项`}>
      <svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17"/><circle className="progress-arc" cx="20" cy="20" r="17" pathLength="100" strokeDasharray={`${total ? completed / total * 100 : 0} 100`} transform="rotate(-90 20 20)"/></svg>
      <span>{completed}/{total}</span>
    </div>}
  </header>;
}
