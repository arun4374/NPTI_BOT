/** Default send options: HTML formatting, no link previews. */
export const HTML_OPTS = {
  parse_mode: "HTML" as const,
  link_preview_options: { is_disabled: true },
};
