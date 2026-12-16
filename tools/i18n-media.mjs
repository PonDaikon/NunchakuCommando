// 外国語のページの画像を作る: wordpress/content/media/i18n2/<言語>/
//   logo.webp            … ゲームのロゴ（Hissatsuwaza の design/localization/logos の採用版。余白だけ切る）
//   board / title / swap / spell-check / cutin / result .webp … 実際のゲーム画面（Hissatsuwaza の tools/site-shots.mjs で撮影）
// SNS の共有用の画像（1200×630。キービジュアル＋ロゴ）は makeOg。カードが変わるので tools/sync-game-assets.mjs が作る
// 使い方:
//   1. Hissatsuwaza: npm run build → npm run server → node tools/site-shots.mjs <フォルダ>
//   2. node tools/i18n-media.mjs --game <Hissatsuwaza のフォルダ> --shots <フォルダ> [--langs en,ko]
//   同じ名前の画像は WordPress 側で置き換わらない（wp.mjs はスラッグで探す）。差し替えるときは i18n3/ のように
//   フォルダ名を変え、content/languages.json の mediaDir を変える。
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIR = JSON.parse(fs.readFileSync(path.join(ROOT, 'wordpress/content/languages.json'), 'utf8')).mediaDir;
const M = path.join(ROOT, 'wordpress/content/media');
const args = process.argv.slice(2);
const opt = (k, d) => (args.includes(`--${k}`) ? args[args.indexOf(`--${k}`) + 1] : d);
const game = opt('game', 'G:/Hissatsuwaza');
const loadSharp = () => createRequire(path.join(opt('modules', 'G:/Hissatsuwaza'), 'package.json'))('sharp'); // 画像の変換はゲーム側の sharp を借りる
export async function makeOg(sharp, kvWide, logo) {
  // 共有用: 縦長のキービジュアルの上側（カード3枚）を右に、ロゴを左に置くと小さくなるので、カードの下に中央でロゴを重ねる
  const bg = await sharp(kvWide).resize(1200, 630, { fit: 'cover', position: 'right' }).modulate({ brightness: 0.72 }).toBuffer();
  const l = await sharp(logo).resize({ width: 860, height: 300, fit: 'inside' }).png().toBuffer();
  const lm = await sharp(l).metadata();
  const shade = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset=".3" stop-color="#05040a" stop-opacity="0"/><stop offset=".72" stop-color="#05040a" stop-opacity=".86"/></linearGradient></defs><rect width="1200" height="630" fill="url(#g)"/></svg>');
  return sharp(bg).composite([{ input: shade }, { input: l, left: Math.round((1200 - lm.width) / 2), top: 600 - lm.height }]).jpeg({ quality: 86, mozjpeg: true }).toBuffer();
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
async function main() {
const sharp = loadSharp();
const LOGO = { en: 'en-final', ko: 'ko-A', 'zh-hans': 'zh-Hans-A', 'zh-hant': 'zh-Hant-A', th: 'th-A' };
const CODE = { en: 'en', ko: 'ko', 'zh-hans': 'zh-Hans', 'zh-hant': 'zh-Hant', th: 'th' };
for (const L of opt('langs', Object.keys(LOGO).join(',')).split(',')) {
  const dir = path.join(M, DIR, L);
  fs.mkdirSync(dir, { recursive: true });
  const logo = await sharp(path.join(game, 'design/localization/logos', `${LOGO[L]}.webp`)).trim({ threshold: 12 }).png().toBuffer();
  await sharp(logo).resize({ width: 1280, withoutEnlargement: true }).webp({ quality: 86, alphaQuality: 90, effort: 6 }).toFile(path.join(dir, 'logo.webp'));
  const shots = opt('shots');
  if (shots) for (const k of ['board', 'title', 'swap', 'spell-check', 'cutin', 'result']) {
    const f = path.join(shots, `${CODE[L]}-${k}.png`);
    if (!fs.existsSync(f)) { console.log('画面なし', f); continue; }
    await sharp(f).webp({ quality: 82, effort: 6 }).toFile(path.join(dir, `${k}.webp`));
  }
  console.log(L, fs.readdirSync(dir).map((f) => `${f} ${Math.round(fs.statSync(path.join(dir, f)).size / 1024)}KB`).join(', '));
}
}
