// プレスキットを作る: 公式サイトとゲームの最新の素材から、wordpress/content/media/press/ に zip・見本画像を出す。
//   node tools/press-kit.mjs --game <Hissatsuwaza の作業場所> --phone <スマホ版の画面のフォルダ（Hissatsuwaza: node tools/site-shots.mjs <フォルダ> --phone --langs ja,en,ko,zh-Hans,zh-Hant,th）> --video <launch-pc.mp4 などのフォルダ> [--date 20261217]
// 入れるのは下の一覧だけ（フォルダごと写さない＝内部資料が混ざらない）。文章は wordpress/content/press/。
// zip と動画は大きいので Git に入れない（WordPress に上げる。作り直せる）。作り直したら --date を変える（同じ名前は上げ直されない）。
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { BlobWriter, Uint8ArrayReader, ZipWriter } from '@zip.js/zip.js';

const opt = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : d; };
const GAME = opt('game'), PHONE = opt('phone'), VIDEO = opt('video'), DATE = opt('date', '20261217');
const sharp = createRequire(path.resolve(GAME, 'package.json'))('sharp'); // sharp はゲームのリポジトリのものを使う
const C = path.resolve('wordpress/content'), M = path.join(C, 'media'), OUT = path.join(M, 'press');
fs.mkdirSync(OUT, { recursive: true });
const LANGS = { ja: 'ja', en: 'en', ko: 'ko', 'zh-hans': 'zh-Hans', 'zh-hant': 'zh-Hant', th: 'th' };
const zip = new ZipWriter(new BlobWriter('application/zip'), { level: 0 });
let n = 0;
const add = async (name, buf) => { await zip.add(name, new Uint8ArrayReader(new Uint8Array(buf))); n++; };
const jpg = (f) => sharp(f).jpeg({ quality: 92, chromaSubsampling: '4:4:4' }).toBuffer();
const find = (dir, start) => { const f = fs.readdirSync(dir).filter((x) => x.startsWith(start)); if (f.length !== 1) throw new Error(`${dir}: ${start} が ${f.length} 件`); return path.join(dir, f[0]); };

await add('README.txt', fs.readFileSync(path.join(C, 'press/readme.txt')));
for (const l of ['ja', 'en']) await add(`06_text/release_${l}.txt`, fs.readFileSync(path.join(C, `press/release_${l}.txt`)));
// ロゴは正本の一覧（official.json）のファイルだけ
const logos = fs.readdirSync(path.join(GAME, 'design/logo')).filter((f) => f.endsWith('.png'));
const LOGO = { ja: '_JA_', en: '_EN_', ko: '_KO_', 'zh-hans': '_ZH-HANS_', 'zh-hant': '_ZH-HANT_', th: '_TH_' };
const official = fs.readFileSync(path.join(GAME, 'design/logo/official.json'), 'utf8');
for (const [l, key] of Object.entries(LOGO)) {
  const f = logos.filter((x) => x.includes(key) && official.includes(x));
  if (f.length !== 1) throw new Error(`ロゴ ${l}: ${f.length} 件`);
  const b = fs.readFileSync(path.join(GAME, 'design/logo', f[0]));
  if (!(await sharp(b).stats()).isOpaque) await add(`01_logo/logo_${l}.png`, b); else throw new Error(`${f[0]} が透過ではありません`);
}
for (const [l, g] of Object.entries(LANGS)) {
  const d = path.join(M, 'game', l);
  const kv = (k) => (l === 'ja' ? path.join(M, `hissatsuwaza-kv-${k}.webp`) : find(d, `kv-${k}-`));
  await add(`02_keyvisual/keyvisual_wide_${l}.jpg`, await jpg(kv('wide')));
  await add(`02_keyvisual/keyvisual_tall_${l}.jpg`, await jpg(kv('tall')));
  await add(`02_keyvisual/ogp_${l}.jpg`, fs.readFileSync(find(d, 'og-')));
  for (const s of ['title', 'board', 'swap', 'spell-check', 'cutin', 'result']) await add(`03_screenshots/pc/${l}/${s}.jpg`, await jpg(find(d, `shot-${s}-`)));
  for (const s of ['board', 'swap', 'spell-check', 'cutin', 'result']) { // タイトルは推奨環境の案内が重なるので入れない
    const f = path.join(PHONE, `${g}-${s}.png`);
    if (fs.existsSync(f)) await add(`03_screenshots/phone/${l}/${s}.jpg`, await jpg(f)); else console.log(`スマホ版なし: ${l} ${s}`);
  }
}
for (const f of fs.readdirSync(path.join(VIDEO, 'supporter')).filter((x) => /\.(jpg|png|webp)$/.test(x))) await add(`04_supporter/${path.parse(f).name}.jpg`, await jpg(path.join(VIDEO, 'supporter', f)));
const CARDS = ['SK23', 'SK10', 'SK14', 'SP1', 'SP2', 'SP6', 'ITM1', 'ITM6', 'ITM13', 'ITM15'];
for (const [l, dir] of [['ja', 'cards/large'], ['en', 'locales/en/cards/large']]) for (const c of CARDS) await add(`05_cards/${l}/${c}.png`, await sharp(path.join(GAME, 'apps/client/public/assets', dir, `${c}.webp`)).png().toBuffer());
const buf = Buffer.from(await (await zip.close()).arrayBuffer());
fs.writeFileSync(path.join(OUT, `signature-strike-press-kit-${DATE}.zip`), buf);
for (const k of ['pc', 'sp']) {
  fs.copyFileSync(path.join(VIDEO, `launch-${k}.mp4`), path.join(OUT, `trailer-${k}-${DATE}.mp4`));
  await sharp(path.join(VIDEO, `launch-${k}.webp`)).webp({ quality: 85 }).toFile(path.join(OUT, `trailer-${k}-${DATE}-poster.webp`));
}
console.log(`${n} 件・${(buf.length / 1e6).toFixed(1)} MB`);
