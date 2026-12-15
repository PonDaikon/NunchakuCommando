# AI_HANDOFF — ヌンチャクコマンドー公式サイト（WordPress）

作業の最初と最後に必ず確認・更新する。秘密情報（パスワード・アプリケーションパスワード・APIキー）はここにもリポジトリにも書かない。

## 構成
| 場所 | 内容 |
|---|---|
| ルートの `index.html` `blog/` `js/` `assets/` | 以前の静的サイト（GitHub Pages: https://pondaikon.github.io/NunchakuCommando/ ）。**移行元・バックアップとして残す（削除しない）** |
| `wordpress/theme/nunchaku/` | オリジナルテーマ（有料テーマ・有料プラグインは使わない） |
| `wordpress/content/` | 記事・固定ページ・作品・メンバー（HTML＋先頭の `<!--meta {...} -->`）、画像（`media/`）、カテゴリー、設定、訳文（`i18n/`） |
| `tools/wp.mjs` | WordPress REST API で `wordpress/content/` を反映（スラッグで照合して作成・更新。削除はしない） |
| `tools/build-translations.mjs` | `i18n/<lang>.json` から作品ページ・主な固定ページの各言語版を生成 |
| `tools/game-update.mjs` | 『必殺技発動！』の CHANGELOG からアップデート記事の下書きを作る |
| `tools/shots.mjs` | PC・スマホの撮影（画面の高さごと。読み込めていない画像・横はみ出しも表示） |
| `tools/shots-sp.mjs` | スマホ幅（360/390/430）の撮影。ファーストビュー＋ページ全体（PowerShell から） |
| `tools/compose-nobiruneko.mjs` | のび〜るねこの広報画像を Unity の撮影結果から合成 |
| `wordpress/local/` | 手元の確認用 WordPress Playground（`npm run wp:local` → http://127.0.0.1:9400 ） |
| `docs/DESIGN.md` / `docs/OPERATIONS.md` | デザイン方針 / 運用・公開・切り替え・切り戻しの手順 |

## 現在の状態（2026-12-15 更新）
### 本番に公開済み（https://nunchaku-commando.com ・ Xserver の WordPress）
- **2026-12-15 に本番を切り替え済み**（Cloudflare の apex → Xserver 85.131.213.131、プロキシ ON、Full (strict)）。旧静的サイト（Hissatsuwaza `apps/site` の Worker）は残してある（切り戻しは docs/OPERATIONS.md 4.6）。
- テーマ nunchaku **1.0.0**・Polylang 3.9.3・5言語・記事/作品（必殺技発動！のみ）/固定ページ・ads.txt（Xserver の ads.txt設定）。
- 管理者ユーザー名は creative.kazoku。アプリケーションパスワード「claude-sync」は `.env.local` にだけ保存。
### 手元とGitHubにあるが、本番には未反映
- テーマ **1.1.0**（STUDIO 見出しの新しい文言と改行・日本語の禁則・作品欄のレイアウト（1本目＝大きく、2本目＝作品色の面＋ループ動画、3本目以降は左右交互）・明るい作品ページ・ジャンル/発売時期の欄）。
- のび〜るねこの作品ページ（5言語・`wordpress/content/games/nobiruneko*.html`、元データ `games-src/nobiruneko.json`）と素材 `media/nobiruneko/`。
- テーマ **1.2.0**: スマホ版の全面的な見直し（ヘッダー 56px・ファーストビューを縦長の絵＋文字に組み直し・主ボタン 1 つ＋文字リンク・全ページの余白と文字の大きさ・フッター・メニュー）。360/390/430px で撮影して確認済み（docs/DESIGN.md「スマホ」）。あわせて: 作品一覧の並びを表示順に／暗い作品が 2 本目に来たときの文字色／カード一覧の左端の余白／動画のポスターが mp4 を指していた不具合（ポスターを play-*-poster.webp に改名）。
- 反映方法: テーマは zip を管理画面からアップロード（ログインは原作者）、内容は `node tools/wp.mjs sync`。
### 本番の問題・確認事項
- **Cloudflare 経由だと wp-admin・wp-login・wp-json が 403**（Xserver の WordPressセキュリティ設定「国外アクセス制限」が Cloudflare の海外拠点を弾く）。公開ページは問題なし。回避: REST は `.env.local` に `WP_RESOLVE_IP=85.131.213.131`（日本の回線から直接 Xserver へ）、管理画面は `--host-resolver-rules` 付きの Chrome。設定を外すかは原作者の判断待ち。
- WordPress 7.2 の更新通知あり（未更新）。CloudSecure WP Security 有効。
- 管理者ユーザー名が CreativeKazoku のサイトと同じ（パスワードを使い回していないか原作者が確認）。
- AdSense の ads.txt の状態は AdSense 管理画面で原作者が確認。
- Hissatsuwaza リポジトリの `apps/site/wrangler.jsonc`（routes を空にした変更）が未コミット。
- **WordPress 上で直接変えた内容は、可能な限り `wordpress/content/` にも反映してコミットする**（REST の sync は手元→本番の一方向。本番で直した文章は手元のファイルにも書き戻す）。作業の終わりには必ず AI_HANDOFF.md を更新して Push する。

### のび〜るねこ 広報素材（Unity・G:\Unity\NobiruNeko）
- 撮影専用の Editor スクリプト `Assets/_PromoCapture/Editor/PromoCapture.cs`（製品版のビルドには入らない。ゲームの仕様・物理・バランスは変更していない）で 13 ミニゲームの静止画・キャラクターの正面・プレイ動画 11 本（1080p と Web 用 720p）を収録。
- 完成素材: `Promo/deliverables/`（キービジュアル横/縦・キャラクター・ステージ・OGP・ロゴ・スクリーンショット10・動画）。合成は `tools/compose-nobiruneko.mjs`。キービジュアル等の合成画像には「開発中の画面」と明記、スクリーンショットと動画は無加工のプレイ画面。原本は Git に入れない（`Promo/README.md` に撮り直し方）。
- 未定の事項（発売日・機種・オンライン対戦）は「未定／開発・テスト中」とだけ書く。

## 作業記録
### 2026-12-13〜14 WordPress へのリニューアル（準備）
- テーマ `nunchaku`: 白黒のギャラリー型（Annapurna Interactive を主な参考に、余白・大きなビジュアル・非対称・控えめな動き）。作品ページは作品の色（`nc_color` / `nc_bg`）で世界観を出す。
- 投稿タイプ: 作品（`game`、/games/）・メンバー（`member`）。投稿のカテゴリー: お知らせ・アップデート情報・ゲーム攻略・初心者向けガイド・開発日誌・カード紹介・ボードゲーム制作・イベント情報（＋非公開の「過去の記事」）。
- 多言語: Polylang（無料）。日本語は URL に言語を付けず、他は /en/ /ko/ /zh-hans/ /zh-hant/。無料版は言語ごとに別のスラッグが必要なので、訳したページは `about-en` のようなスラッグ。テンプレートは日本語版のスラッグのものを使う（`page_template_hierarchy`）。記事に訳が無い言語では日本語の記事を出す。
- 移行した記事: ブログ開設・必殺技発動！商品紹介（当時の内容である旨を先頭に追記）・お知らせ3件。マネコモ・Web制作事例は「過去の記事」として非公開＋noindex（削除していない）。サンプル記事は移していない。
- 新しい記事: デジタル版の公開・サイトのリニューアル・v0.13・v0.14・遊び方・呪文カード紹介・呪文チェックの考え方・開発日誌（いずれも Hissatsuwaza の CHANGELOG・GAME_RULES・cards.json・ゲーム内の表記に基づく）。
- 画像: キービジュアル（カードの絵と背景から合成。横長・縦長）、ゲーム画面（手元のゲームを CPU 対戦で撮影）、カード画像（ゲームの配信用素材）。

## 既知の問題・確認事項
- PV（プロモーション動画）は未制作。作品の `nc_pv_url` が空のため動画欄は出ない。
- 運営者情報に運営責任者の氏名は載せていない（ゲームの特商法の表記には掲載済み）。載せるかは原作者が判断。
- 訳文は機械的な確認のみ。ネイティブの確認は未実施。
- 移行した旧記事の本文は以前の HTML のまま（絵文字の見出しなど）。
