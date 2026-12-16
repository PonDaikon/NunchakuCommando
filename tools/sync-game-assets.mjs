// ゲーム『必殺技発動！』のカード画像を、公式サイトに同期する。カード画像の正本はゲームだけ（サイト側で作らない・直さない）。
//   node tools/sync-game-assets.mjs            … 公開中のゲームから取り込み、サイトの内容（HTML）を作り直す（WordPress はまだ変わらない）
//   node tools/sync-game-assets.mjs --check    … 変わったものがあるかを調べるだけ（あれば終了コード 3）
//   node tools/sync-game-assets.mjs --publish  … 取り込み → 作り直し → WordPress へ反映（変わったものが無ければ何もしない。--force で必ず反映）
//   --from <URL>      … 取り込み元（既定は本番のゲーム。サイトに載るのは必ず公開済みのカードになる）
//   --from-dir <フォルダ> … 手元のビルドから（apps/client/dist。公開前の確認用）
// 取り込むもの: 作品ページのカード紹介の8枚と、キービジュアルのカード。日本語以外のキービジュアルはカードの文字だけを置き換えて作る（kv-cards.mjs）。
// ファイル名に中身のハッシュを入れる。カードが変わると名前も変わるので、WordPress・ブラウザ・CDN に古い画像が残らない。
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { kvWithCards, loadSharp } from './kv-cards.mjs';
import { makeOg } from './i18n-media.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONTENT = path.join(ROOT, 'wordpress/content');
const M = path.join(CONTENT, 'media');
const MANIFEST = path.join(CONTENT, 'game-assets.json');
const args = process.argv.slice(2);
const has = (k) => args.includes(`--${k}`);
const opt = (k, d) => (has(k) ? args[args.indexOf(`--${k}`) + 1] : d);
const FROM = opt('from', 'https://hissatsuwaza.nunchaku-commando.com/').replace(/\/?$/, '/');
const DIR = opt('from-dir');
export const GALLERY = ['SK10', 'SK24', 'SK14', 'SP1', 'SP7', 'ITM1', 'ITM6', 'ITM15'];
const KV = ['SK28', 'SK10', 'SK24', 'SP1', 'SP4'];
const IDS = [...new Set([...GALLERY, ...KV])];
const LANGS = { en: 'en', ko: 'ko', 'zh-hans': 'zh-Hans', 'zh-hant': 'zh-Hant', th: 'th' };
const hash = (b) => createHash('sha256').update(b).digest('hex').slice(0, 8);
const read = async (rel) => {
  if (DIR) return fs.readFileSync(path.join(DIR, rel));
  const r = await fetch(FROM + rel);
  if (!r.ok || (!rel.endsWith('.json') && !/^image\//.test(r.headers.get('content-type') ?? ''))) throw new Error(`取り込めません: ${rel}（${r.status}）`);
  return Buffer.from(await r.arrayBuffer());
};
const old = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, 'utf8')) : { ja: {} };
const KV_VERSION = 1; // 作り方を変えたら上げる

// 1. 何が変わったか（ゲームの素材一覧のハッシュで比べる。画像は変わったときだけ取りに行く）
const list = new Map(JSON.parse((await read('asset-manifest.json')).toString('utf8')).files.map((f) => [f.url, f.hash]));
const src = {};
for (const [L, code] of [['ja', 'ja'], ...Object.entries(LANGS)]) {
  src[L] = {};
  for (const id of IDS) {
    const rel = `assets/${code === 'ja' ? '' : `locales/${code}/`}cards/large/${id}.webp`;
    if (!list.has(rel)) throw new Error(`ゲームにカードがありません: ${rel}`);
    src[L][id] = list.get(rel);
  }
}
const stale = Object.keys(src).filter((L) => JSON.stringify(src[L]) !== JSON.stringify(old.source?.[L]) || (L !== 'ja' && old.kvVersion !== KV_VERSION));
if (has('check')) {
  console.log(stale.length ? `公式サイトのカード画像が古い言語: ${stale.join(', ')}\n→ node tools/sync-game-assets.mjs --publish` : '公式サイトのカード画像は最新です');
  process.exit(stale.length ? 3 : 0);
}
const next = { _note: 'tools/sync-game-assets.mjs が書き出す（手で直さない）', source: src, kvVersion: KV_VERSION, ...Object.fromEntries(['ja', ...Object.keys(LANGS)].map((L) => [L, old[L] ?? {}])) };
const put = (L, name, ext, buf) => {
  const rel = `game/${L}/${name}-${hash(buf)}.${ext}`, f = path.join(M, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  for (const x of fs.readdirSync(path.dirname(f))) if (x.startsWith(`${name}-`) && x !== path.basename(f)) fs.rmSync(path.join(path.dirname(f), x));
  fs.writeFileSync(f, buf);
  return rel;
};
const sharp = stale.length ? loadSharp(opt('modules', 'G:/Hissatsuwaza')) : null;
for (const L of stale) {
  const code = L === 'ja' ? 'ja' : LANGS[L], bufs = {};
  for (const id of IDS) bufs[id] = await read(`assets/${code === 'ja' ? '' : `locales/${code}/`}cards/large/${id}.webp`);
  const out = {};
  for (const id of GALLERY) {
    const orig = path.join(M, `cards/${id}.webp`);
    // 日本語は今の画像と同じなら、これまでのファイル（URL）のまま
    out[id] = L === 'ja' && fs.readFileSync(orig).equals(bufs[id]) ? `cards/${id}.webp` : put(L, id.toLowerCase(), 'webp', bufs[id]);
  }
  if (L !== 'ja') {
    for (const k of ['wide', 'tall']) out[`kv-${k}`] = put(L, `kv-${k}`, 'webp', await (await kvWithCards(sharp, `hissatsuwaza-kv-${k}`, (id) => bufs[id])).webp({ quality: 88, effort: 6, smartSubsample: true }).toBuffer());
    const { mediaDir } = JSON.parse(fs.readFileSync(path.join(CONTENT, 'languages.json'), 'utf8'));
    out.og = put(L, 'og', 'jpg', await makeOg(sharp, path.join(M, out['kv-wide']), fs.readFileSync(path.join(M, mediaDir, L, 'logo.webp'))));
  }
  next[L] = out;
  console.log('取り込み', L, Object.values(out).map((f) => `${path.basename(f)} ${Math.round(fs.statSync(path.join(M, f)).size / 1024)}KB`).join(', '));
}
if (stale.length) fs.writeFileSync(MANIFEST, JSON.stringify(next, null, 1) + '\n');
else console.log('カード画像は最新です');

// 2. 日本語の作品ページは手書きなので、カードの画像の名前だけを入れ替える（同じ画像なら変わらない）
const ja = path.join(CONTENT, 'games/hissatsuwaza.html'), html = fs.readFileSync(ja, 'utf8');
const html2 = html.replace(/\{\{media:(?:cards\/(\w+)|game\/ja\/(\w+)-[0-9a-f]{8})\.webp\}\}/g, (m, a, b) => (next.ja[(a ?? b).toUpperCase()] ? `{{media:${next.ja[(a ?? b).toUpperCase()]}}}` : m));
if (html2 !== html) fs.writeFileSync(ja, html2);
// 3. 外国語のページを作り直す
const run = (...a) => execFileSync(process.execPath, a, { cwd: ROOT, stdio: 'inherit' });
run('tools/build-translations.mjs');
// 4. WordPress へ（2回目でリンクと新しい画像がそろう）
if (has('publish') && (stale.length || has('force'))) {
  for (let i = 0; i < 2; i++) run('tools/wp.mjs', 'sync', '--only', 'games,pages,posts', '--langs', Object.keys(LANGS).join(','));
  if (html2 !== html) run('tools/wp.mjs', 'sync', '--only', 'games', '--langs', 'ja', '--match', 'hissatsuwaza');
  console.log('WordPress に反映しました。内容を確認して、git でコミットしてください');
}
