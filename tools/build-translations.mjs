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

function gamePage(L, t) {
  const g = t.game;
  const blocks = [
    group('nc-lead', [p('OVERVIEW', 'nc-kicker'), h(g.leadTitle), ...g.lead.map((x) => p(x))]),
    gallery('nc-shots', [img('shot-board.webp', g.shots[0], g.shots[0]), img('shot-cutin.webp', g.shots[1], g.shots[1]), img('shot-spell-check.webp', g.shots[2], g.shots[2])]),
    feature(false, 'cards/SK28.webp', g.f1alt, [p('FEATURE 01 — SIGNATURE MOVES', 'nc-kicker'), h(g.f1title, 3), ...g.f1.map((x) => p(x))]),
    feature(true, 'cards/SP4.webp', g.f2alt, [p('FEATURE 02 — SPELL CHECK', 'nc-kicker'), h(g.f2title, 3), ...g.f2.map((x) => p(x))]),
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
      nc_tagline: g.tagline, nc_kind: 'both', nc_digital_status: 'beta', nc_analog_status: 'sale',
      nc_color: '#f2b024', nc_bg: '#0d0b14', nc_logo: 'media:hissatsuwaza-logo.png', nc_hero_mobile: 'media:hissatsuwaza-kv-tall.webp',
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

for (const f of fs.readdirSync(path.join(C, 'i18n')).filter((f) => f.endsWith('.json'))) {
  const L = f.replace('.json', '');
  const t = JSON.parse(fs.readFileSync(path.join(C, 'i18n', f), 'utf8'));
  gamePage(L, t);
  pages(L, t);
  console.log('wrote', L);
}
