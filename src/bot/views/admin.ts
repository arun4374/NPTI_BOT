import type { SearchLog, Stats, StudentLean } from "@/types/student";
import { esc, formatDateTime, val } from "@/utils/text";

export function renderStats(s: Stats): string {
  const streams = s.streams
    .map((x) => `${val(x.stream ?? "Unknown")}: ${x.count}${x.avg != null ? ` (avg ${x.avg.toFixed(1)}%)` : ""}`)
    .join("\n");

  return (
    `📊 <b>Stats</b>\n\n` +
    `Total students: ${s.total}\n` +
    `Avg B.Tech %: ${s.avgPercentage != null ? s.avgPercentage.toFixed(2) : "—"}\n` +
    `Zero backlogs: ${s.zeroBacklogs}\n` +
    `With backlogs: ${s.withBacklogs}\n\n` +
    `<b>By stream</b>\n${streams || "—"}`
  );
}

export function renderBirthdays(students: StudentLean[]): string {
  const lines = students.map(
    (s) => `🎉 ${val(s.name)} · <code>${val(s.rollNumber)}</code> · ${val(s.education?.engineering?.stream)}`
  );
  return `🎂 <b>Birthdays today (${students.length})</b>\n\n${lines.join("\n")}`;
}

export function renderLogs(logs: SearchLog[]): string {
  const lines = logs.map((l) => {
    const who = l.username ? `@${l.username}` : l.name || String(l.uid);
    return `${esc(formatDateTime(new Date(l.at)))} · ${esc(who)} (<code>${l.uid}</code>)\n   🔎 ${esc(l.query)}`;
  });
  return `🕵️ <b>Recent public searches</b>\n\n${lines.join("\n")}`;
}

