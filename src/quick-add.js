export function parseQuickAdd(text, now = new Date()) {
  let rest = text.trim(), project = '';
  const tag = rest.match(/(^|\s)#([^\s#]+)(?=\s|$)/u);
  if (tag) { project = tag[2]; rest = (rest.slice(0, tag.index) + ' ' + rest.slice(tag.index + tag[0].length)).replace(/\s+/g, ' ').trim(); }
  let title = rest;
  const relative = title.match(/\s+(dnes|zítra|pozítří)$/iu);
  let day = '';
  if (relative) {
    const date = new Date(now);
    date.setDate(date.getDate() + ({dnes:0,zítra:1,pozítří:2})[relative[1].toLowerCase()]);
    day = [date.getFullYear(), date.getMonth()+1, date.getDate()].map(x=>String(x).padStart(2,'0')).join('-');
    title = title.slice(0, relative.index).trim();
  }
  return {title, day, project};
}
