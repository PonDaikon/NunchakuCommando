// 多言語ページの検査と撮影: 言語ごとに主なページを PC・スマホ縦で開き、次を調べる（docs/LOCALIZATION.md）
//   html lang・title・description・canonical・hreflang・OGP・構造化データ／正式タイトル・古いタイトルの残り／購入リンク（日本語だけ）／
//   ゲームへのリンクの ?lang=・ステージングの URL／かなの残り／画像の読み込み失敗・横はみ出し・文字の欠け／内部リンクの切れ
//   node tools/check-i18n.mjs <出力フォルダ> [--url http://127.0.0.1:9410] [--langs ja,en,…] [--cookie 名前=値] [--shots] [--modules G:/Hissatsuwaza]
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const args = process.argv.slice(2);
const opt = (k, d) => (args.includes(`--${k}`) ? args[args.indexOf(`--${k}`) + 1] : d);
const out = args[0];
const base = opt('url', 'https://nunchaku-commando.com').replace(/\/$/, '');
const { chromium } = createRequire(path.join(opt('modules', 'G:/Hissatsuwaza'), 'package.json'))('playwright-core');
fs.mkdirSync(out, { recursive: true });
const TITLE = { ja: '必殺技発動！', en: 'SIGNATURE STRIKE!', ko: '필살기 발동!', 'zh-hans': '必杀技发动！', 'zh-hant': '必殺技發動！', th: 'ปลดปล่อยท่าไม้ตาย!' };
const CODE = { ja: 'ja', en: 'en', ko: 'ko', 'zh-hans': 'zh-Hans', 'zh-hant': 'zh-Hant', th: 'th' };
const langs = opt('langs', Object.keys(TITLE).join(',')).split(',');
const pages = (L) => {
  const s = L === 'ja' ? '' : `-${L}`, p = L === 'ja' ? '' : `/${L}`;
  return { home: `${p}/`, games: `${p}/games/`, detail: `${p}/games/hissatsuwaza${s}/`, nobiruneko: `${p}/games/nobiruneko${s}/`, about: `${p}/about${s}/`, team: `${p}/team${s}/`, contact: `${p}/contact${s}/`, news: `${p}/news${s}/`, blog: `${p}/blog${s}/`, operator: `${p}/operator${s}/`, privacy: `${p}/privacy-policy${s}/`, guide: `${p}/how-to-play-hissatsuwaza${s}/`, beta: `${p}/hissatsuwaza-digital-beta${s}/` };
};
const only = opt('pages', '').split(',').filter(Boolean);
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
let problems = 0;
const links = new Map();
const rows = [];
for (const L of langs) {
  for (const [mode, ctxOpt] of Object.entries({ pc: { viewport: { width: 1440, height: 900 } }, sp: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } })) {
    const ctx = await b.newContext({ ...ctxOpt, reducedMotion: 'reduce' });
    if (opt('cookie')) { const [name, value] = opt('cookie').split('='); await ctx.addCookies([{ name, value, url: base }]); }
    const p = await ctx.newPage();
    for (const [name, url] of Object.entries(pages(L))) {
      if (only.length && !only.includes(name)) continue;
      const res = await p.goto(base + url, { waitUntil: 'load', timeout: 60000 }).catch((e) => ({ status: () => String(e).slice(0, 80) }));
      const bad = [];
      if (res.status() !== 200) { console.log(L, mode, name, 'HTTP', res.status(), url); problems++; continue; }
      // 遅れて読み込む画像も出す
      await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } scrollTo(0, 0); await Promise.all([...document.images].map((i) => (i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 8000); })))); });
      const d = await p.evaluate(() => {
        const m = (n) => document.querySelector(`meta[property="${n}"],meta[name="${n}"]`)?.content ?? '';
        const main = document.querySelector('main')?.innerText ?? '';
        const W = document.documentElement.clientWidth;
        const cut = [...document.querySelectorAll('h1,h2,h3,p,a,li,dt,dd,span')].filter((e) => { const c = getComputedStyle(e); const r = e.getBoundingClientRect(); return e.innerText?.trim() && r.width > 3 && !e.closest('.sr-only,.skip-link,svg,.site-footer__word') && ((c.overflow === 'hidden' && (e.scrollHeight > e.clientHeight + 3 || e.scrollWidth > e.clientWidth + 2)) || (r.right > W + 2 && !e.closest('.site-nav,.filter'))); }).map((e) => `${e.className || e.tagName}: ${e.innerText.trim().slice(0, 40)}`);
        return {
          lang: document.documentElement.lang, title: document.title, desc: m('description'), canon: document.querySelector('link[rel=canonical]')?.href ?? '', ogt: m('og:title'), ogd: m('og:description'), ogi: m('og:image'), ogl: m('og:locale'),
          hre: [...document.querySelectorAll('link[rel=alternate][hreflang]')].map((l) => l.hreflang).join(','), ld: [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => s.textContent).join('\n'),
          text: document.body.innerText, html: document.documentElement.outerHTML, main, links: [...document.querySelectorAll('a[href]')].map((a) => a.href),
          alts: [...document.images].map((i) => i.alt).join(' | '), broken: [...document.images].filter((i) => i.currentSrc && !i.naturalWidth).map((i) => i.currentSrc), over: document.documentElement.scrollWidth - W, cut: [...new Set(cut)].slice(0, 6),
        };
      });
      const ck = (ok, msg) => { if (!ok) bad.push(msg); };
      ck(d.lang === (L === 'en' ? 'en-US' : CODE[L]), `lang=${d.lang}`);
      ck(d.canon || name === 'games', 'canonical なし');
      ck(d.desc && d.ogt && d.ogi, 'description / OGP なし');
      ck(d.hre.includes('x-default'), `hreflang: ${d.hre}`);
      ck(!/staging/i.test(d.html), 'ステージングの URL');
      ck(!d.broken.length, `画像: ${d.broken.join(' ')}`);
      ck(d.over <= 1, `横はみ出し ${d.over}px`);
      ck(!d.cut.length, `文字の欠け: ${d.cut.join(' / ')}`);
      for (const h of d.links) {
        if (/^https:\/\/hissatsuwaza\.nunchaku-commando\.com\/(\?|#|$)/.test(h)) ck(new URL(h).searchParams.get('lang') === CODE[L], `ゲームへのリンクの言語: ${h}`);
        if (h.startsWith(base) && !/wp-admin|wp-login|\/feed/.test(h)) links.set(h.split('#')[0], `${L}/${name}`);
      }
      if (L !== 'ja') {
        const all = [d.title, d.desc, d.ogt, d.ogd, d.ld, d.alts, d.text].join('\n');
        ck(!/booth/i.test(d.html), 'BOOTH');
        ck(!/Hissatsuwaza Hatsud|Ultimate Skill Activated/i.test(d.html), '古いタイトル');
        ck(!/(^|[^/.\w-])Hissatsuwaza(?![\w.-]*nunchaku)/.test(d.text + d.title + d.desc + d.ld.replace(/https?:[^"]*/g, '')), 'Hissatsuwaza（タイトルとして）');
        const kana = all.replace(/日本語/g, '').match(/[^\n]{0,12}[ぁ-んァ-ヴ][^\n]{0,12}/g);
        ck(!kana, `かな: ${[...new Set(kana ?? [])].slice(0, 5).join(' / ')}`);
      }
      if (['home', 'detail', 'guide', 'beta', 'about'].includes(name)) ck((d.text + d.alts).includes(TITLE[L]), '正式タイトルが無い');
      if (mode === 'pc') rows.push({ L, name, title: d.title, desc: d.desc, ogi: d.ogi, hre: d.hre, canon: d.canon, booth: /booth\.pm/.test(d.html), play: d.links.filter((h) => h.includes('hissatsuwaza.nunchaku-commando.com/?')).slice(0, 1)[0] ?? '' });
      if (args.includes('--shots')) { await p.screenshot({ path: `${out}/${L}-${mode}-${name}.png` }); if (['home', 'detail'].includes(name)) await p.screenshot({ path: `${out}/${L}-${mode}-${name}-full.jpg`, fullPage: true, type: 'jpeg', quality: 70 }); }
      if (bad.length) { problems += bad.length; console.log(`${L} ${mode} ${name}: ${bad.join(' ; ')}`); }
    }
    await ctx.close();
  }
}
if (!args.includes('--no-links')) for (const [h, from] of links) {
  const r = await fetch(h, { redirect: 'follow', headers: opt('cookie') ? { cookie: opt('cookie') } : {} }).catch(() => null);
  if (!r || r.status >= 400) { problems++; console.log('リンク切れ', r?.status, h, '←', from); }
}
fs.writeFileSync(`${out}/pages.json`, JSON.stringify(rows, null, 1));
console.log(`確認 ${rows.length} ページ×2・リンク ${links.size}・問題 ${problems}`);
await b.close();
