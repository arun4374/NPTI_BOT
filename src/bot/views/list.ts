import { InlineKeyboard } from "grammy";
import type { FilterKind, StudentPage } from "@/types/student";
import { esc } from "@/utils/text";

/* ── callback_data helpers (max 64 bytes) ── */

export const studentCb = (id: string) => `s:${id}`;
export const pageCb = (kind: FilterKind, page: number, arg: string) => `l:${kind}:${page}:${arg}`;

export const STUDENT_CB = /^s:([a-f0-9]{24})$/;
export const PAGE_CB = /^l:(q|st|co|bk|pc):(\d+):(.+)$/;

/* ── list message ── */

function listTitle(kind: FilterKind, arg: string): string {
  const a = esc(arg);
  switch (kind) {
    case "st": return `🎓 Stream: <b>${a}</b>`;
    case "co": return `🏫 College: <b>${a}</b>`;
    case "bk": return arg.toLowerCase() === "any" ? "⚠️ Students with backlogs" : `✅ Backlogs ≤ <b>${a}</b>`;
    case "pc": return `📈 B.Tech % ≥ <b>${a}</b>`;
    default: return `🔎 Results for <b>${a}</b>`;
  }
}

/**
 * Multiple matches: only the total count + one button per student.
 * Tapping a button opens that student's card.
 */
export function renderList(result: StudentPage, kind: FilterKind, arg: string) {
  const { total, page, pages, items } = result;

  const text =
    `${listTitle(kind, arg)}\n\n` +
    `📋 Found <b>${total}</b> students` +
    (pages > 1 ? `  ·  Page ${page + 1}/${pages}` : "") +
    `\n👇 Tap a name to see details`;

  const keyboard = new InlineKeyboard();
  items.forEach((s) => keyboard.text(`${s.name} · ${s.rollNumber}`, studentCb(String(s._id))).row());
  if (page > 0) keyboard.text("⬅️ Prev", pageCb(kind, page - 1, arg));
  if (page < pages - 1) keyboard.text("Next ➡️", pageCb(kind, page + 1, arg));

  return { text, keyboard };
}
