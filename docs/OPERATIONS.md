# 運用・公開の手順

秘密情報（WordPress の管理者パスワード・アプリケーションパスワード）は **リポジトリにもドキュメントにも書かない**。
手元の `.env.local`（`.gitignore` 済み）にだけ置く。

## 1. 記事・ページの更新（Claude Code から）

記事を書く・直す前に `docs/EDITORIAL.md`（編集方針）を読む。
1. `wordpress/content/` のファイルを追加・編集する（先頭の `<!--meta {...} -->` にスラッグ・タイトル・カテゴリー・アイキャッチ・日付）。
   - 本文の `{{media:ファイル名}}` は `wordpress/content/media/` の画像（自動でアップロード）、`{{link:post/スラッグ}}` `{{link:page/スラッグ}}` `{{link:game/スラッグ}}` はそのページの URL に置き換わる。
2. `node tools/wp.mjs check` → `node tools/wp.mjs sync [--only posts]`。スラッグで照合して作成・更新する（削除はしない。消すときは管理画面でゴミ箱へ）。
3. ゲームを更新したとき: `node tools/game-update.mjs <版>` で CHANGELOG から下書きを作り、読み直して整えてから sync。
   ゲームのカード画像が変わったら `node tools/sync-game-assets.mjs --check` → `--publish`（docs/LOCALIZATION.md）。
4. 訳: `wordpress/content/i18n/<lang>.json` を直して `node tools/build-translations.mjs` → sync。
   外国語のページの決まり・公開していない言語・新しい言語の足し方は docs/LOCALIZATION.md。`sync --langs en,ko,…` でその言語だけを書き換える。

`.env.local` の例（値は管理画面で作る）:
```
WP_URL=https://nunchaku-commando.com
WP_USER=（管理者のユーザー名）
WP_APP_PASSWORD=（ユーザー → プロフィール → アプリケーションパスワード）
```

## 2. テーマの更新
- `wordpress/theme/nunchaku/style.css` の Version を上げ、フォルダを zip にして 管理画面 → 外観 → テーマ → 新規追加 → アップロード（同じ名前は「上書き」）。
- zip の作り方（PowerShell）: `Compress-Archive -Path wordpress/theme/nunchaku -DestinationPath nunchaku.zip -Force`（zip はコミットしない）。
- PowerShell から `wp.mjs` を呼ぶときは、`--only 'pages,posts'` のように**引用符で囲む**（囲まないと配列になり、最初の1つしか反映されないことがある）。反映の後は `node tools/sync-game-assets.mjs --check --live` で全ページを確認する。

### バックアップ（本番の内容を大きく変える前に必ず）
`$env:WP_RESOLVE_IP='85.131.213.131'; node tools/backup.mjs` — 記事・固定ページ・作品・メンバー・カテゴリー・メディアの一覧・設定を REST で読み、`%USERPROFILE%\.nunchaku-commando\backup\<日時>\` に JSON で保存する（読み取りだけ。リポジトリには入れない）。戻すときは、その JSON の `content.raw`・`meta`・`status` を REST で書き戻す。テーマは前の版のコミットから zip を作り直してアップロードする。

## 3. 手元での確認
- `npm run wp:local` → http://127.0.0.1:9400 （WordPress Playground。データは起動ごとに作り直し）。
- 内容を入れる: `WP_ENV_FILE=wordpress/local/tmp/.env node tools/wp.mjs languages` → `... sync`（`.env` は `wordpress/local/tmp/app-password.txt` から作る。Playground の自動ログインの転送を止めるため `WP_COOKIE=playground_auto_login_already_happened=1`）。

## 4. 公開（切り替え）の手順と切り戻し
前提: DNS は Cloudflare のまま。ゲーム（hissatsuwaza.nunchaku-commando.com）・Worker・D1・ログイン・Stripe には触れない。
1. **バックアップ**: Cloudflare の DNS レコードを書き出す（DNS → Records → Export）。現在の静的サイトは Hissatsuwaza リポジトリの `apps/site` にある（Worker `nunchaku-commando-site`）。
2. **Xserver**: サーバーパネル → ドメイン設定 → nunchaku-commando.com を追加（✅ 2026-12-14・サーバーの IP 85.131.213.131）。**無料独自SSL は「他社ネームサーバーでのDNS認証」で切り替え前に取得済み**（✅ 2026-12-14・Let's Encrypt・apex と www・自動更新）。Cloudflare に TXT `_acme-challenge` と `_acme-challenge.www` を置いている（**更新の認証に使うので消さない**）。→ WordPress簡単インストール（管理者のユーザー名・パスワードは原作者が入力）。
3. **事前確認**: DNS を変えずに新サイトを触る方法は2つ。
   - 管理画面（ブラウザ）: Chrome をすべて閉じてから `& "C:\Program Files\Google\Chrome\Application\chrome.exe" --host-resolver-rules="MAP nunchaku-commando.com 85.131.213.131"` で起動する（その Chrome でだけ新サイトが見える。普通に起動し直せば元に戻る）。
     ※ Xserver の「動作確認URL」は使えない（2026-12-14 に試した。WordPress のログインフォームの送信先が本番ドメインのままなので管理画面に入れない。設定は OFF に戻した）。
   - REST（`tools/wp.mjs`）: `.env.local` に `WP_RESOLVE_IP=85.131.213.131` を足すと、本番のホスト名のまま Xserver に接続する（URL が本番のドメインで保存されるので、動作確認URLでは同期しない）。切り替え後はこの行を消す。
   やること: テーマのアップロード・Polylang の導入・`tools/wp.mjs languages` と `sync`。ads.txt を Xserver の「ads.txt設定」で作る（内容は今のサイトと同じ1行）。
4. **切り替え**（✅ 2026-12-15 実施）: Hissatsuwaza の `apps/site/wrangler.jsonc` からカスタムドメインを外してデプロイ（Worker 自体は残す）→ Cloudflare DNS に apex の A レコード（XserverのIP・プロキシ ON）。SSL/TLS は **Full (strict)**（✅ 2026-12-14 設定済み。自動モードは無効にした。ゲームと今の静的サイトは Worker なのでこの設定の影響を受けない）。www は apex への転送。
5. **確認**: トップ・作品ページ・/ads.txt・/robots.txt・/wp-sitemap.xml が 200。AdSense の ads.txt の状態。http→https と www→apex でリダイレクトがループしないこと（Cloudflare の Always Use HTTPS が有効。Xserver 側の「HTTPS転送」は使わない）。
   - 切り替え後の注意: Xserver の WordPressセキュリティ設定「国外アクセス制限」が有効だと、Cloudflare（海外拠点）経由の wp-admin・wp-login・wp-json が 403 になる。公開ページは影響なし。日本の回線からは `WP_RESOLVE_IP=85.131.213.131`（REST）と `--host-resolver-rules` 付きの Chrome（管理画面）で直接 Xserver に入れる。
6. **切り戻し**: A レコードを消し、`apps/site` のカスタムドメインを戻して `npx.cmd wrangler deploy -c apps/site/wrangler.jsonc`。数分で元の静的サイトに戻る。

## 5. 公開後の設定
- 外観 → カスタマイズ → サイトの設定: GA4 の測定 ID・Search Console の確認コード（既存のプロパティを確認してから。重複して作らない）・AdSense のサイト運営者 ID。
- 設定 → 表示設定: 「検索エンジンがサイトをインデックスしないようにする」に**チェックを入れない**。
- 固定ページ「プライバシーポリシー」を 設定 → プライバシー で指定。
