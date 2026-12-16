// GA4 + Search Console の取得と分析（読み取り専用・依存なし）。
// 認証: 環境変数 GOOGLE_SA_JSON（サービスアカウントの鍵）。report.ps1 が DPAPI から復号して渡す。ファイルには書かない。
// 使い方: node fetch.mjs --ga4=<プロパティID> --gsc=<プロパティ> --out=<フォルダー>
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const args = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, ...v] = a.replace(/^--/, '').split('='); return [k, v.join('=')]; }));
const sa = JSON.parse(process.env.GOOGLE_SA_JSON || 'null');
if (!sa) { console.error('GOOGLE_SA_JSON がありません（report.ps1 から実行してください）'); process.exit(2); }

const b64 = (x) => Buffer.from(x).toString('base64url');
async function token() {
  const now = Math.floor(Date.now() / 1000);
  const body = `${b64(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))}.${b64(JSON.stringify({ iss: sa.client_email, scope: 'https://www.googleapis.com/auth/analytics.readonly https://www.googleapis.com/auth/webmasters.readonly', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 }))}`;
  const jwt = `${body}.${crypto.createSign('RSA-SHA256').update(body).sign(sa.private_key, 'base64url')}`;
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt }) });
  const j = await r.json();
  if (!j.access_token) throw new Error(`認証に失敗: ${r.status} ${j.error || ''}`);
  return j.access_token;
}
const tok = await token();
async function post(url, data) {
  const r = await fetch(url, { method: 'POST', headers: { Authorization: `Bearer ${tok}`, 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(j.error?.message || `HTTP ${r.status}`); e.status = r.status; throw e; }
  return j;
}

const day = (n) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
const CUR = { startDate: '28daysAgo', endDate: 'yesterday' }, PREV = { startDate: '56daysAgo', endDate: '29daysAgo' };
async function ga(dims, mets, { range = CUR, filter, limit = 200 } = {}) {
  const j = await post(`https://analyticsdata.googleapis.com/v1beta/properties/${args.ga4}:runReport`, {
    dateRanges: [range], dimensions: dims.map((name) => ({ name })), metrics: mets.map((name) => ({ name })), limit,
    ...(filter ? { dimensionFilter: { filter: { fieldName: 'eventName', inListFilter: { values: filter } } } } : {}),
  });
  return (j.rows || []).map((r) => ({ d: (r.dimensionValues || []).map((x) => x.value), m: r.metricValues.map((x) => Number(x.value)) }));
}
async function gsc(dimensions, start, end, rowLimit = 1000) {
  const j = await post(`https://searchconsole.googleapis.com/webmasters/v3/sites/${encodeURIComponent(args.gsc)}/searchAnalytics/query`, { startDate: start, endDate: end, dimensions, rowLimit });
  return (j.rows || []).map((r) => ({ k: r.keys || [], clicks: r.clicks, impressions: r.impressions, ctr: r.ctr, position: r.position }));
}

const out = { fetched_at: new Date().toISOString(), ga4: null, gsc: null, errors: [] };
const KEY = ['play_click', 'booth_click', 'view_game', 'match_start', 'match_complete', 'rematch', 'language_switch', 'video_complete'];
try {
  const T = ['screenPageViews', 'activeUsers', 'sessions', 'engagementRate'];
  const [total, prev, pages, channels, events, games] = await Promise.all([
    ga([], T), ga([], T, { range: PREV }), ga(['hostName', 'pagePath'], ['screenPageViews', 'activeUsers']),
    ga(['sessionDefaultChannelGroup'], ['sessions', 'engagementRate']), ga(['eventName'], ['eventCount', 'activeUsers'], { filter: KEY }),
    ga(['customEvent:game_name', 'eventName'], ['eventCount'], { filter: ['play_click', 'booth_click', 'view_game'] }),
  ]);
  out.ga4 = { total: total[0]?.m || [0, 0, 0, 0], prev: prev[0]?.m || [0, 0, 0, 0], pages, channels, events, games };
} catch (e) { out.errors.push(`GA4: ${e.message}`); }
try {
  const s = day(30), e = day(3);
  const [total, prev, queries, pages] = await Promise.all([gsc([], s, e), gsc([], day(58), day(31)), gsc(['query', 'page'], s, e), gsc(['page'], s, e)]);
  out.gsc = { range: [s, e], total: total[0] || null, prev: prev[0] || null, queries, pages };
} catch (e) { out.errors.push(`Search Console: ${e.status === 403 ? '閲覧の権限がまだありません（docs/ANALYTICS.md「定期レポート」）' : e.message}`); }

// ---- レポート。データが少ない間は傾向を断定しない ----
const md = [`# ヌンチャクコマンドー アクセス・検索レポート（${new Date().toLocaleDateString('ja-JP', { timeZone: 'Asia/Tokyo' })}）`, ''];
const acts = [];
const pct = (x) => `${(x * 100).toFixed(1)}%`;
const cell = (s) => String(s).replace(/\|/g, '／');
if (out.ga4) {
  const g = out.ga4, [v, u, s, er] = g.total, ev = Object.fromEntries(g.events.map((e) => [e.d[0], e.m[0]]));
  md.push('## アクセス（直近28日・GA4）', '', `- 表示 ${v}（前の28日 ${g.prev[0]}）/ ユーザー ${u}（${g.prev[1]}）/ セッション ${s}（${g.prev[2]}）/ エンゲージメント率 ${pct(er)}`, '');
  md.push('| 成果 | 回数 |', '|---|---|', ...KEY.map((k) => `| ${k} | ${ev[k] || 0} |`), '');
  if (g.games.length) md.push('| 作品 | 操作 | 回数 |', '|---|---|---|', ...g.games.map((r) => `| ${cell(r.d[0])} | ${r.d[1]} | ${r.m[0]} |`), '');
  md.push('| 流入元 | セッション | エンゲージメント率 |', '|---|---|---|', ...g.channels.map((r) => `| ${r.d[0]} | ${r.m[0]} | ${pct(r.m[1])} |`), '');
  md.push('| よく見られたページ | 表示 | ユーザー |', '|---|---|---|', ...g.pages.slice(0, 20).map((r) => `| ${cell(r.d[0] + r.d[1])} | ${r.m[0]} | ${r.m[1]} |`), '');
  if (s < 100) acts.push(`セッションが ${s} と少ないため、傾向の判断は保留（100 以上になってから）。`);
  else {
    if (ev.view_game && (ev.play_click || 0) / ev.view_game < 0.1) acts.push('作品ページからゲームへ進む割合が 10% 未満。「無料プレイ」ボタンの位置と文言を見直す。');
    if (ev.match_start >= 20 && (ev.match_complete || 0) / ev.match_start < 0.5) acts.push('対戦の完走率が 50% 未満。途中終了の理由（reason）を GA4 で確認する。');
  }
}
if (out.gsc) {
  const g = out.gsc, t = g.total || { clicks: 0, impressions: 0, ctr: 0, position: 0 };
  md.push(`## 検索（${g.range.join('〜')}・Search Console）`, '', `- 表示回数 ${t.impressions}（前の期間 ${g.prev?.impressions || 0}）/ クリック ${t.clicks}（${g.prev?.clicks || 0}）/ CTR ${pct(t.ctr)} / 平均順位 ${t.position.toFixed(1)}`, '');
  const top = [...g.queries].sort((a, b) => b.impressions - a.impressions);
  md.push('| キーワード | ページ | 表示 | クリック | 順位 |', '|---|---|---|---|---|', ...top.slice(0, 20).map((r) => `| ${cell(r.k[0])} | ${r.k[1]} | ${r.impressions} | ${r.clicks} | ${r.position.toFixed(1)} |`), '');
  for (const r of top.filter((r) => r.impressions >= 30 && r.position >= 8 && r.position <= 20).slice(0, 5)) acts.push(`「${cell(r.k[0])}」は ${r.position.toFixed(1)} 位（表示 ${r.impressions}）。${r.k[1]} の本文に説明を足す。`);
  for (const r of g.pages.filter((r) => r.impressions >= 100 && r.position <= 10 && r.ctr < 0.02).slice(0, 5)) acts.push(`${r.k[0]} は順位 ${r.position.toFixed(1)} のわりに CTR ${pct(r.ctr)}。タイトルと説明文を見直す。`);
}
md.push('## 次にやること', '', ...(acts.length ? acts : ['基準に当てはまる改善点はなし。']).map((a) => `- ${a}`), '');
if (out.errors.length) md.push('## 取得できなかったもの', '', ...out.errors.map((e) => `- ${e}`), '');

fs.mkdirSync(args.out, { recursive: true });
const f = path.join(args.out, day(0));
fs.writeFileSync(`${f}.json`, JSON.stringify(out, null, 1));
fs.writeFileSync(`${f}.md`, md.join('\n'));
console.log(`${f}.md`);
for (const e of out.errors) console.log(`注意: ${e}`);
process.exitCode = out.ga4 ? 0 : 1;
