// サイトの撮影（PC・スマホ）。node tools/shots.mjs <出力先> [--url http://127.0.0.1:9400] [--pages /,/games/hissatsuwaza/] [--full]
// 画像が読み込めていない <img> を数えて表示する（naturalWidth = 0）。
import { chromium } from 'playwright-core';
import fs from 'node:fs';
const args = process.argv.slice(2);
const out = args[0] || 'wordpress/local/shots';
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const base = opt('url', 'http://127.0.0.1:9400').replace(/\/$/, '');
const pages = opt('pages', '/,/games/hissatsuwaza/,/blog/,/how-to-play-hissatsuwaza/,/news/,/team/,/about/,/games/,/privacy-policy/').split(',');
const maxFrames = Number(opt('frames', '24'));
const exe = process.env.BROWSER || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
fs.mkdirSync(out, { recursive: true });
// --resolve <IP>: DNS 切り替え前に、本番のホスト名のまま別の IP（Xserver）を撮る
const resolveIp = opt('resolve');
const b = await chromium.launch({ executablePath: exe, headless: true, args: resolveIp ? [`--host-resolver-rules=MAP ${new URL(base).hostname} ${resolveIp}`] : [] });
const modes = { pc: { viewport: { width: 1440, height: 900 } }, sp: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } };
for (const [m, ctxOpt] of Object.entries(modes)) {
  const ctx = await b.newContext(ctxOpt);
  await ctx.addCookies([{ name: 'playground_auto_login_already_happened', value: '1', url: base }]);
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  for (const p of pages) {
    await page.goto(base + p, { waitUntil: 'load' });
    // 表示の演出を全部出す（撮影用）
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); }
      document.querySelectorAll('[data-reveal]').forEach((e) => e.classList.add('is-in'));
      document.querySelectorAll('img[loading=lazy]').forEach((i) => { i.loading = 'eager'; });
      await Promise.all([...document.images].map((i) => (i.complete ? null : new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 5000); }))));
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(900);
    const broken = await page.evaluate(() => [...document.images].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.currentSrc || i.src));
    const name = `${m}-${p.replace(/\W+/g, '-').replace(/^-|-$/g, '') || 'home'}`;
    // 画面の高さごとにスクロールして撮る（全体の一括撮影では画面外の画像が描かれないことがあるため）
    const vh = page.viewportSize().height;
    const total = await page.evaluate(() => document.documentElement.scrollHeight);
    let k = 0;
    for (let y = 0; y < total && k < maxFrames; y += vh, k++) {
      await page.evaluate((y) => window.scrollTo(0, y), y);
      await page.waitForTimeout(450);
      await page.screenshot({ path: `${out}/${name}-${String(k + 1).padStart(2, '0')}.png` });
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    console.log(m, p, broken.length ? 'BROKEN ' + broken.join(' ') : 'img ok', overflow > 0 ? `横はみ出し ${overflow}px` : '');
  }
  if (errs.length) console.log(m, 'JSエラー', errs);
  await ctx.close();
}
await b.close();
