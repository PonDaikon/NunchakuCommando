// 本番の WordPress の内容（記事・固定ページ・作品・メンバー・カテゴリー・画像の一覧・設定）を JSON で保存する。変更の前に実行する。
//   node tools/backup.mjs [保存先]   … 既定は %USERPROFILE%\.nunchaku-commando\backup\<日時>（Git の外。非公開の記事も含むため）
// 戻すとき: 各 JSON の content.raw・title.raw・excerpt.raw・meta を、同じ ID へ POST /wp/v2/<種類>/<ID> する（docs/OPERATIONS.md「バックアップ」）
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { client } from './wp.mjs';

const stamp = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 16).replace(/[-:]/g, '').replace('T', '-');
const out = process.argv[2] || path.join(os.homedir(), '.nunchaku-commando', 'backup', stamp);
fs.mkdirSync(out, { recursive: true });
const api = client();
for (const [type, q] of Object.entries({ posts: 'status=publish,draft,private,future', pages: 'status=publish,draft,private', game: 'status=publish,draft,private', member: 'status=publish,draft,private', categories: '', media: '' })) {
  const all = [];
  for (let page = 1; ; page++) {
    // lang= を空にすると、Polylang の全言語を返す
    const { json, headers } = await api.req('GET', `/wp/v2/${type}?context=edit&per_page=100&page=${page}&lang=&${q}`);
    all.push(...json);
    if (page >= Number(headers.get('x-wp-totalpages') || 1)) break;
  }
  fs.writeFileSync(path.join(out, `${type}.json`), JSON.stringify(all, null, 1));
  console.log(type, all.length, '件');
}
fs.writeFileSync(path.join(out, 'settings.json'), JSON.stringify(await api.get('/wp/v2/settings'), null, 1));
console.log('保存先:', out);
