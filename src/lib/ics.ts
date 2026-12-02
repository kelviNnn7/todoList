import type { TodoItem } from "../types";

export const maxIcsBytes = 5 * 1024 * 1024;

export interface IcsReport {
  meetings: TodoItem[];
  skipped: number;
  warnings: Array<{ property: "TZID" | "RRULE"; event: number }>;
}

function unescapeText(value: string): string {
  return value.replace(/\\n/gi, "\n").replace(/\\,/g, ",").replace(/\\;/g, ";").replace(/\\\\/g, "\\").trim();
}

function parseIcsDate(value: string): Date | null {
  const clean = value.trim();
  const match = clean.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?)?(Z)?$/);
  if (!match) return null;
  const [, year, month, day, hour = "00", minute = "00", second = "00", utc] = match;
  const args = [Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute), Number(second)] as const;
  const date = utc ? new Date(Date.UTC(...args)) : new Date(...args);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function parseIcs(content: string): IcsReport {
  if (content.length > maxIcsBytes || new TextEncoder().encode(content).length > maxIcsBytes) {
    throw new Error("ICS 文件不能超过 5 MB");
  }
  const lines = content.replace(/\r\n/g, "\n").replace(/\n[ \t]/g, "").split("\n");
  const events: Array<{ fields: Record<string, string>; hasTimezone: boolean }> = [];
  let current: (typeof events)[number] | null = null;
  for (const line of lines) {
    const marker = line.trim().toUpperCase();
    if (marker === "BEGIN:VEVENT") { current = { fields: {}, hasTimezone: false }; continue; }
    if (marker === "END:VEVENT") { if (current) events.push(current); current = null; continue; }
    if (!current) continue;
    const separator = line.indexOf(":");
    if (separator < 1) continue;
    const [key, ...parameters] = line.slice(0, separator).toUpperCase().split(";");
    if ((key === "DTSTART" || key === "DTEND") && parameters.some((parameter) => parameter.trimStart().startsWith("TZID="))) {
      current.hasTimezone = true;
    }
    if (["UID", "SUMMARY", "DESCRIPTION", "DTSTART", "DTEND", "LOCATION", "URL", "RRULE"].includes(key)) {
      current.fields[key] = line.slice(separator + 1);
    }
  }

  const now = new Date().toISOString();
  const warnings: IcsReport["warnings"] = [];
  const meetings = events.flatMap(({ fields: event, hasTimezone }, index) => {
    if (hasTimezone) warnings.push({ property: "TZID", event: index + 1 });
    if ("RRULE" in event) warnings.push({ property: "RRULE", event: index + 1 });
    const start = event.DTSTART && parseIcsDate(event.DTSTART);
    const title = unescapeText(event.SUMMARY || "");
    if (hasTimezone || !start || !title) return [];
    return [{
      id: `ics:${unescapeText(event.UID || "") || `${start.toISOString()}:${index}`}`,
      type: "meeting" as const, title: title.slice(0, 160), notes: unescapeText(event.DESCRIPTION || "").slice(0, 4000),
      startAt: start.toISOString(), endAt: event.DTEND ? parseIcsDate(event.DTEND)?.toISOString() ?? null : null, dueAt: null,
      location: unescapeText(event.LOCATION || "").slice(0, 200), meetingUrl: /^https?:\/\//i.test(event.URL || "") ? event.URL : "",
      reminderMinutes: 15, reminderSentAt: null, reminderAt: null, reminderStatus: "none" as const,
      snoozeCount: 0, lastReminderAt: null, completed: false, source: "ics" as const, subtasks: [], createdAt: now, updatedAt: now,
    }];
  });
  return { meetings, skipped: events.length - meetings.length, warnings };
}
