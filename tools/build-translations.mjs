// 翻訳ページの生成: wordpress/content/i18n/<lang>.json（文言）から、
// 作品ページ・主な固定ページの各言語版を wordpress/content/{games,pages}/ に書き出す。
// 日本語の原本の構成（ブロックの並び・画像）は、ここのテンプレートで揃える。
// 使い方: node tools/build-translations.mjs  → その後 node tools/wp.mjs sync
// 外国語のページの決まり（docs/LOCALIZATION.md）:
//   - アナログ版の購入リンク・価格・「デジタル＋アナログ」は書かない（日本語のページだけ）
//   - 作品名は各言語の正式タイトル（i18n/<lang>.json の game.title）。ゲームへのリンクには ?lang= を付ける
//   - 画像は media/game/<lang>/（ロゴ・カード・実際のゲーム画面・共有用の画像）。tools/sync-game-assets.mjs がゲームから取り込む
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const C = path.join(ROOT, 'wordpress/content');
/** 公開の設定: draft = まだ公開しない言語、gameLegalLocalized = ゲーム本番に各言語の法務ページがあるか */
// カード・キービジュアル・共有画像の名前（tools/sync-game-assets.mjs がゲームから取り込む）
const ART = JSON.parse(fs.readFileSync(path.join(C, 'game-assets.json'), 'utf8'));
const SPELLFX = JSON.parse(fs.readFileSync(path.join(C, 'games-src/hissatsuwaza-spellfx.json'), 'utf8'));
const CONF = JSON.parse(fs.readFileSync(path.join(C, 'languages.json'), 'utf8'));
const GAME = 'https://hissatsuwaza.nunchaku-commando.com/';
const GAME_LANG = { ja: 'ja', en: 'en', ko: 'ko', 'zh-hans': 'zh-Hans', 'zh-hant': 'zh-Hant', th: 'th' };
const playUrl = (L) => `${GAME}?lang=${GAME_LANG[L]}`;
const gameLegal = (L, page) => `${GAME}legal/${CONF.gameLegalLocalized && L !== 'ja' ? GAME_LANG[L] + '/' : ''}${page}.html`;
const LABELS = { ja: '日本語', en: 'English', ko: '한국어', 'zh-hans': '简体中文', 'zh-hant': '繁體中文', th: 'ภาษาไทย' };
/** 案内する対応言語（公開中の言語と、そのページ自身の言語） */
const gameLangs = (L) => Object.keys(LABELS).filter((k) => !CONF.draft.includes(k) || k === L).map((k) => LABELS[k]);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const html = (s) => String(s); // 訳文に <br> <em> <a> を使うときはそのまま

const p = (t, cls) => `<!-- wp:paragraph${cls ? ` {"className":"${cls}"}` : ''} -->\n<p${cls ? ` class="${cls}"` : ''}>${html(t)}</p>\n<!-- /wp:paragraph -->`;
const h = (t, lv = 2) => `<!-- wp:heading${lv !== 2 ? ` {"level":${lv}}` : ''} -->\n<h${lv} class="wp-block-heading">${html(t)}</h${lv}>\n<!-- /wp:heading -->`;
const hid = (t, id) => `<!-- wp:heading -->\n<h2 class="wp-block-heading" id="${id}">${html(t)}</h2>\n<!-- /wp:heading -->`;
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
// 外国語版: その言語の画面を撮れている場面は静止画、まだの場面は日本語版の映像（注記つき）
const FEATURE_VER = { 4: 'v4' }; // 動画の版（差し替えたら番号を上げる）
const FEATURE_STILL = { 1: 'swap', 2: 'spell-check', 4: 'cutin' };
function hsFeatures(L) {
  const F = HSF[L];
  return F.items.map((it, i) => {
    const n = i + 1, right = i % 2 === 1;
    const still = L !== 'ja' && FEATURE_STILL[n];
    const cap = it.cap + (L !== 'ja' && !still ? `<br>${F.note}` : '');
    const media = still ? `<figure class="wp-block-media-text__media"><img src="{{media:${ART[L].shots[still]}}}" alt="${esc(it.cap)}" width="1920" height="1200" loading="lazy" decoding="async"/><figcaption>${it.cap}</figcaption></figure>` : `<figure class="wp-block-media-text__media"><span class="nc-video"><video src="{{media:hissatsuwaza/feature-${n}-${FEATURE_VER[n] ?? 'v3'}.mp4}}" poster="{{media:hissatsuwaza/feature-${n}-${FEATURE_VER[n] ?? 'v3'}-poster.webp}}" muted loop playsinline preload="none" data-autoplay aria-label="${esc(it.cap)}"></video><button type="button" class="nc-sound" aria-pressed="false">${SOUND_ICON}<span class="is-off">${esc(F.soundOn)}</span><span class="is-on">${esc(F.soundOff)}</span></button></span><figcaption>${L === 'ja' ? esc(it.cap) : cap}</figcaption></figure>`;
    const content = `<div class="wp-block-media-text__content"><p class="nc-kicker">${it.kicker}</p><h3 class="wp-block-heading">${it.title}</h3>${it.body.map((b) => `<p>${b}</p>`).join('')}</div>`;
    return `<!-- wp:html -->\n<div class="wp-block-media-text ${right ? 'has-media-on-the-right ' : ''}is-stacked-on-mobile nc-feature nc-feature--video">${right ? content + media : media + content}</div>\n<!-- /wp:html -->`;
  });
}
// 日本語の原本（手書き）の nc:features の間を 差しかえる
{
  const ja = path.join(C, 'games', 'hissatsuwaza.html');
  const src = fs.readFileSync(ja, 'utf8');
  const out = src.replace(/<!-- nc:features -->[\s\S]*?<!-- \/nc:features -->/, () => `<!-- nc:features -->\n${hsFeatures('ja').join('\n\n')}\n<!-- /nc:features -->`);
  const out2 = out.replace(/<!-- nc:spellfx -->[\s\S]*?<!-- \/nc:spellfx -->/, () => `<!-- nc:spellfx -->\n${CONF.gameSpellFx ? row(...SPELLFX.ja) + '\n' : ''}<!-- /nc:spellfx -->`);
  if (out2 !== src) fs.writeFileSync(ja, out2);
}

function gamePage(L, t) {
  const g = t.game;
  const blocks = [
    group('nc-lead', [p('OVERVIEW', 'nc-kicker'), h(g.leadTitle), ...g.lead.map((x) => p(x))]),
    gallery('nc-shots', ['board', 'title', 'result'].map((k, i) => img(ART[L].shots[k], g.shots[i], g.shots[i]))),
    ...hsFeatures(L),
    group('nc-block', [p('CARDS', 'nc-kicker'), h(g.cardsTitle), p(g.cards),
      gallery('nc-cards', ['SK10', 'SK24', 'SK14', 'SP1', 'SP7', 'ITM1', 'ITM6', 'ITM15'].map((id, i) => img(ART[L][id], g.cardCaps[i], g.cardCaps[i]))), ...(g.cardNote ? [p(g.cardNote, 'nc-note')] : [])]),
    group('nc-block', [p('HOW TO PLAY', 'nc-kicker'), hid(g.stepsTitle, 'how-to-play'), list(g.steps.map(([a, b]) => `<strong>${a}</strong>${b}`), 'nc-steps', true)]),
    group('nc-block nc-index', [p('MODES', 'nc-kicker'), h(g.modesTitle), ...g.modes.map(([a, b]) => row(a, b))]),
    group('nc-block nc-index', [p('PROGRESSION', 'nc-kicker'), h(g.progTitle), ...g.prog.map(([a, b], i) => row(a, b, i === g.prog.length - 1 ? g.progTag : null)), ...(CONF.gameSpellFx ? [row(...SPELLFX[L])] : [])]),
    group('nc-block', [p('LANGUAGES', 'nc-kicker'), p(gameLangs(L).map((x) => `<span>${x}</span>`).join(''), 'nc-langs'), p(g.langs)]),
    p(g.statement, 'nc-statement'),
    p(g.f2p),
    p(g.origin, 'nc-note'),
  ];
  const m = {
    slug: `hissatsuwaza-${L}`, lang: L, translationOf: 'hissatsuwaza', title: g.title, menu_order: 1,
    featured: ART[L]['kv-wide'], excerpt: g.excerpt,
    meta: {
      nc_tagline: g.tagline, nc_label: 'NOW PLAYING', nc_genre: g.genre, nc_kind: 'digital', nc_digital_status: 'beta', nc_analog_status: '', nc_seo_description: g.seo,
      nc_color: '#f2b024', nc_bg: '#0d0b14', nc_logo: `media:${ART[L].logo}`, nc_hero_mobile: `media:${ART[L]['kv-tall']}`, nc_og_image: `media:${ART[L].og}`,
      nc_loop_video: '', nc_loop_poster: 0, // 日本語版の映像なので外国語のページでは流さない（キービジュアルだけ）
      nc_pv_url: '', nc_play_url: playUrl(L),
      nc_play_label: g.playLabel, nc_buy_url: '', nc_buy_label: '', nc_price_label: g.price,
      nc_players: g.players, nc_time: '', nc_age: g.age, nc_platform: g.platform,
      nc_languages: gameLangs(L).join(' / '), nc_credit: g.credit, nc_featured: true,
    },
  };
  fs.writeFileSync(path.join(C, 'games', `hissatsuwaza.${L}.html`), meta(m) + blocks.join('\n\n') + '\n');
}

function pages(L, t) {
  const P = t.pages;
  const w = (slug, order, title, metaExtra, body) => fs.writeFileSync(path.join(C, 'pages', `${String(order).padStart(2, '0')}-${slug}.${L}.html`),
    meta({ slug: `${slug}-${L}`, lang: L, translationOf: slug, title, menu_order: order, ...metaExtra }) + body.join('\n\n') + '\n');
  w('home', 0, P.home, { meta: { nc_seo_description: P.homeDesc, nc_og_image: `media:${ART[L].og}` } }, []);
  w('about', 1, P.about.title, { featured: 'studio-og.jpg', meta: { nc_og_image: `media:${ART[L].og}`, nc_eyebrow: 'ABOUT US', nc_seo_description: P.about.desc } }, [
    p(t.catch, 'nc-statement'), p(P.about.intro), h(P.about.historyTitle),
    `<!-- wp:table -->\n<figure class="wp-block-table"><table><tbody>${P.about.history.map(([a, b]) => `<tr><th>${a}</th><td>${b}</td></tr>`).join('')}</tbody></table></figure>\n<!-- /wp:table -->`,
    h(P.about.worksTitle), p(P.about.works), h(P.about.teamTitle), p(P.about.team), h(P.about.opTitle), p(P.about.op),
  ]);
  w('team', 2, P.team.title, { meta: { nc_og_image: `media:${ART[L].og}`, nc_eyebrow: 'TEAM', nc_seo_description: P.team.desc } }, [p(P.team.lead)]);
  w('news', 3, P.news, { meta: { nc_eyebrow: 'NEWS', nc_seo_description: P.newsDesc, nc_og_image: `media:${ART[L].og}` } }, []);
  w('blog', 4, P.blog, { meta: { nc_eyebrow: 'BLOG', nc_seo_description: P.blogNote, nc_og_image: `media:${ART[L].og}` } }, [p(P.blogNote)]);
  w('contact', 5, P.contact.title, { meta: { nc_og_image: `media:${ART[L].og}`, nc_eyebrow: 'CONTACT', nc_seo_description: P.contact.desc } }, [
    p(P.contact.intro), h(P.contact.formTitle), p(P.contact.form),
    `<!-- wp:buttons -->\n<div class="wp-block-buttons"><!-- wp:button -->\n<div class="wp-block-button"><a class="wp-block-button__link wp-element-button" href="https://docs.google.com/forms/d/e/1FAIpQLScThoeQUnzuR9xTudSJF424t-OvWLq1HFkv8IJWnQvqvHyUFQ/viewform" target="_blank" rel="noreferrer noopener">${P.contact.formButton} ↗</a></div>\n<!-- /wp:button --></div>\n<!-- /wp:buttons -->`,
    h(P.contact.mailTitle), p('<a href="mailto:NunchakuCommando@gmail.com">NunchakuCommando@gmail.com</a>'),
    h('X'), p('<a href="https://x.com/Nun_C_" target="_blank" rel="noreferrer noopener">@Nun_C_</a>'),
    h(P.contact.billingTitle), p(P.contact.billing), p(P.contact.note),
  ]);
  const ul = (items) => `<!-- wp:list -->\n<ul class="wp-block-list">${items.map((i) => `<!-- wp:list-item -->\n<li>${html(i)}</li>\n<!-- /wp:list-item -->`).join('\n')}</ul>\n<!-- /wp:list -->`;
  const O = P.operator;
  w('operator', 6, O.title, { meta: { nc_eyebrow: 'OPERATOR', nc_seo_description: O.desc } }, [
    `<!-- wp:table -->\n<figure class="wp-block-table"><table><tbody>${O.rows.map(([a, b]) => `<tr><th>${a}</th><td>${b}</td></tr>`).join('')}</tbody></table></figure>\n<!-- /wp:table -->`,
    h(O.relatedTitle),
    ul([`<a href="{{link:page/privacy-policy-${L}}}">${O.related[0]}</a>`, `<a href="${gameLegal(L, 'tokushoho')}">${O.related[1]}</a>`, `<a href="${gameLegal(L, 'terms')}">${O.related[2]}</a>`]),
  ]);
  const V = t.privacy;
  const fill = (x) => x.replace('{GAME}', gameLegal(L, 'privacy')).replace('{CONTACT}', `{{link:page/contact-${L}}}`);
  w('privacy-policy', 7, V.title, { meta: { nc_eyebrow: 'PRIVACY POLICY', nc_seo_description: V.desc } }, [
    p(V.note, 'nc-note'),
    ...V.sections.flatMap(([title, body], i) => [...(title ? [h(title)] : []), ...(i === 1 ? [ul(body.map(fill))] : body.map((x) => p(fill(x))))]),
  ]);
}

// メンバー（日本語の原本は members/NN-<slug>.html）
const MEMBERS = [['pondaikon', 'avatar_pontane.webp'], ['chigurus', 'avatar_chigurus.webp'], ['ochayunomi', 'avatar_ochayunomi.webp'], ['inori', 'avatar_inori.webp']];
function members(L, t) {
  MEMBERS.forEach(([slug, avatar], i) => {
    const [name, role, bio] = t.members[slug];
    fs.writeFileSync(path.join(C, 'members', `${String(i + 1).padStart(2, '0')}-${slug}.${L}.html`), meta({ slug: `${slug}-${L}`, lang: L, translationOf: slug, title: name, menu_order: i + 1, featured: avatar, meta: { nc_role: role } }) + `<p>${bio}</p>\n`);
  });
}

// 記事: 遊び方・ベータ版の公開（外国語で出す記事はこの2本。ほかは日本語だけ）
function posts(L, t) {
  const G = t.posts.guide, B = t.posts.beta;
  const ul = (items, ordered) => `<!-- wp:list${ordered ? ' {"ordered":true}' : ''} -->\n<${ordered ? 'ol' : 'ul'} class="wp-block-list">${items.map((i) => `<!-- wp:list-item -->\n<li>${html(i)}</li>\n<!-- /wp:list-item -->`).join('\n')}</${ordered ? 'ol' : 'ul'}>\n<!-- /wp:list -->`;
  const pair = ([a, b]) => `<strong>${a}</strong>: ${b}`;
  const w = (file, m, body) => fs.writeFileSync(path.join(C, 'posts', `${file}.${L}.html`), meta({ lang: L, ...m }) + body.join('\n\n') + '\n');
  const common = { nc_related_game: 'game:hissatsuwaza', nc_og_image: `media:${ART[L].og}` };
  w('guide-how-to-play', { slug: `how-to-play-hissatsuwaza-${L}`, translationOf: 'how-to-play-hissatsuwaza', title: G.title, date: '2026-12-13T15:00:00', categories: ['beginner'], featured: ART[L].shots['spell-check'], excerpt: G.excerpt, meta: common }, [
    p(G.intro), h(G.cardsTitle), ul(G.cards.map(pair)), h(G.turnTitle), ul(G.turn.map(pair), true),
    h(G.spellTitle), ...G.spell.map((x) => p(x)), img(ART[L].shots.board, t.game.shots[0], t.game.shots[0]),
    h(G.endTitle), ul(G.end), h(G.firstTitle), p(G.first),
  ]);
  w('news-digital-beta', { slug: `hissatsuwaza-digital-beta-${L}`, translationOf: 'hissatsuwaza-digital-beta', title: B.title, date: '2026-12-13T10:00:00', categories: ['news'], featured: ART[L].shots.board, excerpt: B.excerpt, meta: common }, [
    p(B.intro), h(B.listTitle), ul([...B.list, gameLangs(L).join(' / ')]), p(B.note), p(`<a href="${playUrl(L)}">${B.cta}</a>`),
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
  for (const L of Object.keys(LABELS)) nobiPage(L, src[L]);
  console.log('wrote nobiruneko');
}

for (const f of fs.readdirSync(path.join(C, 'i18n')).filter((f) => f.endsWith('.json'))) {
  const L = f.replace('.json', '');
  const t = JSON.parse(fs.readFileSync(path.join(C, 'i18n', f), 'utf8'));
  gamePage(L, t);
  pages(L, t);
  members(L, t);
  posts(L, t);
  console.log('wrote', L);
}
