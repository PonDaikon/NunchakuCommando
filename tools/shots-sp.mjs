// スマホ幅の撮影（ファーストビュー＋ページ全体）。node tools/shots-sp.mjs <出力先> [--url http://127.0.0.1:9400] [--widths 360,390,430] [--pages /,/games/] [--resolve IP] [--css file] [--menu]
// --css: 撮影前にCSSを足して試す（テーマを上げ直す前の確認用）。--menu: メニューを開いた状態も撮る。
import { chromium } from 'playwright-core';
import fs from 'node:fs';
const args = process.argv.slice(2);
const out = args[0] || 'wordpress/local/shots-sp';
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const base = opt('url', 'http://127.0.0.1:9400').replace(/\/$/, '');
const widths = opt('widths', '360,390,430').split(',').map(Number);
const pages = opt('pages', '/,/games/,/games/hissatsuwaza/,/games/nobiruneko/,/news/,/blog/,/how-to-play-hissatsuwaza/,/en/').split(',');
const css = opt('css') ? fs.readFileSync(opt('css'), 'utf8') : '';
const resolveIp = opt('resolve');
const exe = process.env.BROWSER || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ executablePath: exe, headless: true, args: resolveIp ? [`--host-resolver-rules=MAP ${new URL(base).hostname} ${resolveIp}`] : [] });
const heights = { 360: 780, 390: 844, 430: 932 };
for (const w of widths) {
  const ctx = await b.newContext({ viewport: { width: w, height: heights[w] || 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await ctx.addCookies([{ name: 'playground_auto_login_already_happened', value: '1', url: base }]);
  const page = await ctx.newPage();
  for (const p of pages) {
    await page.goto(base + p, { waitUntil: 'load' });
    if (css) await page.addStyleTag({ content: css });
    const name = `${w}-${p.replace(/\W+/g, '-').replace(/^-|-$/g, '') || 'home'}`;
    await page.waitForTimeout(2600);
    await page.screenshot({ path: `${out}/${name}-fv.png` });
    if (args.includes('--menu') && p === pages[0]) {
      await page.click('[data-menu-toggle]');
      await page.waitForTimeout(900);
      await page.screenshot({ path: `${out}/${w}-menu.png` });
      await page.click('[data-menu-toggle]');
      await page.waitForTimeout(600);
    }
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 400) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); }
      document.querySelectorAll('[data-reveal]').forEach((e) => e.classList.add('is-in'));
      document.querySelectorAll('[data-colorize]').forEach((e) => e.classList.add('is-colored'));
      document.querySelectorAll('img[loading=lazy]').forEach((i) => { i.loading = 'eager'; });
      await Promise.all([...document.images].map((i) => (i.complete ? null : new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 5000); }))));
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(1500);
    const info = await page.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth, h: document.documentElement.scrollHeight, broken: [...document.images].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.currentSrc || i.src) }));
    for (let y = 0, k = 1; y < info.h; y += 1500, k++) await page.screenshot({ path: `${out}/${name}-full-${String(k).padStart(2, '0')}.png`, fullPage: true, clip: { x: 0, y, width: w, height: Math.min(1500, info.h - y) } });
    console.log(w, p, `高さ ${info.h}px`, info.over > 0 ? `横はみ出し ${info.over}px` : '', info.broken.length ? 'BROKEN ' + info.broken.join(' ') : 'img ok');
  }
  await ctx.close();
}
await b.close();
