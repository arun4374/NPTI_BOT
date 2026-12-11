import { InlineKeyboard } from "grammy";
import { PAGE_SIZE } from "@/config/constants";
import type { FilterKind, StudentPage } from "@/types/student";
import { esc, pct, val } from "@/utils/text";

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

/** Builds the text and buttons for a page of results. */
export function renderList(result: StudentPage, kind: FilterKind, arg: string, admin: boolean) {
  const { total, page, pages, items } = result;

  let text = `${listTitle(kind, arg)}\nFound ${total} students · Page ${page + 1}/${pages}`;

  // Admins also get a short summary line per student.
  if (admin) {
    const lines = items.map((s, i) => {
      const eng = s.education?.engineering;
      return `${page * PAGE_SIZE + i + 1}. ${val(s.name)} · <code>${val(s.rollNumber)}</code> · ${val(eng?.stream)} · ${pct(eng?.percentage)}`;
    });
    text += `\n\n${lines.join("\n")}`;
  }

  const keyboard = new InlineKeyboard();
  items.forEach((s) => keyboard.text(`${s.name} (${s.rollNumber})`, studentCb(String(s._id))).row());
  if (page > 0) keyboard.text("⬅️ Prev", pageCb(kind, page - 1, arg));
  if (page < pages - 1) keyboard.text("Next ➡️", pageCb(kind, page + 1, arg));

  return { text, keyboard };
}
