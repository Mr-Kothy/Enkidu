export function parseQuickAdd(text, now = new Date()) {
  const tag = text.match(/\s+#([^\s#]+)\s*$/u);
  let title = tag ? text.slice(0, tag.index).trim() : text.trim();
  const relative = title.match(/\s+(dnes|zítra|pozítří)$/iu);
  let day = '';
  if (relative) {
    const date = new Date(now);
    date.setDate(date.getDate() + ({dnes:0,zítra:1,pozítří:2})[relative[1].toLowerCase()]);
    day = [date.getFullYear(), date.getMonth()+1, date.getDate()].map(x=>String(x).padStart(2,'0')).join('-');
    title = title.slice(0, relative.index).trim();
  }
  return {title, day, project: tag?.[1] ?? ''};
}
