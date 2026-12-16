// 『必殺技発動！』の CHANGELOG.md の1つの版から、アップデート記事の「下書き」を作る。
//   node tools/game-update.mjs 0.14.2 [--changelog ../Hissatsuwaza/CHANGELOG.md] [--publish]
// → wordpress/content/posts/update-v0-14-2.html を書き出す（既定は status: draft）。
//   内容を読み直して整えてから `node tools/wp.mjs sync --only posts` で反映する。
// 開発者向けの記述（「開発:」「通信:」で始まる項目）は除く。公開前に必ず人が読んで、事実と違う点がないか確認すること。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const ver = args.find((a) => /^\d+\.\d+\.\d+$/.test(a));
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const file = opt('changelog', path.resolve(ROOT, '../Hissatsuwaza/CHANGELOG.md'));
if (!ver) { console.error('使い方: node tools/game-update.mjs <版 例 0.14.2> [--changelog パス] [--publish]'); process.exit(1); }
const md = fs.readFileSync(file, 'utf8');
const m = md.match(new RegExp(`^## v${ver.replace(/\./g, '\\.')}[^\\n]*\\n([\\s\\S]*?)(?=^## v|$(?![\\s\\S]))`, 'm'));
if (!m) { console.error(`CHANGELOG に v${ver} がありません`); process.exit(1); }
const head = md.match(new RegExp(`^## (v${ver.replace(/\./g, '\\.')}[^\\n]*)`, 'm'))[1];
const date = (head.match(/(\d{4}-\d{2}-\d{2})/) || [])[1] || new Date().toISOString().slice(0, 10);
const inline = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/`([^`]+)`/g, '<code>$1</code>');
const out = [];
let list = [];
const flush = () => { if (list.length) { out.push(`<!-- wp:list -->\n<ul class="wp-block-list">${list.map((li) => `<!-- wp:list-item -->\n<li>${li}</li>\n<!-- /wp:list-item -->`).join('\n')}</ul>\n<!-- /wp:list -->`); list = []; } };
for (const line of m[1].split(/\r?\n/)) {
  const h3 = line.match(/^###\s+(.*)/);
  const li = line.match(/^- (.*)/);
  if (h3) { flush(); out.push(`<!-- wp:heading -->\n<h2 class="wp-block-heading">${inline(h3[1])}</h2>\n<!-- /wp:heading -->`); }
  else if (li) { if (!/^(開発|通信)[:：]/.test(li[1])) list.push(inline(li[1])); }
  else if (line.trim() && !/^\s+-/.test(line)) { flush(); out.push(`<!-- wp:paragraph -->\n<p>${inline(line.trim())}</p>\n<!-- /wp:paragraph -->`); }
}
flush();
const slug = `hissatsuwaza-v${ver.replace(/\./g, '-')}`;
const meta = { slug, title: `v${ver} アップデート情報`, date: `${date}T18:00:00`, status: args.includes('--publish') ? 'publish' : 'draft', categories: ['update'], featured: 'shot-board-v3.webp', meta: { nc_related_game: 'game:hissatsuwaza' } };
const intro = `<!-- wp:paragraph -->\n<p>『必殺技発動！』デジタル版 v${ver} の変更点です。</p>\n<!-- /wp:paragraph -->`;
const dest = path.join(ROOT, 'wordpress/content/posts', `update-v${ver.replace(/\./g, '-')}.html`);
if (fs.existsSync(dest) && !args.includes('--force')) { console.error(`${path.relative(ROOT, dest)} は既にあります（上書きは --force）`); process.exit(1); }
fs.writeFileSync(dest, `<!--meta ${JSON.stringify(meta)} -->\n${intro}\n\n${out.join('\n\n')}\n`);
console.log('書き出しました:', path.relative(ROOT, dest), `（${meta.status}）`);
