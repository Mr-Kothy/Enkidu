import {parseQuickAdd} from './quick-add.js';

export function parseTaskQuickAdd(text, now = new Date()) {
  const words = text.trim().split(/\s+/u);
  const tags = new Set();
  let priority = 4, explicitPriority = false;
  const metadata = [];
  while (words.length > 1) {
    const token = words.at(-1);
    if (/^@[\p{L}\p{M}\p{N}_-]+$/u.test(token)) tags.add(token.slice(1).normalize('NFC').toLocaleLowerCase('cs'));
    else if (/^p[1-4]$/iu.test(token)) {
      if (!explicitPriority) priority = Number(token.slice(1));
      explicitPriority = true;
    } else if (/^(?:#[^\s#]+|dnes|zítra|pozítří)$/iu.test(token)) metadata.unshift(token);
    else break;
    words.pop();
  }
  const draft = parseQuickAdd([...words, ...metadata].join(' '), now);
  return {...draft, tags: [...tags].reverse(), priority};
}
