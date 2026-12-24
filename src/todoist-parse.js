import {parseRecurrence, validateRecurrence, nextOccurrence} from './recurrence.js';

export function parseCsv(text) {
  const src = String(text).replace(/^\uFEFF/, '');
  const firstLine = src.split(/\r?\n/, 1)[0] || '';
  const counts = {',': 0, ';': 0, '\t': 0};
  let quoted = false;
  for (const ch of firstLine) { if (ch === '"') quoted = !quoted; else if (!quoted && ch in counts) counts[ch]++; }
  const delimiter = Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0];
  const rows = []; let row = [], cell = '', inQuotes = false;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (inQuotes) {
      if (ch === '"') { if (src[i + 1] === '"') { cell += '"'; i++; } else inQuotes = false; }
      else cell += ch;
    } else if (ch === '"') inQuotes = true;
    else if (ch === delimiter) { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && src[i + 1] === '\n') i++; row.push(cell); cell = ''; rows.push(row); row = []; }
    else cell += ch;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows.filter(r => r.some(c => String(c).trim() !== ''));
}

const MONTH_WORDS = {
  1: ['jan', 'january', 'led', 'ledna', 'leden'], 2: ['feb', 'february', 'úno', 'února', 'únor'], 3: ['mar', 'march', 'bře', 'března', 'březen'],
  4: ['apr', 'april', 'dub', 'dubna', 'duben'], 5: ['may', 'kvě', 'května', 'květen'], 6: ['jun', 'june', 'čvn', 'června', 'červen'],
  7: ['jul', 'july', 'čvc', 'července', 'červenec'], 8: ['aug', 'august', 'srp', 'srpna', 'srpen'], 9: ['sep', 'sept', 'september', 'zář', 'září'],
  10: ['oct', 'october', 'říj', 'října', 'říjen'], 11: ['nov', 'november', 'lis', 'listopadu', 'listopad'], 12: ['dec', 'december', 'pro', 'prosince', 'prosinec']
};
const monthOf = word => { for (const [m, list] of Object.entries(MONTH_WORDS)) if (list.includes(word)) return Number(m); return 0; };
const pad = n => String(n).padStart(2, '0');
const key = (y, m, d) => { const date = new Date(y, m - 1, d); return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d ? `${y}-${pad(m)}-${pad(d)}` : ''; };
const addDay = (k, n) => { const [y, m, d] = k.split('-').map(Number), date = new Date(y, m - 1, d + n); return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`; };

export function parseLooseDate(text, today) {
  const t = String(text).trim().toLocaleLowerCase('cs').replace(/\s+/g, ' ').replace(/^[a-zěščřžýáíéúů]+, /, '');
  const year = Number(today.slice(0, 4));
  let m;
  if ((m = t.match(/^(\d{4})-(\d{2})-(\d{2})(?:[t ].*)?$/))) return key(+m[1], +m[2], +m[3]);
  if (['today', 'dnes'].includes(t)) return today;
  if (['tomorrow', 'zítra'].includes(t)) return addDay(today, 1);
  if ((m = t.match(/^(\d{1,2})\.\s*(\d{1,2})\.\s*(\d{4})$/))) return key(+m[3], +m[2], +m[1]);
  if ((m = t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/))) return +m[1] > 12 ? key(+m[3], +m[2], +m[1]) : +m[2] > 12 ? key(+m[3], +m[1], +m[2]) : key(+m[3], +m[2], +m[1]);
  if ((m = t.match(/^(\d{1,2})(?:st|nd|rd|th)?\.? ?([^\d\s.,]+)\.?(?: (\d{4}))?$/)) && monthOf(m[2])) return key(+(m[3] || year), monthOf(m[2]), +m[1]);
  if ((m = t.match(/^([^\d\s.,]+)\.? (\d{1,2})(?:st|nd|rd|th)?(?:,? (\d{4}))?$/)) && monthOf(m[1])) return key(+(m[3] || year), monthOf(m[1]), +m[2]);
  return '';
}

export function resolveDate(text, today) {
  const t = String(text ?? '').trim();
  if (!t) return {day: '', recurrence: '', unparsed: ''};
  if (/^(every|každ|daily|weekly|monthly|yearly|annually)/i.test(t)) {
    if (validateRecurrence(t) === '') {
      const rule = parseRecurrence(t);
      const day = rule.type === 'interval' ? today : nextOccurrence(t, '', today);
      return {day, recurrence: t, unparsed: ''};
    }
    return {day: '', recurrence: '', unparsed: t};
  }
  const day = parseLooseDate(t, today);
  return day ? {day, recurrence: '', unparsed: ''} : {day: '', recurrence: '', unparsed: t};
}

export function parseTodoist(text, today) {
  const rows = parseCsv(text);
  if (!rows.length) throw new Error('Soubor je prázdný.');
  const header = rows[0].map(h => String(h).trim().toLowerCase());
  const col = name => header.indexOf(name);
  if (col('type') < 0 || col('content') < 0) throw new Error('Tohle nevypadá jako CSV export z Todoistu (chybí sloupce TYPE a CONTENT).');
  const get = (row, name) => { const i = col(name); return i < 0 ? '' : String(row[i] ?? '').trim(); };
  const sections = [], tasks = [], warnings = [];
  let section = '', last = null, stack = [], strayNotes = 0;
  for (const row of rows.slice(1)) {
    const type = get(row, 'type').toLowerCase();
    const content = get(row, 'content');
    if (type === 'section') {
      if (!content) continue;
      if (!sections.includes(content)) sections.push(content);
      section = content; stack = []; last = null;
    } else if (type === 'task') {
      if (!content) continue;
      const tags = [];
      const title = content.replace(/(^|\s)@([^\s@]+)/g, (m, s, t) => { if (!tags.some(x => x.toLowerCase() === t.toLowerCase())) tags.push(t); return s; }).replace(/\s+/g, ' ').trim() || content;
      const indent = Math.max(1, Number(get(row, 'indent')) || 1);
      while (stack.length && stack[stack.length - 1].indent >= indent) stack.pop();
      const parent = stack.length ? stack[stack.length - 1].index : null;
      const priority = [1, 2, 3, 4].includes(Number(get(row, 'priority'))) ? Number(get(row, 'priority')) : 4;
      const date = resolveDate(get(row, 'date'), today);
      const task = {index: tasks.length, title, section, parent, indent, tags, priority, description: get(row, 'description'), comments: [], day: date.day, recurrence: date.recurrence, unparsed: date.unparsed};
      tasks.push(task); stack.push({indent, index: task.index}); last = task;
    } else if (type === 'note') {
      if (last) last.comments.push(content); else strayNotes++;
    }
  }
  if (strayNotes) warnings.push(`Komentáře bez úkolu se přeskočí: ${strayNotes}.`);
  for (const t of tasks) {
    let body = t.description;
    if (t.comments.length) body += (body ? '\n\n' : '') + '## Komentáře\n' + t.comments.map(c => '- ' + c.replace(/\s*\r?\n\s*/g, ' ')).join('\n');
    if (t.unparsed) body += (body ? '\n\n' : '') + 'Termín z Todoistu: ' + t.unparsed;
    t.bodyMarkdown = body;
  }
  return {sections, tasks, warnings};
}
