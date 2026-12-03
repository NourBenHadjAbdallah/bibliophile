// Reads and writes Markdown entries (YAML front matter + body) according to admin-schema.ts.
import { load as yamlLoad, dump as yamlDump } from 'js-yaml';
import type { CollectionDef, Field } from '../admin-schema';

export type Data = Record<string, unknown>;

export function parseMarkdown(raw: string): Data {
  const m = raw.replace(/^﻿/, '').match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { body: raw };
  const front = (yamlLoad(m[1]) as Data) ?? {};
  return { ...front, body: m[2].replace(/^\r?\n/, '') };
}

const toIso = (v: unknown) => (v instanceof Date ? v.toISOString() : v);

/** Turns form values into clean, typed front matter. Unknown fields already in the file are kept. */
export function cleanData(def: CollectionDef, input: Data, previous: Data = {}): { data: Data; errors: string[] } {
  const errors: string[] = [];
  const out: Data = {};
  // keep fields the dashboard does not edit (e.g. "sample"), except ones the form controls
  for (const [k, v] of Object.entries(previous)) if (!def.fields.some((f) => f.name === k) && k !== 'body') out[k] = toIso(v);
  for (const f of def.fields) {
    const v = cleanField(f, input[f.name]);
    if (f.required && (v === undefined || v === '')) errors.push(f.label);
    if (v !== undefined) out[f.name] = v;
  }
  return { data: out, errors };
}

function cleanField(f: Field, v: unknown): unknown {
  const str = (x: unknown) => (typeof x === 'string' ? x.trim() : x == null ? '' : String(x).trim());
  switch (f.type) {
    case 'boolean':
      return v === true || v === 'true' || v === 'on';
    case 'tags':
      return (Array.isArray(v) ? v : str(v).split(/[,،]/)).map(str).filter(Boolean).slice(0, 30);
    case 'gallery':
      return (Array.isArray(v) ? v : []).map(str).filter((s) => s.startsWith('/uploads/')).slice(0, 60);
    case 'sources':
      return (Array.isArray(v) ? v : [])
        .map((s: any) => ({ label: str(s?.label), url: str(s?.url) }))
        .filter((s) => s.label && /^https?:\/\//.test(s.url))
        .slice(0, 20);
    case 'image': {
      const s = str(v);
      return s.startsWith('/uploads/') ? s : '';
    }
    case 'date': {
      const s = str(v);
      return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : '';
    }
    case 'datetime': {
      // from <input type="datetime-local">: YYYY-MM-DDTHH:mm, stored in Tunis time (UTC+1, no DST)
      const s = str(v);
      const m = s.match(/^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/);
      return m ? `${m[1]}T${m[2]}:00+01:00` : '';
    }
    case 'select': {
      const s = str(v);
      return f.options?.some((o) => o.value === s) ? s : (f.default as string) ?? '';
    }
    case 'markdown':
    case 'text':
      return typeof v === 'string' ? v.replace(/\r\n/g, '\n').slice(0, 200_000) : '';
    default:
      return str(v).slice(0, 2000);
  }
}

export function toMarkdown(data: Data): string {
  const { body = '', ...front } = data;
  // drop empty optional values to keep files tidy
  for (const [k, v] of Object.entries(front)) if (v === '' || v === undefined) delete front[k];
  const head = yamlDump(front, { lineWidth: -1, noRefs: true }).trimEnd();
  return `---\n${head}\n---\n\n${String(body).trim()}\n`;
}

/** Values as the dashboard form expects them. */
export function toFormValues(def: CollectionDef, data: Data): Data {
  const out: Data = {};
  for (const f of def.fields) {
    let v = toIso(data[f.name]);
    if (f.type === 'date' && typeof v === 'string') v = v.slice(0, 10);
    if (f.type === 'datetime' && typeof v === 'string') v = tunisLocal(v);
    out[f.name] = v ?? (f.type === 'boolean' ? false : f.default ?? '');
  }
  return out;
}

/** ISO date → "YYYY-MM-DDTHH:mm" in Tunis time, for a datetime-local input. */
function tunisLocal(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.valueOf())) return '';
  const t = new Date(d.getTime() + 60 * 60 * 1000); // UTC+1
  return t.toISOString().slice(0, 16);
}
