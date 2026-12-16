// 『必殺技発動！』の正式ロゴ。正本はゲームの GitHub リポジトリの design/logo/official.json（言語 → 画像・sha256）だけ。
// 公式サイトに旧ロゴのファイルや別の版を持たない。読むのは Push 済みの develop（手元の作業中のファイルは読まない）。
//   --game <フォルダ>     … ゲームのリポジトリ（既定 G:/Hissatsuwaza）
//   --game-ref <ブランチ> … 既定 origin/develop
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
const args = process.argv.slice(2);
const opt = (k, d) => (args.includes(`--${k}`) ? args[args.indexOf(`--${k}`) + 1] : d);
export const CODE = { ja: 'ja', en: 'en', ko: 'ko', 'zh-hans': 'zh-Hans', 'zh-hant': 'zh-Hant', th: 'th' };
/** 各言語の正式タイトル（docs/LOCALIZATION.md）。正本の一覧のタイトルと違えば止める */
export const TITLE = { ja: '必殺技発動！', en: 'SIGNATURE STRIKE!', ko: '필살기 발동!', 'zh-hans': '必杀技发动！', 'zh-hant': '必殺技發動！', th: 'ปลดปล่อยท่าไม้ตาย!' };
const GAME = opt('game', 'G:/Hissatsuwaza'), REF = opt('game-ref', 'origin/develop');
const git = (...a) => execFileSync('git', ['-C', GAME, ...a], { maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] });
export const sha = (b) => createHash('sha256').update(b).digest('hex');
export const gameFile = (rel, ref = REF) => git('show', `${ref}:${rel}`);
/** { ja: { file, sha256, web, buf() } … } */
export function officialLogos() {
  git('fetch', '-q', 'origin');
  const { logos } = JSON.parse(gameFile('design/logo/official.json').toString('utf8'));
  return Object.fromEntries(Object.entries(CODE).map(([L, code]) => {
    const x = logos[code];
    if (!x) throw new Error(`正本の一覧に ${code} のロゴがありません`);
    if (x.title.normalize('NFKC') !== TITLE[L].normalize('NFKC')) throw new Error(`${code}: 正式タイトルが違います（${x.title} ≠ ${TITLE[L]}）`);
    return [L, { ...x, buf: () => {
      const b = gameFile(x.file.includes('/') ? x.file : `design/logo/${x.file}`);
      if (sha(b) !== x.sha256) throw new Error(`${code}: ロゴの画像が一覧の sha256 と違います`);
      return b;
    } }];
  }));
}
/** 文字のある範囲に少しだけ余白を付けて切り出す（ごく薄い光のにじみは数えない）。縦横比・色・透過は変えない */
export async function cropLogo(sharp, buf, pad = 8) {
  const { data, info } = await sharp(buf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let x0 = info.width, y0 = info.height, x1 = 0, y1 = 0;
  for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) {
    if (data[(y * info.width + x) * 4 + 3] <= 40) continue;
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad);
  x1 = Math.min(info.width - 1, x1 + pad); y1 = Math.min(info.height - 1, y1 + pad);
  return sharp(buf).extract({ left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 }).png().toBuffer();
}
export const webLogo = async (sharp, buf) => sharp(await cropLogo(sharp, buf)).resize({ width: 1280, withoutEnlargement: true }).webp({ quality: 88, alphaQuality: 100, effort: 6 }).toBuffer();
