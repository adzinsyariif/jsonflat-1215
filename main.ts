import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const name = readdirSync('/input')[0];
const rows = JSON.parse(readFileSync('/input/' + name, 'utf8'));

const colIndex = Object.create(null);
const colNames = [];
const flat = [];
const starts = new Array(rows.length + 1);

const NEED = /[",\n\r]/;
function esc(s) {
  if (NEED.test(s)) {
    return s.includes('"') ? '"' + s.replaceAll('"', '""') + '"' : '"' + s + '"';
  }
  return s;
}

// Trie of key paths: per leaf we hash only the single key in a small
// dictionary instead of the whole dotted path in the column table.
// The full path string is built once, when a trie node is created.
// A dotted key ("a.b") and a nested path (a -> b) are different trie
// nodes with the same path text, so column creation still goes
// through colIndex keyed by the full path to merge them.
const root = { c: Object.create(null), p: '', i: -1 };
function walk(obj, node) {
  const kids = node.c;
  for (const key in obj) {
    const v = obj[key];
    let child = kids[key];
    if (child === undefined) {
      child = { c: Object.create(null), p: node.p === '' ? key : node.p + '.' + key, i: -1 };
      kids[key] = child;
    }
    if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
      walk(v, child);
    } else {
      let idx = child.i;
      if (idx < 0) {
        idx = colIndex[child.p];
        if (idx === undefined) {
          idx = colNames.length;
          colIndex[child.p] = idx;
          colNames.push(child.p);
        }
        child.i = idx;
      }
      flat.push(idx,
        v === null ? '' :
        typeof v === 'string' ? esc(v) :
        typeof v === 'object' ? (v.length === 0 ? '[]' : esc(JSON.stringify(v))) :
        String(v));
    }
  }
}

for (let r = 0; r < rows.length; r++) {
  starts[r] = flat.length;
  walk(rows[r], root);
}
starts[rows.length] = flat.length;

colNames.sort();
const remap = new Array(colNames.length);
for (let i = 0; i < colNames.length; i++) remap[colIndex[colNames[i]]] = i;

const C = colNames.length;
const parts = new Array(starts.length);
parts[0] = colNames.map(esc).join(',');

// Sparse rows (few cells among many columns) are emitted as comma
// gaps between sorted cell positions; dense rows use fill+join.
const scratch = new Array(C);
const commaCache = ['', ','];
function commas(g) {
  let s = commaCache[g];
  if (s === undefined) {
    s = ','.repeat(g);
    commaCache[g] = s;
  }
  return s;
}

for (let r = 0; r < starts.length - 1; r++) {
  const a = starts[r];
  const b = starts[r + 1];
  const n = (b - a) / 2;
  if (n * 4 < C) {
    const pos = new Int32Array(n);
    for (let i = 0, j = a; i < n; i++, j += 2) {
      const p = remap[flat[j]];
      pos[i] = p;
      scratch[p] = flat[j + 1];
    }
    pos.sort();
    if (n === 0) {
      parts[r + 1] = C === 0 ? '' : commas(C - 1);
      continue;
    }
    let s = commas(pos[0]) + scratch[pos[0]];
    let prev = pos[0];
    for (let i = 1; i < n; i++) {
      const p = pos[i];
      const g = p - prev;
      s += (g === 1 ? ',' : commas(g)) + scratch[p];
      prev = p;
    }
    const tail = C - 1 - prev;
    if (tail > 0) s += commas(tail);
    parts[r + 1] = s;
    for (let i = 0; i < n; i++) scratch[pos[i]] = undefined;
  } else {
    const cells = new Array(C).fill('');
    for (let j = a; j < b; j += 2) cells[remap[flat[j]]] = flat[j + 1];
    parts[r + 1] = cells.join(',');
  }
}

writeFileSync('/output/' + name.replace(/\.in$/, '.out'), parts.join('\n') + '\n');
