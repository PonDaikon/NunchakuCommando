// ゲーム『必殺技発動！』のロゴ・カード画像・ゲーム画面を、公式サイトに同期する。正本はゲームだけ（サイト側で作らない・直さない）。
//   node tools/sync-game-assets.mjs            … 公開中のゲームから取り込み、サイトの内容（HTML）を作り直す（WordPress はまだ変わらない）
//   node tools/sync-game-assets.mjs --check    … 更新漏れを調べるだけ（あれば終了コード 3）。--live を付けると公開中のページも調べる
//   node tools/sync-game-assets.mjs --publish  … 取り込み → 作り直し → WordPress へ反映（変わったものが無ければ何もしない。--force で必ず反映）
//   --shots <フォルダ>  … ゲーム画面の撮り直しを取り込む（Hissatsuwaza の tools/site-shots.mjs の出力。<言語>-title.png など）
//   --stamp <画像・動画,…> … 撮り直した画像・動画（content/media/ からの名前）を、今のロゴで作ったものとして台帳に記録する
//   ロゴの正本: ゲームのリポジトリの design/logo/official.json（tools/game-logos.mjs）
//   台帳: content/game-media.json … ロゴが写っている画像・動画と、そのときのロゴ。ロゴが変わると --check が全部を挙げる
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
import { CODE, officialLogos, webLogo, gameFile, sha } from './game-logos.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONTENT = path.join(ROOT, 'wordpress/content');
const M = path.join(CONTENT, 'media');
const MANIFEST = path.join(CONTENT, 'game-assets.json');
const LEDGER = path.join(CONTENT, 'game-media.json');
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
const OG_VERSION = 2;
const SHOTS = ['board', 'title', 'swap', 'spell-check', 'cutin', 'result'], WITH_LOGO = ['title', 'cutin'];
const ledger = fs.existsSync(LEDGER) ? JSON.parse(fs.readFileSync(LEDGER, 'utf8')) : { files: {} };
const logos = officialLogos();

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
const staleLogo = Object.keys(CODE).filter((L) => old.logos?.[L] !== logos[L].sha256 || old.ogVersion !== OG_VERSION);
if (has('check')) {
  process.exitCode = (await check()) ? 3 : 0;
} else {
const next = { _note: 'tools/sync-game-assets.mjs が書き出す（手で直さない）', source: src, kvVersion: KV_VERSION, ogVersion: OG_VERSION, logos: Object.fromEntries(Object.keys(CODE).map((L) => [L, logos[L].sha256])), ...Object.fromEntries(['ja', ...Object.keys(LANGS)].map((L) => [L, old[L] ?? {}])) };
const put = (L, name, ext, buf) => {
  const rel = `game/${L}/${name}-${hash(buf)}.${ext}`, f = path.join(M, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  for (const x of fs.readdirSync(path.dirname(f))) if (x.startsWith(`${name}-`) && x !== path.basename(f)) fs.rmSync(path.join(path.dirname(f), x));
  fs.writeFileSync(f, buf);
  return rel;
};
const sharp = loadSharp(opt('modules', 'G:/Hissatsuwaza'));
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
  }
  next[L] = { ...next[L], ...out };
  console.log('取り込み', L, Object.values(out).map((f) => `${path.basename(f)} ${Math.round(fs.statSync(path.join(M, f)).size / 1024)}KB`).join(', '));
}
// ロゴと共有用の画像（ロゴ・メインビジュアルのどちらが変わっても作り直す）
for (const L of Object.keys(CODE)) {
  if (!staleLogo.includes(L) && (L === 'ja' || !stale.includes(L))) continue;
  next[L].logo = put(L, 'logo', 'webp', await webLogo(sharp, logos[L].buf()));
  next[L].og = put(L, 'og', 'jpg', await makeOg(sharp, path.join(M, next[L]['kv-wide'] ?? 'hissatsuwaza-kv-wide.webp'), fs.readFileSync(path.join(M, next[L].logo))));
  console.log('ロゴ', L, logos[L].file, '→', next[L].logo, next[L].og);
}
// ゲーム画面の撮り直し
let shot = 0;
if (has('shots')) for (const [L, code] of Object.entries(CODE)) for (const k of SHOTS) {
  const f = path.join(opt('shots'), `${code}-${k}.png`);
  if (!fs.existsSync(f)) { console.log('画面なし', f); continue; }
  const before = next[L].shots?.[k];
  (next[L].shots ??= {})[k] = put(L, `shot-${k}`, 'webp', await sharp(f).webp({ quality: 82, effort: 6 }).toBuffer());
  if (before && before !== next[L].shots[k]) delete ledger.files[before];
  ledger.files[next[L].shots[k]] = WITH_LOGO.includes(k) ? { lang: L, logo: logos[L].sha256 } : { lang: L, logo: null };
  shot++;
}
if (has('stamp')) for (const f of opt('stamp').split(',')) {
  if (!fs.existsSync(path.join(M, f))) throw new Error(`ありません: ${f}`);
  ledger.retired = (ledger.retired ?? []).filter((x) => x !== f);
  ledger.files[f] = { lang: 'ja', ...ledger.files[f], logo: logos[ledger.files[f]?.lang ?? 'ja'].sha256 };
}
if (shot || has('stamp')) fs.writeFileSync(LEDGER, JSON.stringify({ ...ledger, files: Object.fromEntries(Object.entries(ledger.files).sort()) }, null, 1) + '\n');
const changed = stale.length || staleLogo.length || shot;
if (changed) fs.writeFileSync(MANIFEST, JSON.stringify(next, null, 1) + '\n');
else console.log('ロゴとカード画像は最新です');

// 2. 日本語の作品ページ・記事は手書きなので、画像の名前だけを入れ替える（同じ画像なら変わらない）
const names = (s) => s.replace(/game\/ja\/(logo|og|shot-(?:board|title|swap|spell-check|cutin|result))-[0-9a-f]{8}\.(?:webp|jpg)/g, (m, k) => (k.startsWith('shot-') ? next.ja.shots?.[k.slice(5)] : next.ja[k]) ?? m);
const jaPosts = [];
for (const f of fs.readdirSync(path.join(CONTENT, 'posts')).filter((x) => /^[^.]+\.html$/.test(x))) {
  const p = path.join(CONTENT, 'posts', f), a = fs.readFileSync(p, 'utf8'), b = names(a);
  if (a !== b) { fs.writeFileSync(p, b); jaPosts.push(f); }
}
const ja = path.join(CONTENT, 'games/hissatsuwaza.html'), html = fs.readFileSync(ja, 'utf8');
const html2 = names(html).replace(/\{\{media:(?:cards\/(\w+)|game\/ja\/(\w+)-[0-9a-f]{8})\.webp\}\}/g, (m, a, b) => (next.ja[(a ?? b).toUpperCase()] ? `{{media:${next.ja[(a ?? b).toUpperCase()]}}}` : m));
if (html2 !== html) fs.writeFileSync(ja, html2);
// 3. 外国語のページを作り直す
const run = (...a) => execFileSync(process.execPath, a, { cwd: ROOT, stdio: 'inherit' });
run('tools/build-translations.mjs');
// 4. WordPress へ（2回目でリンクと新しい画像がそろう）
if (has('publish') && (changed || has('force'))) {
  for (let i = 0; i < 2; i++) run('tools/wp.mjs', 'sync', '--only', 'games,pages,posts', '--langs', Object.keys(LANGS).join(','));
  if (html2 !== html) run('tools/wp.mjs', 'sync', '--only', 'games', '--langs', 'ja', '--match', 'hissatsuwaza');
  for (const f of jaPosts) run('tools/wp.mjs', 'sync', '--only', 'posts', '--langs', 'ja', '--match', f);
  console.log('WordPress に反映しました。内容を確認して、git でコミットしてください');
}
}

/** 更新漏れの検査。問題の数を返す */
async function check() {
  const ng = [], note = [];
  if (stale.length) ng.push(`カード画像・メインビジュアルが古い言語: ${stale.join(', ')}`);
  if (staleLogo.length) ng.push(`ロゴ・共有用の画像が古い言語: ${staleLogo.join(', ')}`);
  // 公開する内容で使っている画像・動画を全部拾い、台帳のロゴと比べる
  const used = new Map();
  const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else if (e.name.endsWith('.html')) for (const m of fs.readFileSync(f, 'utf8').matchAll(/(?:media:|"featured":\s*")([\w./-]+\.(?:webp|png|jpe?g|mp4))/g)) used.set(m[1], [...(used.get(m[1]) ?? []), path.relative(CONTENT, f)]); } };
  for (const d of ['games', 'pages', 'posts']) walk(path.join(CONTENT, d));
  const generated = new Set(Object.keys(CODE).flatMap((L) => Object.entries(old[L] ?? {}).filter(([k]) => k !== 'shots').map(([, v]) => v)));
  for (const [f, where] of used) {
    if (generated.has(f) || /^(nobiruneko|cards)\//.test(f)) continue;
    const x = ledger.files[f];
    if (!x) ng.push(`台帳（content/game-media.json）に無い画像・動画: ${f}（${where[0]}）`);
    else if (x.logo && x.logo !== logos[x.lang].sha256) ng.push(`前のロゴが写っている: ${f}（${[...new Set(where)].slice(0, 3).join(', ')}）→ 撮り直して --shots か --stamp`);
  }
  for (const f of used.keys()) if (/(^|\/)(game\/[\w-]+\/(logo|og)-)/.test(f) && !generated.has(f)) ng.push(`今の版ではないロゴ・共有画像を参照: ${f}`);
  // ゲーム本番が配っているロゴ（配信用の画像）が、リポジトリのものと同じか
  for (const [L, x] of Object.entries(logos)) {
    if (!x.web) continue;
    const repo = sha(gameFile(`apps/client/public/${x.web}`)).slice(0, 16), live = list.get(x.web);
    if (live !== repo) note.push(`ゲーム（${FROM}）のロゴがリポジトリと違う: ${L}（ゲーム側の公開待ち）`);
  }
  if (has('live')) {
    const site = opt('site', 'https://nunchaku-commando.com');
    const id = (f) => f.replace(/\.[^.]+$/, '').replace(/[^a-z0-9-]+/gi, '-').toLowerCase();
    for (const L of Object.keys(CODE)) {
      const pre = L === 'ja' ? '' : `/${L}`, suf = L === 'ja' ? '' : `-${L}`;
      for (const u of [`${pre}/`, `${pre}/games/hissatsuwaza${suf}/`]) {
        const r = await fetch(site + u), t = await r.text();
        if (!r.ok) { ng.push(`公開ページ ${u}: ${r.status}`); continue; }
        if (!t.includes(id(old[L].logo))) ng.push(`公開ページ ${u} に今のロゴが無い`);
        const og = t.match(/property="og:image" content="([^"]+)"/)?.[1] ?? '';
        if ((L !== 'ja' || u !== `${pre}/`) && !og.includes(id(old[L].og))) ng.push(`公開ページ ${u} の共有画像が違う: ${og}`);
      }
    }
    // サイトマップの全ページに、今の版ではない画像・使うのをやめた画像（台帳の retired）が残っていないか
    const locs = async (u) => [...(await (await fetch(u)).text()).matchAll(/<loc>([^<]+)/g)].map((m) => m[1]);
    const pages = new Set([`${site}/`]);
    for (const x of await locs(`${site}/wp-sitemap.xml`)) for (const u of await locs(x)) pages.add(u);
    const now = new Set(Object.keys(CODE).flatMap((L) => [old[L].logo, old[L].og, ...Object.values(old[L].shots ?? {})].map(id)));
    const gone = (ledger.retired ?? []).map(id);
    for (const u of pages) {
      const r = await fetch(u), t = await r.text();
      if (!r.ok) { ng.push(`公開ページ ${decodeURI(u)}: ${r.status}`); continue; }
      const bad = new Set([...t.matchAll(/game-[a-z-]+?-(?:logo|og|shot-[a-z-]+?)-[0-9a-f]{8}/g)].map((m) => m[0]).filter((x) => !now.has(x)));
      for (const m of t.matchAll(/\/uploads\/[\w/-]*?\/([\w-]+?)(?:-\d+x\d+)?\.(?:webp|png|jpe?g|mp4)/g)) if (gone.includes(m[1]) || /^i18n\d*-/.test(m[1])) bad.add(m[1]);
      if (bad.size) ng.push(`公開ページ ${decodeURI(u)} に前の画像: ${[...bad].join(', ')}`);
    }
    console.log(`公開ページ ${pages.size} 件を確認`);
  }
  for (const x of note) console.log('お知らせ:', x);
  console.log(ng.length ? `更新漏れ ${ng.length}件\n- ${ng.join('\n- ')}\n→ node tools/sync-game-assets.mjs --publish（画面・映像は撮り直し。docs/LOCALIZATION.md）` : '公式サイトのロゴ・カード・共有画像・ゲーム画面・映像は、ゲームの正本と同じ版です');
  return ng.length;
}
