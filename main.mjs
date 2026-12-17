import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';

const RE_KEY = /(?:sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g;
const RE_EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const RE_CARD = /\b(?:\d{4}[- ]?){3}\d{4}\b/g;

export function redact(s) {
  // Exact order: keys, emails, cards. Cheap indexOf guards skip a full
  // regex scan when the trigger character is absent (common in clean logs).
  if (s.includes('_')) s = s.replace(RE_KEY, '[KEY]');
  if (s.includes('@')) s = s.replace(RE_EMAIL, '[EMAIL]');
  // Cards need at least one digit; \d test is a single fast scan.
  if (/\d/.test(s)) s = s.replace(RE_CARD, '[CARD]');
  return s;
}

let files = [];
try {
  files = readdirSync('/input').filter((f) => f.endsWith('.in'));
} catch {}

if (files.length) {
  if (!existsSync('/output')) mkdirSync('/output', { recursive: true });
  for (const f of files) {
    const id = f.slice(0, -3);
    const data = readFileSync('/input/' + f, 'latin1');
    writeFileSync('/output/' + id + '.out', redact(data), 'latin1');
  }
} else {
  const data = readFileSync(0, 'latin1');
  process.stdout.write(redact(data), 'latin1');
}
