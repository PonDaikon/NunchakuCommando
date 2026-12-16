// 翻訳ページの生成: wordpress/content/i18n/<lang>.json（文言）から、
// 作品ページ・主な固定ページの各言語版を wordpress/content/{games,pages}/ に書き出す。
// 日本語の原本の構成（ブロックの並び・画像）は、ここのテンプレートで揃える。
// 使い方: node tools/build-translations.mjs  → その後 node tools/wp.mjs sync
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const C = path.join(ROOT, 'wordpress/content');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const html = (s) => String(s); // 訳文に <br> <em> <a> を使うときはそのまま

const p = (t, cls) => `<!-- wp:paragraph${cls ? ` {"className":"${cls}"}` : ''} -->\n<p${cls ? ` class="${cls}"` : ''}>${html(t)}</p>\n<!-- /wp:paragraph -->`;
const h = (t, lv = 2) => `<!-- wp:heading${lv !== 2 ? ` {"level":${lv}}` : ''} -->\n<h${lv} class="wp-block-heading">${html(t)}</h${lv}>\n<!-- /wp:heading -->`;
const group = (cls, inner) => `<!-- wp:group {"className":"${cls}"} -->\n<div class="wp-block-group ${cls}">${inner.join('\n')}</div>\n<!-- /wp:group -->`;
const img = (src, alt, cap) => `<!-- wp:image -->\n<figure class="wp-block-image"><img src="{{media:${src}}}" alt="${esc(alt)}"/>${cap ? `<figcaption class="wp-element-caption">${html(cap)}</figcaption>` : ''}</figure>\n<!-- /wp:image -->`;
const gallery = (cls, imgs) => `<!-- wp:gallery {"linkTo":"none","className":"${cls}"} -->\n<figure class="wp-block-gallery has-nested-images columns-default is-cropped ${cls}">${imgs.join('\n')}</figure>\n<!-- /wp:gallery -->`;
const feature = (right, src, alt, inner) => {
  const media = `<figure class="wp-block-media-text__media"><img src="{{media:${src}}}" alt="${esc(alt)}"/></figure>`;
  const content = `<div class="wp-block-media-text__content">${inner.join('\n')}</div>`;
  return `<!-- wp:media-text {${right ? '"mediaPosition":"right",' : ''}"mediaType":"image","className":"nc-feature"} -->\n<div class="wp-block-media-text ${right ? 'has-media-on-the-right ' : ''}is-stacked-on-mobile nc-feature">${right ? content + media : media + content}</div>\n<!-- /wp:media-text -->`;
};
const list = (items, cls, ordered) => `<!-- wp:list {${ordered ? '"ordered":true,' : ''}"className":"${cls}"} -->\n<${ordered ? 'ol' : 'ul'} class="wp-block-list ${cls}">${items.map((i) => `<!-- wp:list-item -->\n<li>${html(i)}</li>\n<!-- /wp:list-item -->`).join('\n')}</${ordered ? 'ol' : 'ul'}>\n<!-- /wp:list -->`;
const row = (title, body, tag) => group('nc-row', [h(title, 3), p(body), ...(tag ? [p(tag, 'nc-tag')] : [])]);
const meta = (m) => `<!--meta ${JSON.stringify(m)} -->\n`;

// 必殺技発動！の「特徴」: 図の かわりに 実際の プレイ映像（games-src/hissatsuwaza-features.json）
const HSF = JSON.parse(fs.readFileSync(path.join(C, 'games-src/hissatsuwaza-features.json'), 'utf8'));
const SOUND_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 9v6h4l5 4V5L8 9H4zm12.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4z"/></svg>';
function hsFeatures(L) {
  const F = HSF[L];
  return F.items.map((it, i) => {
    const n = i + 1, right = i % 2 === 1;
    const media = `<figure class="wp-block-media-text__media"><span class="nc-video"><video src="{{media:hissatsuwaza/feature-${n}-v2.mp4}}" poster="{{media:hissatsuwaza/feature-${n}-v2-poster.webp}}" muted loop playsinline preload="none" data-autoplay aria-label="${esc(it.cap)}"></video><button type="button" class="nc-sound" aria-pressed="false">${SOUND_ICON}<span class="is-off">${esc(F.soundOn)}</span><span class="is-on">${esc(F.soundOff)}</span></button></span><figcaption>${esc(it.cap)}</figcaption></figure>`;
    const content = `<div class="wp-block-media-text__content"><p class="nc-kicker">${it.kicker}</p><h3 class="wp-block-heading">${it.title}</h3>${it.body.map((b) => `<p>${b}</p>`).join('')}</div>`;
    return `<!-- wp:html -->\n<div class="wp-block-media-text ${right ? 'has-media-on-the-right ' : ''}is-stacked-on-mobile nc-feature nc-feature--video">${right ? content + media : media + content}</div>\n<!-- /wp:html -->`;
  });
}
// 日本語の原本（手書き）の nc:features の間を 差しかえる
{
  const ja = path.join(C, 'games', 'hissatsuwaza.html');
  const src = fs.readFileSync(ja, 'utf8');
  const out = src.replace(/<!-- nc:features -->[\s\S]*?<!-- \/nc:features -->/, () => `<!-- nc:features -->\n${hsFeatures('ja').join('\n\n')}\n<!-- /nc:features -->`);
  if (out !== src) fs.writeFileSync(ja, out);
}

function gamePage(L, t) {
  const g = t.game;
  const blocks = [
    group('nc-lead', [p('OVERVIEW', 'nc-kicker'), h(g.leadTitle), ...g.lead.map((x) => p(x))]),
    gallery('nc-shots', [img('shot-board.webp', g.shots[0], g.shots[0]), img('shot-cutin.webp', g.shots[1], g.shots[1]), img('shot-spell-check.webp', g.shots[2], g.shots[2])]),
    ...hsFeatures(L),
    group('nc-block', [p('CARDS', 'nc-kicker'), h(g.cardsTitle), p(g.cards),
      gallery('nc-cards', ['SK10', 'SK24', 'SK14', 'SP1', 'SP7', 'ITM1', 'ITM6', 'ITM15'].map((id, i) => img(`cards/${id}.webp`, g.cardCaps[i], g.cardCaps[i])))]),
    group('nc-block', [p('HOW TO PLAY', 'nc-kicker'), h(g.stepsTitle), list(g.steps.map(([a, b]) => `<strong>${a}</strong>${b}`), 'nc-steps', true)]),
    group('nc-block nc-index', [p('MODES', 'nc-kicker'), h(g.modesTitle), ...g.modes.map(([a, b]) => row(a, b))]),
    group('nc-block nc-index', [p('PROGRESSION', 'nc-kicker'), h(g.progTitle), ...g.prog.map(([a, b], i) => row(a, b, i === g.prog.length - 1 ? g.progTag : null))]),
    group('nc-block', [p('LANGUAGES', 'nc-kicker'), p('<span>日本語</span><span>English</span><span>한국어</span><span>简体中文</span><span>繁體中文</span>', 'nc-langs'), p(g.langs)]),
    p(g.statement, 'nc-statement'),
    p(g.f2p),
  ];
  const m = {
    slug: `hissatsuwaza-${L}`, lang: L, translationOf: 'hissatsuwaza', title: g.title, menu_order: 1,
    featured: 'hissatsuwaza-kv-wide.webp', excerpt: g.excerpt,
    meta: {
      nc_tagline: g.tagline, nc_label: 'NOW PLAYING', nc_genre: { en: 'Card game', ko: '카드 게임', 'zh-hans': '卡牌游戏', 'zh-hant': '卡牌遊戲' }[L] || '', nc_kind: 'both', nc_digital_status: 'beta', nc_analog_status: 'sale',
      nc_color: '#f2b024', nc_bg: '#0d0b14', nc_logo: 'media:hissatsuwaza-logo.png', nc_hero_mobile: 'media:hissatsuwaza-kv-tall.webp',
      nc_loop_video: '{{media:hissatsuwaza/loop-v2.mp4}}', nc_loop_poster: 'media:hissatsuwaza/loop-v2-poster.webp',
      nc_pv_url: '', nc_play_url: `https://hissatsuwaza.nunchaku-commando.com/?lang=${L === 'zh-hans' ? 'zh-Hans' : L === 'zh-hant' ? 'zh-Hant' : L}`,
      nc_play_label: g.playLabel, nc_buy_url: 'https://booth.pm/ja/items/7626059', nc_buy_label: g.buyLabel, nc_price_label: g.price,
      nc_players: g.players, nc_time: g.time, nc_age: g.age, nc_platform: g.platform,
      nc_languages: '日本語・English・한국어・简体中文・繁體中文', nc_credit: g.credit, nc_featured: true,
    },
  };
  fs.writeFileSync(path.join(C, 'games', `hissatsuwaza.${L}.html`), meta(m) + blocks.join('\n\n') + '\n');
}

function pages(L, t) {
  const P = t.pages;
  const w = (slug, order, title, metaExtra, body) => fs.writeFileSync(path.join(C, 'pages', `${String(order).padStart(2, '0')}-${slug}.${L}.html`),
    meta({ slug: `${slug}-${L}`, lang: L, translationOf: slug, title, menu_order: order, ...metaExtra }) + body.join('\n\n') + '\n');
  w('home', 0, P.home, {}, []);
  w('about', 1, P.about.title, { featured: 'studio-og.jpg', meta: { nc_eyebrow: 'ABOUT US', nc_seo_description: P.about.desc } }, [
    p(t.catch, 'nc-statement'), p(P.about.intro), h(P.about.historyTitle),
    `<!-- wp:table -->\n<figure class="wp-block-table"><table><tbody>${P.about.history.map(([a, b]) => `<tr><th>${a}</th><td>${b}</td></tr>`).join('')}</tbody></table></figure>\n<!-- /wp:table -->`,
    h(P.about.worksTitle), p(P.about.works), h(P.about.teamTitle), p(P.about.team), h(P.about.opTitle), p(P.about.op),
  ]);
  w('team', 2, P.team.title, { meta: { nc_eyebrow: 'TEAM', nc_seo_description: P.team.desc } }, [p(P.team.lead)]);
  w('news', 3, P.news, { meta: { nc_eyebrow: 'NEWS' } }, []);
  w('blog', 4, P.blog, { meta: { nc_eyebrow: 'BLOG' } }, [p(P.blogNote)]);
  w('contact', 5, P.contact.title, { meta: { nc_eyebrow: 'CONTACT', nc_seo_description: P.contact.desc } }, [
    p(P.contact.intro), h(P.contact.formTitle), p(P.contact.form),
    `<!-- wp:buttons -->\n<div class="wp-block-buttons"><!-- wp:button -->\n<div class="wp-block-button"><a class="wp-block-button__link wp-element-button" href="https://docs.google.com/forms/d/e/1FAIpQLScThoeQUnzuR9xTudSJF424t-OvWLq1HFkv8IJWnQvqvHyUFQ/viewform" target="_blank" rel="noreferrer noopener">${P.contact.formButton} ↗</a></div>\n<!-- /wp:button --></div>\n<!-- /wp:buttons -->`,
    h(P.contact.mailTitle), p('<a href="mailto:NunchakuCommando@gmail.com">NunchakuCommando@gmail.com</a>'),
    h('X'), p('<a href="https://x.com/Nun_C_" target="_blank" rel="noreferrer noopener">@Nun_C_</a>'),
    h(P.contact.billingTitle), p(P.contact.billing), p(P.contact.note),
  ]);
}

// ---- のび〜るねこ（文言は wordpress/content/games-src/nobiruneko.json。日本語の原本もここから書き出す）
const videoGrid = (items, note) => `<!-- wp:html -->\n<div class="nc-videos">${items.map(([v, cap]) => `<figure><video src="{{media:nobiruneko/play-${v}.mp4}}" poster="{{media:nobiruneko/play-${v}-poster.webp}}" muted loop playsinline preload="none" data-autoplay></video><figcaption>${esc(cap)}</figcaption></figure>`).join('')}</div>\n<!-- /wp:html -->`;
const wideImg = (src, alt) => `<!-- wp:image {"className":"nc-wideimg"} -->\n<figure class="wp-block-image nc-wideimg"><img src="{{media:${src}}}" alt="${esc(alt)}"/></figure>\n<!-- /wp:image -->`;
function nobiPage(L, n) {
  const G = n.games;
  const blocks = [
    group('nc-lead', [p('OVERVIEW', 'nc-kicker'), h(n.leadTitle), ...n.lead.map((x) => p(x))]),
    group('nc-block', [p('GAMEPLAY', 'nc-kicker'), h(n.videoTitle), videoGrid([['race', G.race], ['territory', G.territory], ['tug', G.tug], ['water', G.water]]), p(n.videoNote, 'nc-note')]),
    feature(false, 'nobiruneko/shot-sumo.webp', G.sumo, [p('FEATURE 01 — STRETCH', 'nc-kicker'), h(n.f1title, 3), ...n.f1.map((x) => p(x))]),
    feature(true, 'nobiruneko/shot-tug.webp', G.tug, [p('FEATURE 02 — GRAB', 'nc-kicker'), h(n.f2title, 3), ...n.f2.map((x) => p(x))]),
    feature(false, 'nobiruneko/shot-chairs.webp', G.chairs, [p('FEATURE 03 — TUMBLE', 'nc-kicker'), h(n.f3title, 3), ...n.f3.map((x) => p(x))]),
    group('nc-block', [p('MINIGAMES', 'nc-kicker'), h(n.stagesTitle), p(n.stages), wideImg('nobiruneko/stages.webp', n.alt.stages), p(n.composedNote, 'nc-note')]),
    group('nc-block', [p('CHARACTERS', 'nc-kicker'), h(n.charTitle), p(n.char), wideImg('nobiruneko/characters.webp', n.alt.chars), p(n.composedNote, 'nc-note')]),
    group('nc-block', [p('SCREENSHOTS', 'nc-kicker'), h(n.shotsTitle),
      gallery('nc-shots', ['ball', 'water', 'fish', 'tiles', 'spin', 'plush', 'race', 'sumo', 'tug'].map((k) => img(`nobiruneko/shot-${k}.webp`, `${n.alt.shot} — ${G[k]}`, G[k]))), p(n.shotsNote, 'nc-note')]),
    group('nc-block', [p('HOW TO PLAY', 'nc-kicker'), h(n.stepsTitle), list(n.steps.map(([a, b]) => `<strong>${a}</strong>${b}`), 'nc-steps', true)]),
    group('nc-block nc-index', [p('NOW IN DEVELOPMENT', 'nc-kicker'), h(n.devTitle), ...n.dev.map(([a, b]) => row(a, b))]),
    p(n.statement, 'nc-statement'),
  ];
  const ja = L === 'ja';
  const m = {
    slug: ja ? 'nobiruneko' : `nobiruneko-${L}`, ...(ja ? {} : { lang: L, translationOf: 'nobiruneko' }), title: n.title, menu_order: 2,
    featured: 'nobiruneko/hero-wide.webp', excerpt: n.excerpt,
    meta: {
      nc_tagline: n.tagline, nc_label: 'NEW TITLE — IN DEVELOPMENT', nc_genre: n.genre, nc_kind: 'digital', nc_digital_status: 'development', nc_analog_status: '',
      nc_color: '#ee8a78', nc_bg: '#fbf3ea', nc_logo: 'media:nobiruneko/logo.png', nc_hero_mobile: 'media:nobiruneko/hero-tall.webp', nc_og_image: 'media:nobiruneko/og.jpg',
      nc_loop_video: '{{media:nobiruneko/loop.mp4}}', nc_loop_poster: 'media:nobiruneko/loop-poster.webp', nc_pv_url: '', nc_play_url: '', nc_buy_url: '', nc_price_label: '', nc_release: '',
      nc_players: n.players, nc_platform: '', nc_languages: '', nc_credit: n.credit, nc_featured: false,
    },
  };
  fs.writeFileSync(path.join(C, 'games', ja ? 'nobiruneko.html' : `nobiruneko.${L}.html`), meta(m) + blocks.join('\n\n') + '\n');
}
{
  const src = JSON.parse(fs.readFileSync(path.join(C, 'games-src', 'nobiruneko.json'), 'utf8'));
  for (const L of ['ja', 'en', 'ko', 'zh-hans', 'zh-hant']) nobiPage(L, src[L]);
  console.log('wrote nobiruneko (5 languages)');
}

for (const f of fs.readdirSync(path.join(C, 'i18n')).filter((f) => f.endsWith('.json'))) {
  const L = f.replace('.json', '');
  const t = JSON.parse(fs.readFileSync(path.join(C, 'i18n', f), 'utf8'));
  gamePage(L, t);
  pages(L, t);
  console.log('wrote', L);
}
