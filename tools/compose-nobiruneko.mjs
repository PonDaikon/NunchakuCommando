// のび〜るねこ の広報素材を、Unity で撮った元画像から組み立てる。
//   node tools/compose-nobiruneko.mjs
// 元画像:   G:/Unity/NobiruNeko/Promo/capture-20261215-full （PromoCapture.cs の出力。ゲームの実際の画面）
// 書き出し: G:/Unity/NobiruNeko/Promo/deliverables/（原寸 PNG・MP4。Steam・SNS・広告・PV に流用する元）
//           wordpress/content/media/nobiruneko/（サイト用 webp・mp4）
// キービジュアル・キャラクター・ステージ・OGP は「構成した広報画像」、shot-*.webp は「実際のプレイ画面」。
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const PROMO = process.env.PROMO || 'G:/Unity/NobiruNeko/Promo';
const SRC = path.join(PROMO, 'capture-20261215-full');
const VID = path.join(PROMO, 'capture-20261215-video', 'video');
const OUT = path.join(PROMO, 'deliverables');
const WEB = path.resolve('wordpress/content/media/nobiruneko');
const FONT = pathToFileURL('G:/Unity/NobiruNeko/Assets/_Project/Resources/Fonts/MPLUSRounded1c-ExtraBold.ttf').href;
const FONT_B = pathToFileURL('G:/Unity/NobiruNeko/Assets/_Project/Resources/Fonts/MPLUSRounded1c-Bold.ttf').href;
const exe = process.env.BROWSER || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
for (const d of [OUT, path.join(OUT, 'screenshots'), path.join(OUT, 'video'), WEB]) fs.mkdirSync(d, { recursive: true });

const img = (rel) => pathToFileURL(path.join(SRC, rel)).href;

// ゲーム内のタイトルロゴと同じ書体・配色（M PLUS Rounded 1c ExtraBold・1 文字ずつ色・白ふち）
const LOGO_COLORS = ['#ee8a78', '#f2b544', '#f4a6b8', '#6cc59a', '#6aaee0', '#a98ad8'];
const logo = (size, extra = '') => `<div class="logo" style="font-size:${size}px;${extra}">${[...'のび〜るねこ'].map((c, i) => `<span style="color:${LOGO_COLORS[i]}">${c}</span>`).join('')}</div>`;
const BASE_CSS = `
@font-face{font-family:MR;src:url(${FONT})}
@font-face{font-family:MRB;src:url(${FONT_B})}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:100%;height:100%;overflow:hidden;background:#fbf3ea;font-family:MRB,sans-serif;color:#5a4650}
.logo{font-family:MR;line-height:1;letter-spacing:-.02em;white-space:nowrap;filter:drop-shadow(0 .05em 0 #6b5560)}
.logo span{-webkit-text-stroke:.16em #fff;paint-order:stroke fill;display:inline-block}
.logo span:nth-child(odd){transform:rotate(-3deg)}
.logo span:nth-child(even){transform:rotate(3deg) translateY(.03em)}
.sub{font-family:MRB;letter-spacing:.32em;color:#fff;background:#5a4650;border-radius:999px;display:inline-block}
.note{position:absolute;font-family:MRB;color:rgba(90,70,80,.75)}
.ph{position:absolute;background-size:cover;background-position:center}
`;

const browser = await chromium.launch({ executablePath: exe, headless: true });
const page = await browser.newPage({ deviceScaleFactor: 1 });

async function render(name, w, h, body, { web, webW, q = 0.86, css = '' } = {}) {
  await page.setViewportSize({ width: w, height: h });
  // file:// の画像を読めるよう、HTML もファイルに書いてから開く（about:blank からは file:// を読めない）
  const tmp = path.join(OUT, '_compose.html');
  fs.writeFileSync(tmp, `<!doctype html><html><head><meta charset="utf-8"><style>${BASE_CSS}${css}</style></head><body>${body}</body></html>`);
  await page.goto(pathToFileURL(tmp).href, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(150);
  const png = await page.screenshot({ type: 'png' });
  fs.writeFileSync(path.join(OUT, name + '.png'), png);
  if (web) await toWebp(png, path.join(WEB, web), webW || w, q);
  console.log('作成', name, web || '');
}

// PNG → webp（ブラウザの canvas で縮小・変換）
const conv = await browser.newPage();
async function toWebp(buf, dest, w, q = 0.86, type = 'image/webp') {
  const data = 'data:image/png;base64,' + buf.toString('base64');
  const out = await conv.evaluate(async ({ data, w, q, type }) => {
    const im = new Image(); im.src = data; await im.decode();
    const h = Math.round(im.height * w / im.width);
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
    // 色が少し浅いので、ほんの少しだけ締める（広報用の仕上げ。ゲーム本体は変えない）
    g.filter = 'contrast(1.06) saturate(1.08)';
    g.drawImage(im, 0, 0, w, h);
    return c.toDataURL(type, q);
  }, { data, w, q, type });
  fs.writeFileSync(dest, Buffer.from(out.split(',')[1], 'base64'));
}

// ---- 0. スマホのファーストビュー用（縦 4:5・ロゴなし。ロゴはサイト側で重ねる）
//   ONLY=hero node tools/compose-nobiruneko.mjs で hero-tall / hero-wide だけ作り直せる
async function heroTall() {
  await render('hero-tall-1440x1800', 1440, 1800, `
  <div class="ph" style="inset:0;background-image:url(${img('kv/sumo_07.5_hero.png')});background-size:auto 1800px;background-position:58% 0"></div>
  <div class="note" style="right:44px;top:240px;font-size:30px;color:rgba(90,70,80,.72)">開発中の画面です</div>`,
  { web: 'hero-tall.webp', webW: 1080 });
}
// 作品ページ・作品欄の横長の絵（ロゴなし。PC のファーストビューはサイト側でロゴを重ねるので、kv-wide を使うとロゴが二重になる）
async function heroWide() {
  await render('hero-wide-3840x2160', 3840, 2160, `
  <div class="ph" style="inset:0;background-image:url(${img('kv/sumo_07.5_hero.png')})"></div>
  <div class="note" style="right:60px;bottom:40px;font-size:34px">開発中の画面です</div>`,
  { web: 'hero-wide.webp', webW: 2400 });
}
if (process.env.ONLY === 'hero') { await heroTall(); await heroWide(); await browser.close(); process.exit(0); }
// ONLY=video node tools/compose-nobiruneko.mjs で 動画と ポスターだけ（画像は そのまま）
if (process.env.ONLY !== 'video') {
await heroTall();
await heroWide();

// ---- 1. 実際のプレイ画面（そのまま。トリミングもしない）
const SHOTS = [
  ['sumo_07.5_low', 'ねこねこ おおずもう'],
  ['tug_13.6_rope', 'のびのび つなひき'],
  ['chairs_11.5_low', 'ねこいすとりゲーム'],
  ['ball_11.0_low', 'けいとだま サッカー'],
  ['water_15.0_low', 'びしょぬれ だいさくせん'],
  ['fish_12.5_low', 'おさかな そうだつせん'],
  ['tiles_11.6_hero', 'あしもとが なくなるにゃ！'],
  ['spin_09.0_low', 'ぐるぐる パニック'],
  ['plush_15.0_hero', 'ぬいぐるみ だいさくせん'],
  ['race_11.0_hero', 'ねこねこ しょうがいぶつ レース'],
];
for (const [id] of SHOTS) {
  const buf = fs.readFileSync(path.join(SRC, 'stills', id + '.png'));
  fs.writeFileSync(path.join(OUT, 'screenshots', id + '.png'), buf);
  const game = id.split('_')[0];
  await toWebp(buf, path.join(WEB, `shot-${game}.webp`), 1600, 0.84);
}
console.log('プレイ画面', SHOTS.length, '枚');

// ---- 2. キービジュアル（横）: 実際の対戦画面（4K）を大きく。ロゴを左上に
await render('kv-wide-3840x2160', 3840, 2160, `
  <div class="ph" style="inset:0;background-image:url(${img('kv/sumo_07.5_hero.png')})"></div>
  <div class="ph" style="inset:0;background:radial-gradient(120% 90% at 0% 0%,rgba(251,243,234,.96) 0,rgba(251,243,234,.75) 26%,rgba(251,243,234,0) 52%)"></div>
  <div style="position:absolute;left:180px;top:170px">
    ${logo(330)}
    <div class="sub" style="font-size:58px;padding:18px 54px;margin:70px 0 0 20px">NOBIRU NEKO</div>
  </div>
  <div class="note" style="right:60px;bottom:40px;font-size:34px">開発中の画面です</div>`,
  { web: 'kv-wide.webp', webW: 2400 });

// ---- 3. キービジュアル（縦・スマホ）: ロゴ ＋ 伸びた ねこ を中心に切り出し
await render('kv-tall-1440x2560', 1440, 2560, `
  <div class="ph" style="left:0;right:0;top:620px;bottom:0;background-image:url(${img('kv/sumo_07.5_hero.png')});background-size:auto 2040px;background-position:56% 0"></div>
  <div class="ph" style="left:0;right:0;top:600px;height:300px;background:linear-gradient(#fbf3ea,rgba(251,243,234,0))"></div>
  <div style="position:absolute;left:0;right:0;top:200px;text-align:center">
    ${logo(200)}
    <div class="sub" style="font-size:40px;padding:12px 40px;margin-top:56px">NOBIRU NEKO</div>
  </div>
  <div class="note" style="right:40px;bottom:30px;font-size:28px;color:rgba(255,255,255,.85)">開発中の画面です</div>`,
  { web: 'kv-tall.webp', webW: 1080 });

// ---- 4. キャラクター紹介（ゲーム内の ねこ を正面から。スキン名はゲーム内の表記）
const CAST = [
  ['cast_0_siamese_portrait', 'シャムねこ'], ['cast_1_bee_portrait', 'はちねこ'], ['cast_2_black_portrait', 'くろねこ'], ['cast_3_robot_portrait', 'ロボねこ'],
  ['cast_5_pudding_portrait', 'ぷりんねこ'], ['cast_6_dino_portrait', 'きょうりゅうねこ'], ['cast_1_galaxy_portrait', 'ぎんがねこ'], ['cast_3_panda_portrait', 'パンダねこ'],
];
await render('characters-2400x1600', 2400, 1600, `
  <div style="position:absolute;left:110px;top:80px;display:flex;align-items:baseline;gap:40px">${logo(110)}<div style="font-size:46px">着せかえで、きみだけの ねこに。</div></div>
  <div style="position:absolute;left:110px;right:110px;top:290px;display:grid;grid-template-columns:repeat(4,1fr);gap:36px 40px">
    ${CAST.map(([f, n], i) => `<figure style="text-align:center"><div style="aspect-ratio:1/1;border-radius:46px;overflow:hidden;background:url(${img('cast/' + f + '.png')}) center/112%;box-shadow:0 10px 0 ${LOGO_COLORS[i % 6]}"></div><figcaption style="font-size:36px;margin-top:22px">${n}</figcaption></figure>`).join('')}
  </div>
  <div class="note" style="right:60px;bottom:28px;font-size:26px">ゲーム内の画面から構成・開発中</div>`,
  { web: 'characters.webp', webW: 1800, css: '' });

// ---- 5. ステージ紹介（ミニゲームの全体図を 3×3）
const STAGES = [
  ['sumo_12.5_wide', 'ねこねこ おおずもう'], ['tug_16.0_hero', 'のびのび つなひき'], ['ball_13.5_wide', 'けいとだま サッカー'],
  ['chairs_09.0_wide', 'ねこいすとりゲーム'], ['deliver_10.5_wide', 'おとどけ ねこびん'], ['plush_12.5_wide', 'ぬいぐるみ だいさくせん'],
  ['tiles_11.6_wide', 'あしもとが なくなるにゃ！'], ['spin_09.0_wide', 'ぐるぐる パニック'], ['territory_16.5_wide', 'ナワバリ大作戦'],
];
await render('stages-2400x1700', 2400, 1700, `
  <div style="position:absolute;left:110px;top:70px;font-size:64px;font-family:MR">リビングが、13の あそび場に。</div>
  <div style="position:absolute;left:110px;right:110px;top:200px;display:grid;grid-template-columns:repeat(3,1fr);gap:30px">
    ${STAGES.map(([f, n]) => `<figure><div style="aspect-ratio:16/9;border-radius:28px;background:url(${img('stills/' + f + '.png')}) center/cover"></div><figcaption style="font-size:30px;margin-top:12px">${n}</figcaption></figure>`).join('')}
  </div>
  <div class="note" style="right:60px;bottom:24px;font-size:24px">ゲーム内の画面から構成・開発中</div>`,
  { web: 'stages.webp', webW: 1800 });

// ---- 6. OGP（1200×630）
await render('og-1200x630', 1200, 630, `
  <div class="ph" style="inset:0;background-image:url(${img('kv/sumo_07.5_hero.png')});background-size:auto 900px;background-position:30% 62%;left:380px"></div>
  <div class="ph" style="inset:0;background:linear-gradient(90deg,rgba(251,243,234,.97) 0,rgba(251,243,234,.9) 38%,rgba(251,243,234,0) 66%)"></div>
  <div style="position:absolute;left:70px;top:150px">${logo(118)}
    <div style="font-size:34px;margin:52px 0 0 6px;line-height:1.5">のびて、つかんで、<br>みんなで わちゃわちゃ。</div></div>`,
  { web: 'og.webp', webW: 1200 });
// OGP は jpg も（SNS によっては webp を読まない）
await toWebp(fs.readFileSync(path.join(OUT, 'og-1200x630.png')), path.join(WEB, 'og.jpg'), 1200, 0.88, 'image/jpeg');

// ---- 6b. タイトルロゴ（背景が透明な PNG。作品ページのファーストビュー用）
{
  const tmp = path.join(OUT, '_compose.html');
  fs.writeFileSync(tmp, `<!doctype html><html><head><meta charset="utf-8"><style>${BASE_CSS} html,body{background:transparent}</style></head><body><div style="padding:40px 50px 60px">${logo(220)}</div></body></html>`);
  await page.setViewportSize({ width: 1600, height: 420 });
  await page.goto(pathToFileURL(tmp).href, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  const el = await page.$('body > div');
  const png = await el.screenshot({ type: 'png', omitBackground: true });
  fs.writeFileSync(path.join(OUT, 'logo-transparent.png'), png);
  fs.writeFileSync(path.join(WEB, 'logo.png'), png);
  console.log('作成 logo-transparent');
}

}

// ---- 7. 動画（原寸 1080p はそのまま保管。サイトには 720p の軽い版）
const VIDEOS = ['sumo', 'tug', 'chairs', 'water', 'fish', 'ball', 'snow', 'plush', 'spin', 'race', 'territory'];
for (const v of VIDEOS) {
  for (const s of ['', '_web']) {
    const f = path.join(VID, v + s + '.mp4');
    if (fs.existsSync(f)) fs.copyFileSync(f, path.join(OUT, 'video', v + s + '.mp4'));
  }
}
// サイトの 4 本（2026-12-15: 障害物レース・ナワバリ・つなひき・びしょぬれ。おおずもう・いすとりは掲載をやめたが、原本は Promo に保管）
// 障害物レース・ナワバリは 撮り直し（Promo/capture-20261215-video3。群れを 追う カメラ）から、いちばん 良い 区間を 選んだ
const VID3 = path.join(PROMO, 'capture-20261215-video3', 'video');
const SITE = { race: path.join(VID3, 'race_pack_web_00.mp4'), territory: path.join(VID3, 'territory_zone_web_10.mp4'), tug: path.join(VID, 'tug_web.mp4'), water: path.join(VID, 'water_web.mp4') };
for (const [v, f] of Object.entries(SITE)) fs.copyFileSync(f, path.join(WEB, `play-${v}.mp4`));
for (const f of fs.readdirSync(VID3)) fs.copyFileSync(path.join(VID3, f), path.join(OUT, 'video', f));

// 動画のポスター画像（動画の 1 秒目）
const vp = await browser.newPage({ viewport: { width: 1280, height: 720 } });
for (const v of Object.keys(SITE)) {
  const tmp = path.join(OUT, '_poster.html');
  fs.writeFileSync(tmp, `<body style="margin:0;background:#000"><video id="v" muted preload="auto" src="${pathToFileURL(path.join(WEB, `play-${v}.mp4`)).href}" style="width:1280px;height:720px;display:block"></video></body>`);
  await vp.goto(pathToFileURL(tmp).href);
  await vp.evaluate(() => new Promise((ok) => { const v = document.getElementById('v'); v.addEventListener('seeked', ok, { once: true }); if (v.readyState >= 2) v.currentTime = 1; else v.addEventListener('loadeddata', () => { v.currentTime = 1; }, { once: true }); setTimeout(ok, 8000); }));
  await toWebp(await vp.screenshot({ type: 'png' }), path.join(WEB, `play-${v}-poster.webp`)  /* mp4 と別の名前にする（画像のスラッグは拡張子を除いた名前なので、同じ名前だと動画と取り違える） */, 1280, 0.8);
}
console.log('動画', VIDEOS.length, '本（サイト用 4 本）');
for (const f of ['_compose.html', '_poster.html']) fs.rmSync(path.join(OUT, f), { force: true });
await browser.close();
