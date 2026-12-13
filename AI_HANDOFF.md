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
| `wordpress/local/` | 手元の確認用 WordPress Playground（`npm run wp:local` → http://127.0.0.1:9400 ） |
| `docs/DESIGN.md` / `docs/OPERATIONS.md` | デザイン方針 / 運用・公開・切り替え・切り戻しの手順 |

## 現在の状態（2026-12-14）
- テーマ・内容・訳文を手元の Playground で作成し、PC・スマホで撮影して確認済み（未公開）。
- 本番（nunchaku-commando.com）はまだ Cloudflare Workers の静的サイト（Hissatsuwaza リポジトリの `apps/site`）。**切り替えは未実施**。
- 次: Xserver にドメイン追加 → WordPress を入れる（管理者パスワードは原作者が入力）→ テーマ・内容を反映 → hosts の書き換え相当（ブラウザの `--host-resolver-rules`）で確認 → Cloudflare の apex を Xserver へ → ads.txt と AdSense を確認。手順は docs/OPERATIONS.md。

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
