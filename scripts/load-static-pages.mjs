// =============================================================
// Loader halaman statis situs POSKU ke RAG "TanyaPOSKU" (tabel fs_docs,
// source = 'halaman'). Teks diambil langsung dari source halaman (JSX text,
// field label/description/href, dan file JSON datanya) — bukan dari situs live,
// karena situs dilindungi Turnstile.
//
// Halaman `pengurus` sengaja TIDAK diikutkan (berisi nama/kontak orang).
//
// Cara pakai (dari root repo):
//   node scripts/load-static-pages.mjs           -> tulis d1/rag_static_pages.sql
//   node scripts/load-static-pages.mjs --apply   -> + jalankan ke D1 remote
// Setelah apply, rebuild index worker posku-rag-docs (POST /api/index).
// =============================================================
import { readFile, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const OUT_SQL = path.join(root, 'd1', 'rag_static_pages.sql');
const sqlStr = (s) => `'${String(s ?? '').replace(/'/g, "''")}'`;

const PAGES = [
  { slug: 'tentang', title: 'Tentang POSKU', url: '/tentang' },
  { slug: 'muslimah_center', title: 'Muslimah Center', url: '/muslimah_center', json: 'src/lib/data/muslimah_center.json' },
  { slug: 'links', title: 'Tautan Penting POSKU', url: '/links' },
];

const clean = (t) =>
  String(t ?? '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();

// Teks antar tag JSX, hanya dari blok `return (` komponen halaman.
function jsxText(src) {
  const start = src.lastIndexOf('return (');
  let body = start >= 0 ? src.slice(start) : src;
  body = body
    .replace(/\{'([^']*)'\}/g, '$1') // {' '} / {'teks'}
    .replace(/\{"([^"]*)"\}/g, '$1')
    .replace(/\{[^{}]*\}/g, ' '); // ekspresi JSX lain
  const out = [];
  const re = />([^<>]+)</g;
  let m;
  while ((m = re.exec(body))) {
    const t = clean(m[1]);
    if (t && /[A-Za-z]/.test(t) && !/[;={}]|=>|&&|\?\./.test(t)) out.push(t);
  }
  return out;
}

// Field string literal yg bermakna (label/description/title/href) di data halaman.
function literalFields(src) {
  const out = [];
  const re = /\b(title|label|description|linkTitle|href)\s*:\s*(['"`])((?:(?!\2)[^\\]|\\.)*)\2/g;
  let m;
  while ((m = re.exec(src))) {
    const v = clean(m[3].replace(/\\'/g, "'"));
    if (!v) continue;
    out.push(m[1] === 'href' ? `Tautan: ${v}` : v);
  }
  return out;
}

async function buildDocs() {
  const docs = [];
  for (const p of PAGES) {
    const src = await readFile(path.join(root, 'src', 'app', p.slug, 'page.tsx'), 'utf8');
    const parts = [...literalFields(src), ...jsxText(src)];
    if (p.json) {
      const data = JSON.parse(await readFile(path.join(root, p.json), 'utf8'));
      for (const d of Array.isArray(data) ? data : []) {
        parts.push(
          [d.title, d.description, d.linkTitle, d.link && `Tautan: ${d.link}`]
            .filter(Boolean)
            .map(clean)
            .join('. ')
        );
      }
    }
    // buang duplikat berurutan & gabung jadi paragraf
    const seen = new Set();
    const lines = parts.filter((t) => (seen.has(t) ? false : seen.add(t)));
    const text = `Halaman situs POSKU "${p.title}" (poskubogor.com${p.url}).\n${lines.join('\n')}`;
    docs.push({ id: `page-${p.slug}`, title: p.title, text, meta: { url: p.url } });
  }
  return docs;
}

function buildSql(docs) {
  const now = new Date().toISOString();
  const lines = ["DELETE FROM fs_docs WHERE source = 'halaman';"];
  for (const d of docs) {
    lines.push(
      `INSERT INTO fs_docs (id, source, kind, title, text, meta, updated_at) VALUES (${sqlStr(d.id)}, 'halaman', 'halaman', ${sqlStr(d.title)}, ${sqlStr(d.text)}, ${sqlStr(JSON.stringify(d.meta))}, ${sqlStr(now)});`
    );
  }
  return `${lines.join('\n')}\n`;
}

async function main() {
  const docs = await buildDocs();
  await writeFile(OUT_SQL, buildSql(docs));
  for (const d of docs) console.log(`${d.id}: ${d.text.length} karakter`);
  console.log(`SQL ditulis ke ${path.relative(root, OUT_SQL)}`);
  if (process.argv.includes('--apply')) {
    const r = spawnSync(
      'npx',
      ['wrangler', 'd1', 'execute', 'posku-db', '--remote', '--file', OUT_SQL],
      { stdio: 'inherit', cwd: root }
    );
    process.exit(r.status ?? 1);
  }
}

main();
