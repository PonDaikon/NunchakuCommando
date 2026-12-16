// WordPress REST API の小さなクライアント（記事・作品・固定ページを content/ から同期する）
//
// 認証: .env.local（コミットしない）に次を書く
//   WP_URL=https://nunchaku-commando.com
//   WP_USER=（管理者のユーザー名）
//   WP_APP_PASSWORD=（ユーザー → プロフィール → アプリケーションパスワード で作った値）
//   WP_RESOLVE_IP=85.131.213.131（DNS 切り替え前だけ。本番のホスト名のまま Xserver に接続する）
// 手元の Playground では WP_URL=http://127.0.0.1:9400 / WP_USER=admin / WP_COOKIE=playground_auto_login_already_happened=1（自動ログインの転送を止める）
//   パスワードは wordpress/local/tmp/app-password.txt。WP_ENV_FILE=wordpress/local/tmp/.env で別のファイルを読む
//
// 使い方:
//   node tools/wp.mjs check                 … 接続と権限の確認
//   node tools/wp.mjs sync [--only posts]   … wordpress/content/ の内容を反映（スラッグで照合して作成・更新。削除はしない）
//     --langs en,ko  … その言語のページだけを書き換える（ほかの言語は紐付けのために ID を調べるだけ）。日本語の記事の更新日を変えたくないとき
//     --match 文字列 … ファイル名にその文字を含むものだけを書き換える
//     --preview      … 下書きの言語（content/languages.json の draft）も公開で書く（手元の WordPress だけ）
//     公開していない言語（draft）は下書きで書く。サイトに無い言語は飛ばす
//   node tools/wp.mjs languages             … Polylang の言語を作る（初回だけ）
import fs from 'node:fs';
import dns from 'node:dns';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONTENT = path.join(ROOT, 'wordpress/content');

export function loadEnv() {
  const env = { ...process.env };
  for (const f of [process.env.WP_ENV_FILE, path.join(ROOT, '.env.local')].filter(Boolean)) {
    if (!fs.existsSync(f)) continue;
    for (const line of fs.readFileSync(f, 'utf8').split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
      if (m && !process.env[m[1]]) env[m[1]] = m[2].replace(/^["']|["']$/g, '');
    }
    break;
  }
  if (!env.WP_URL || !env.WP_USER || !env.WP_APP_PASSWORD) throw new Error('.env.local に WP_URL / WP_USER / WP_APP_PASSWORD がありません');
  return env;
}

// 切り替え前の確認用: WP_RESOLVE_IP を書くと、WP_URL のホスト名だけをその IP へ接続する（DNS・hosts は変えない。TLS の検証はホスト名のまま）
function pinHost(hostname, ip) {
  const orig = dns.lookup;
  dns.lookup = function (name, opts, cb) {
    if (typeof opts === 'function') { cb = opts; opts = {}; }
    if (name !== hostname) return orig.call(this, name, opts, cb);
    const family = ip.includes(':') ? 6 : 4;
    return opts && opts.all ? process.nextTick(cb, null, [{ address: ip, family }]) : process.nextTick(cb, null, ip, family);
  };
}

export function client(env = loadEnv()) {
  if (env.WP_RESOLVE_IP) pinHost(new URL(env.WP_URL).hostname, env.WP_RESOLVE_IP);
  const base = env.WP_URL.replace(/\/$/, '') + '/wp-json';
  const auth = 'Basic ' + Buffer.from(`${env.WP_USER}:${env.WP_APP_PASSWORD.replace(/\s+/g, '')}`).toString('base64');
  async function req(method, p, body, headers = {}) {
    const isBuf = body instanceof Buffer;
    const r = await fetch(base + p, {
      method,
      headers: { Authorization: auth, ...(env.WP_COOKIE ? { Cookie: env.WP_COOKIE } : {}), ...(body && !isBuf ? { 'Content-Type': 'application/json' } : {}), ...headers },
      body: body ? (isBuf ? body : JSON.stringify(body)) : undefined,
    });
    const text = await r.text();
    let json; try { json = JSON.parse(text); } catch { json = text; }
    if (!r.ok) throw new Error(`${method} ${p} → ${r.status} ${typeof json === 'object' ? json.code + ': ' + json.message : String(text).slice(0, 200)}`);
    return { json, headers: r.headers };
  }
  return { base, req, get: (p) => req('GET', p).then((r) => r.json), post: (p, b) => req('POST', p, b).then((r) => r.json) };
}

// ---------------------------------------------------------------- content/ の読み込み
// 各ファイルの先頭に <!--meta { JSON } --> を書き、続きが本文（ブロックの HTML）。
function readItem(file) {
  const src = fs.readFileSync(file, 'utf8');
  const m = src.match(/^\s*<!--meta\s*([\s\S]*?)-->\s*/);
  if (!m) throw new Error(`${file}: <!--meta {...} --> がありません`);
  const meta = JSON.parse(m[1]);
  return { ...meta, content: src.slice(m[0].length).trim(), file };
}
function readDir(dir) {
  const d = path.join(CONTENT, dir);
  if (!fs.existsSync(d)) return [];
  return fs.readdirSync(d).filter((f) => f.endsWith('.html')).sort().map((f) => readItem(path.join(d, f)));
}

// ---------------------------------------------------------------- 同期
export async function sync(api, { only, langs, match, preview } = {}) {
  const draft = preview ? [] : JSON.parse(fs.readFileSync(path.join(CONTENT, 'languages.json'), 'utf8')).draft;
  if (preview && !/^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(api.base)) throw new Error('--preview は手元の WordPress だけで使えます');
  const site = await api.get('/nc/v1/languages').then((r) => r.languages).catch(() => ['ja', 'en', 'ko', 'zh-hans', 'zh-hant']); // テーマ 1.4 以前は一覧が無い
  const write = (it) => (!langs || langs.includes(it.lang || 'ja')) && (!match || path.basename(it.file).includes(match));
  const log = (...a) => console.log(...a);
  const mediaCache = new Map();

  async function media(name) {
    if (mediaCache.has(name)) return mediaCache.get(name);
    const file = path.join(CONTENT, 'media', name);
    if (!fs.existsSync(file)) throw new Error(`画像がありません: media/${name}`);
    const slug = name.replace(/\.[^.]+$/, '').replace(/[^a-z0-9-]+/gi, '-').toLowerCase();
    const found = await api.get(`/wp/v2/media?slug=${encodeURIComponent(slug)}&_fields=id,source_url`);
    let item = found[0];
    if (!item) {
      const ext = path.extname(name).slice(1).toLowerCase();
      const type = { webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', mp4: 'video/mp4', zip: 'application/zip' }[ext];
      const r = await api.req('POST', '/wp/v2/media', fs.readFileSync(file), { 'Content-Type': type, 'Content-Disposition': `attachment; filename="${slug}.${ext}"` });
      item = r.json;
      log('  画像を追加', name, '→', item.id);
    }
    const v = { id: item.id, url: item.source_url };
    mediaCache.set(name, v);
    return v;
  }
  // 本文の {{media:name}} → URL、{{mediaid:name}} → ID、{{link:type/slug}} → URL
  const linkCache = new Map();
  async function link(ref) {
    if (linkCache.has(ref)) return linkCache.get(ref);
    const [type, slug] = ref.split('/');
    const rest = { post: 'posts', page: 'pages', game: 'game', member: 'member' }[type];
    const r = await api.get(`/wp/v2/${rest}?slug=${encodeURIComponent(slug)}&status=publish,draft,private&_fields=id,link`);
    const v = r[0] ? r[0].link : '#';
    linkCache.set(ref, v);
    return v;
  }
  async function expand(s) {
    if (typeof s !== 'string') return s;
    const re = /\{\{(media|mediaid|link):([^}]+)\}\}/g;
    let out = '', last = 0, m;
    while ((m = re.exec(s))) {
      out += s.slice(last, m.index);
      out += m[1] === 'link' ? await link(m[2]) : m[1] === 'media' ? (await media(m[2])).url : String((await media(m[2])).id);
      last = re.lastIndex;
    }
    return out + s.slice(last);
  }
  async function resolveMeta(meta = {}) {
    const out = {};
    for (const [k, v] of Object.entries(meta)) {
      if (typeof v === 'string' && v.startsWith('media:')) out[k] = (await media(v.slice(6))).id;
      else if (typeof v === 'string' && v.startsWith('game:')) out[k] = (await api.get(`/wp/v2/game?slug=${v.slice(5)}&_fields=id`))[0]?.id ?? 0;
      else if (typeof v === 'string' && v.startsWith('member:')) out[k] = (await api.get(`/wp/v2/member?slug=${v.slice(7)}&_fields=id`))[0]?.id ?? 0;
      else out[k] = await expand(v);
    }
    return out;
  }

  // カテゴリー
  const cats = {};
  if (!only || /categories|posts/.test(only)) {
    const defs = JSON.parse(fs.readFileSync(path.join(CONTENT, 'categories.json'), 'utf8'));
    for (const c of defs) {
      let t = (await api.get(`/wp/v2/categories?slug=${c.slug}&_fields=id,slug`))[0];
      if (!t) { t = await api.post('/wp/v2/categories', { name: c.name, slug: c.slug, description: c.description || '' }); log('カテゴリーを追加', c.slug); }
      else await api.post(`/wp/v2/categories/${t.id}`, { name: c.name, description: c.description || '' });
      cats[c.slug] = t.id;
      // カテゴリーの訳（スラッグは <slug>-<言語>）
      const map = { ja: t.id };
      for (const [L, [name, description]] of Object.entries(c.i18n || {})) {
        if (!site.includes(L)) continue;
        const slug = `${c.slug}-${L}`;
        let tt = (await api.get(`/wp/v2/categories?slug=${slug}&lang=${L}&_fields=id,slug`).catch(() => []))[0];
        const b = { name, description, nc_lang: L };
        tt = tt ? await api.post(`/wp/v2/categories/${tt.id}`, b) : await api.post('/wp/v2/categories', { ...b, slug });
        cats[slug] = tt.id;
        map[L] = tt.id;
      }
      if (Object.keys(map).length > 1) await api.post(`/wp/v2/categories/${t.id}`, { nc_lang: 'ja', nc_translations: map });
    }
  }

  async function upsert(rest, item, extra) {
    const lang = item.lang || 'ja';
    const q = `/wp/v2/${rest}?slug=${encodeURIComponent(item.slug)}&status=publish,draft,private,future&_fields=id,slug,nc_lang${lang !== 'ja' ? `&lang=${lang}` : ''}`;
    const list = await api.get(q).catch(() => []);
    const existing = list.find((x) => !x.nc_lang || x.nc_lang === lang) || null;
    if (!write(item)) return existing; // 書き換えない（紐付けのための ID だけ）
    const body = {
      title: item.title,
      slug: item.slug,
      status: item.status || (draft.includes(lang) ? 'draft' : 'publish'),
      content: await expand(item.content),
      ...(item.excerpt !== undefined ? { excerpt: await expand(item.excerpt) } : {}),
      ...(item.date ? { date: item.date } : {}),
      ...(item.menu_order !== undefined ? { menu_order: item.menu_order } : {}),
      ...(item.template !== undefined ? { template: item.template } : {}),
      ...(item.featured ? { featured_media: (await media(item.featured)).id } : {}),
      meta: await resolveMeta(item.meta),
      nc_lang: lang,
      ...extra,
    };
    const saved = existing ? await api.post(`/wp/v2/${rest}/${existing.id}`, body) : await api.post(`/wp/v2/${rest}`, body);
    log(`${existing ? '更新' : '作成'} ${rest}/${item.slug} [${lang}] → ${saved.id}`);
    return saved;
  }
  async function linkTranslations(rest, items, saved) {
    const groups = {};
    items.forEach((it, i) => { if (saved[i] && (it.translationOf || it.lang === 'ja' || !it.lang)) { const key = it.translationOf || it.slug; (groups[key] ||= {})[it.lang || 'ja'] = saved[i].id; } });
    for (const map of Object.values(groups)) {
      if (Object.keys(map).length < 2 || !items.some((it) => write(it) && (it.translationOf || it.slug) && Object.values(map).includes(saved[items.indexOf(it)]?.id))) continue;
      await api.post(`/wp/v2/${rest}/${Object.entries(map).find(([L]) => L !== 'ja')?.[1]}`, { nc_translations: map }); // 日本語の投稿の更新日は変えない
    }
  }

  for (const [dir, rest] of [['games', 'game'], ['members', 'member'], ['pages', 'pages'], ['posts', 'posts']]) {
    if (only && !only.split(',').includes(dir)) continue;
    const items = readDir(dir).filter((it) => site.includes(it.lang || 'ja'));
    // 日本語を先に（翻訳の紐付けのため）
    items.sort((a, b) => (a.lang && a.lang !== 'ja' ? 1 : 0) - (b.lang && b.lang !== 'ja' ? 1 : 0));
    const saved = [];
    for (const it of items) {
      const extra = {};
      if (rest === 'posts') extra.categories = (it.categories || []).map((s) => (it.lang && cats[`${s}-${it.lang}`]) || cats[s]).filter(Boolean);
      if (it.parent) extra.parent = (await api.get(`/wp/v2/pages?slug=${it.parent}&_fields=id`))[0]?.id ?? 0;
      saved.push(await upsert(rest, it, extra));
    }
    await linkTranslations(rest, items, saved);
  }

  // サイトの設定（トップページ・投稿ページなど）。"page:slug" は固定ページの ID に置き換える
  const sf = path.join(CONTENT, 'settings.json');
  if ((only === 'settings' || (!only && !langs && !match)) && fs.existsSync(sf)) {
    const conf = JSON.parse(fs.readFileSync(sf, 'utf8'));
    const body = {};
    for (const [k, v] of Object.entries(conf)) {
      body[k] = typeof v === 'string' && v.startsWith('page:') ? (await api.get(`/wp/v2/pages?slug=${v.slice(5)}&_fields=id`))[0]?.id ?? 0 : v;
    }
    await api.post('/wp/v2/settings', body);
    log('設定を反映', Object.keys(body).join(', '));
  }
}

// ---------------------------------------------------------------- コマンド
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [cmd = 'check', ...rest] = process.argv.slice(2);
  const opt = (k) => { const i = rest.indexOf('--' + k); return i >= 0 ? rest[i + 1] : undefined; };
  const api = client();
  if (cmd === 'check') {
    const me = await api.get('/wp/v2/users/me?context=edit&_fields=id,name,roles,capabilities');
    console.log('接続OK:', api.base, '/ 権限:', me.roles?.join(','), '/ Polylang:', (await api.get('/')).namespaces.includes('pll/v1') ? 'あり' : '（REST なし）');
  } else if (cmd === 'languages') {
    console.log(await api.post('/nc/v1/setup-languages', {}));
  } else if (cmd === 'sync') {
    await sync(api, { only: opt('only'), langs: opt('langs')?.split(','), match: opt('match'), preview: rest.includes('--preview') });
  } else {
    console.error('使い方: node tools/wp.mjs check | languages | sync [--only games|members|pages|posts|categories]');
    process.exit(1);
  }
}
