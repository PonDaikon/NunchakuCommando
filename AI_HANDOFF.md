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
| `tools/sync-game-assets.mjs` / `tools/kv-cards.mjs` / `tools/game-logos.mjs` | ゲームの最新の**ロゴ**・カード画像・画面を取り込み、言語別のメインビジュアル・カード紹介・共有画像をまとめて作り直す。`--check --live` で公開中の全ページの更新漏れを調べる |
| `tools/game-update.mjs` | 『必殺技発動！』の CHANGELOG からアップデート記事の下書きを作る |
| `tools/shots.mjs` | PC・スマホの撮影（画面の高さごと。読み込めていない画像・横はみ出しも表示） |
| `tools/shots-sp.mjs` | スマホ幅（360/390/430）の撮影。ファーストビュー＋ページ全体（PowerShell から） |
| `tools/make-montage.mjs` | 動画の切り出し・つなぎ（ffmpeg なし。ヘッドレス Edge の WebCodecs で H.264＋AAC。区間・ループのつなぎ目・出力サイズ・ポスターを JSON で指定） |
| `tools/analytics/report.ps1` | GA4・Search Console の週次レポート（読み取り専用。鍵とレポートは `%USERPROFILE%\.nunchaku-commando`） |
| `tools/remux-mp4.mjs` | ブラウザ録画（断片 mp4）を 再エンコードなしで シークできる mp4 に並べなおす（断片の開始時刻 tfdt どおり） |
| `tools/compose-nobiruneko.mjs` | のび〜るねこの広報画像を Unity の撮影結果から合成 |
| `wordpress/local/` | 手元の確認用 WordPress Playground（`npm run wp:local` → http://127.0.0.1:9400 ） |
| `docs/DESIGN.md` / `docs/OPERATIONS.md` | デザイン方針 / 運用・公開・切り替え・切り戻しの手順 |
| `docs/LOCALIZATION.md` | **多言語の決まり**（正式タイトル・購入導線は日本語だけ・タイ語の公開手順・言語を足すときの作業） |
| `tools/i18n-media.mjs` / `tools/check-i18n.mjs` / `tools/backup.mjs` | 共有画像の合成（sync-game-assets が使う） / 多言語ページの検査と撮影 / 本番の内容のバックアップ |
| `docs/ANALYTICS.md` | **アクセス解析（GA4）・Cookie の同意・Search Console** の設定と実装（ゲームと共通のプロパティ） |
| `docs/EDITORIAL.md` | **記事の編集方針**（開発日誌は原作者の視点で書く。AI の作業報告や CHANGELOG の文章化にしない）。記事を書く前に必ず読む |

## 現在の状態（2026-12-17 更新）
### 本番に公開済み（https://nunchaku-commando.com ・ Xserver の WordPress）
- **『必殺技発動！』オープンベータの広報**（2026-12-17 公開・確認済み）: プレスページ `/press/`・`/en/press-en/`（`pages/07-press*.html`。素材一式の zip 116点・67MB、予告動画 PC・スマホ、利用条件）、お知らせ2本（`posts/news-open-beta*.html`）。リリースの本文は5言語（`content/press/release_*.txt`）。お問い合わせからもリンク。各言語の「サポーター会員は準備中」を受付中に、対応言語を6言語に直した。
  - 素材一式の作り直し: `node tools/press-kit.mjs --game <ゲームの作業場所> --phone <スマホの画面> --video <動画の場所>`。**zip と mp4 は Git に入れない**（公開版は WordPress のメディアにある）。会員限定の演出は「サポーター会員限定演出」のフォルダに分けてある
  - 紹介リンク（`?ref=`）はお知らせの「遊ぶ」ボタンだけに使い、その場で説明している。canonical・サイトマップは通常の URL。プレスの送り先と結果はゲーム側の `Docs/marketing/press-log.json`
  - お知らせは日・英だけ。AdSense は「準備中」（12-17 確認）。承認されたら、お知らせの「広告は審査通過後に開始予定」を直す
- **『必殺技発動！』の正式ロゴの刷新・テーマ 1.5.1**（2026-12-17 公開・確認済み）: 6言語のロゴ・共有画像・ゲーム画面（各6枚）、トップのループと特長4の動画（`-v4`）、開発日誌・v0.13 の記事の画像を新しいロゴに差し替え。繁体字は FINAL_v2。ロゴの影を外し、スマホのロゴを少し大きくした（のび〜るねこは変更なし）。公開中の102ページに前のロゴが無いこと、6言語×PC/スマホ幅、GA4・canonical・hreflang・noindex を確認。正本はゲームの `design/logo/official.json`（docs/LOCALIZATION.md「ロゴ」）。アナログ版の商品写真は変更していない。反映前のバックアップは `%USERPROFILE%\.nunchaku-commando\backup\20261216-2335`。前のロゴの画像は、どのページからも使っていないがメディアには残っている。
- **ゲーム v0.23.0（7点先取・発動演出）への対応**（2026-12-16 公開・確認済み）: 現在のブラウザ版の勝利条件を7点先取に（アナログ版の記事は10点のまま）。ゲーム画面を6言語で撮り直し（`media/i18n3/`・`shot-*-v3.webp`）、作品ページの特長の動画5本・トップのループ・開発日誌の動画を `-v3` に差し替え（7点先取の対戦。発動演出はサポーター会員限定のもので、その旨を注記）。更新の記事 /hissatsuwaza-v0-23/。`sync` は大きな動画のアップロードで一時的に失敗することがある（もう一度実行すれば続きから進む）。
- **2026-12-15 に本番を切り替え済み**（Cloudflare の apex → Xserver 85.131.213.131、プロキシ ON、Full (strict)）。旧静的サイト（Hissatsuwaza `apps/site` の Worker）は残してある（切り戻しは docs/OPERATIONS.md 4.6）。
- **テーマ nunchaku 1.4.2・自分たちのアクセスの除外と定期レポート**（2026-12-16 公開・確認済み）: 管理者・自動テスト・手元の環境・自宅の回線を GA4 の集計から外した（詳細は docs/ANALYTICS.md「自分たちのアクセスの除外」）。GA4 の週次レポート `tools/analytics/report.ps1`（毎週月曜 9:30、タスク NunchakuCommando-Analytics。鍵とレポートは Git の外）。
- **テーマ nunchaku 1.4.1・プレイ映像の撮り直し**（2026-12-16 公開・確認済み）: トップの1本目は小窓をやめ、読み込みまではキービジュアル → 再生が始まったら同じ枠（16:9）いっぱいの動画へ切り替え（`.game-tile__loop`。`playing` で `is-playing` を付ける）。この動画だけ白黒にしない（属性を色で見分けるゲームのため）・ホバーの拡大もしない。動きを減らす設定ではキービジュアルのまま。動画6本（トップのループ 36.6秒、特長 10.6／40.7／16.9／18.5／7.0秒）を新しい録画に差し替え（ファイル名は `-v2`）。作品ページ5言語・開発日誌（特長2・4）にも反映。GA4 の `video_title` は末尾の `-v<数字>` を外すので、差し替え前と同じ名前で集計が続く。
- 公開後の確認（2026-12-16・1.4.1）: 5言語のトップと作品ページ・開発日誌を PC（1440）とスマホ幅（390）で確認。読み込み時の mp4 は 0 本、画面外で停止、横はみ出し・エラーなし。6本とも最後まで再生（コマ落ち 0）。実機のスマホは未確認。
- **テーマ nunchaku 1.4.0・GA4・Search Console**（2026-12-15 公開）: GA4 プロパティ「ヌンチャクコマンドー」（G-GPKVD4K0NR、ゲームと共通）。`assets/js/analytics.js` で作品ページの閲覧・無料プレイ／BOOTH のクリック・動画の再生と進み具合・言語切り替えを作品名と位置つきで計測。EEA・英国・スイスは同意するまで計測しない（5言語のバナー、フッターの「Cookie の設定」）。ログイン中の管理者は計測しない。hreflang に x-default（日本語）を追加。プライバシーポリシーの「2. アクセス解析」を更新（本番に同期済み）。Search Console はドメインプロパティで所有権確認（Cloudflare に TXT を追加のみ）・サイトマップ送信・GA4 とリンク。本番で PC のイベントの受信（リアルタイム）とサイト→ゲームのセッションの継続を確認。詳細は docs/ANALYTICS.md。
- テーマ 1.3.1（2026-12-15 公開）: 記事の著者（`nc_author`＝メンバー。`tools/wp.mjs` の meta に `member:<slug>`）。見出しの下に「文 ぽん大根」とアイコン、構造化データの author が Person に。本文の動画（`wp:video`）と2列の画像（`wp:columns`、スマホは1列・`is-phone` は2列のまま）のスタイル。
- **開発日誌「テーブルからブラウザへ — 『必殺技発動！』デジタル版に込めたこだわり」**（2026-12-15 全面改稿・URL は /devlog-from-table-to-browser/ のまま）: ぽん大根の一人称で、演出・呪文チェック・音楽・条件表示と制限時間・成長要素・オンラインと5言語・スマホ版。Hissatsuwaza の記録（原作者の指示・CHANGELOG・設計比較画像）に基づく。画像は `media/devlog/`（録画からの静止画と、手元の環境での撮影。ランキングの画面はテスト用の名前である旨をキャプションに明記）、動画は特長動画 2・4 を再利用。公開後に PC（1440）・スマホ（390）で画像20枚・動画2本・横はみ出しなしを確認。
- テーマ 1.3.0（2026-12-15 公開）: 実際のプレイ映像。1本目の作品（必殺技発動！）はキービジュアルのまま右下に小さな窓でループ〔1.4.1 で廃止〕（`nc_loop_video`／`nc_loop_poster`）、作品ページの特長に音を出せる動画（`.nc-feature--video`・`.nc-sound`）。どの動画も `preload="none"`＋画面に入ってから読み込み・再生、外れたら停止、動きを減らす設定では自動再生せず再生バーを表示。
- テーマ 1.2.1 までの内容: STUDIO の新しい見出し・本文と改行、日本語の禁則、作品欄（1本目＝大きく、2本目＝作品色の面＋ループ動画、3本目以降は左右交互）、明るい作品ページ、スマホ版の全面的な見直し、作品ごとの OGP 画像（`nc_og_image`）。
- **のび〜るねこ**（2026-12-15 公開）: トップと作品一覧に掲載、作品ページ 5 言語（/games/nobiruneko/ ・ /en/games/nobiruneko-en/ など）、画像・動画（`media/nobiruneko/`）。PC の絵はロゴなしの `hero-wide.webp`、スマホは `hero-tall.webp`、共有は `og.jpg`。
- **プレイ映像**（2026-12-15 公開）: のび〜るねこ＝作品ページの動画を 障害物レース・ナワバリ大作戦・つなひき・びしょぬれ に変更、トップのループ（約14秒・4種）。必殺技発動！＝トップのループ（18.1秒）と作品ページの特長 5 本（入れ替え・アイテム／呪文チェック／反響する詠唱／必殺技と勝利／対戦報酬）、5 言語。
- 必殺技発動！のキービジュアル・ファーストビュー・掲載画像は変更なし。Polylang 3.9.3・5言語・記事/固定ページ・ads.txt（Xserver の ads.txt設定）。
- 公開後の確認（2026-12-15）: 公開URLで PC（1440）・スマホ（360/390/430）を撮影、全ページ画像の読み込みOK・横はみ出しなし、5言語表示OK、動画 4 本が Chrome で再生されること・Cloudflare 経由で mp4 の範囲リクエスト（206）が通ることを確認。
- 管理者ユーザー名は creative.kazoku。アプリケーションパスワード「claude-sync」は `.env.local` にだけ保存。
- **テーマ 1.5.0・タイ語の公開・言語別のカード（2026-12-16 公開・確認済み）**: 6言語。メインビジュアル（PC・スマホ）・カード紹介・共有画像・ゲーム画面が表示言語のものになった。カードの正本はゲームで、`tools/sync-game-assets.mjs` が一括で取り込む。公開URLで6言語×PC/スマホ幅の表示・画像・hreflang・横はみ出しを確認。作品ページの URL は `/<言語>/game/hissatsuwaza-<言語>/`。
### 手元とGitHubにあるが、本番には未反映
- 【反映済み・記録】**多言語化の改善とテーマ 1.5.0（2026-12-16）**: 正式タイトル・新しい英語ロゴ・言語別の実画面と共有画像・外国語のアナログ版購入導線の削除・紹介文の書き直し・`?lang=` の引き継ぎ・hreflang／canonical・タイ語（下書き）。本番の内容のバックアップは `%USERPROFILE%\.nunchaku-commando\backup\20261216-1803`。
  - 反映の順番: ① `sync --only games|pages|members --langs en,ko,zh-hans,zh-hant`（各2回） ② 原作者が管理画面からテーマ 1.5.0 の zip をアップロード ③ `node tools/wp.mjs languages` → 全体の sync（2回。タイ語は下書き）。**記事の翻訳は②の後**（1.4.2 のままだと日本語の作品カードが出る）。
  - タイ語の公開は、ゲーム本番がタイ語に対応してから（docs/LOCALIZATION.md）。
- 反映方法: テーマは zip（`tar.exe -a -c -f nunchaku.zip nunchaku` を `wordpress/theme` で）を管理画面からアップロード（ログインは原作者。Chrome は `--host-resolver-rules` で Xserver に直接）、内容は PowerShell で `$env:WP_RESOLVE_IP='85.131.213.131'; node tools/wp.mjs sync`（新しい画像のリンクを解決するため 2 回）。
- 公開後の確認（2026-12-15・1.3.0）: PC（1440）・スマホ（390）・動きを減らす設定で、最初の読み込みで mp4 を 1 本も取りに行かないこと、画面に入った動画だけ読み込んで再生・外れたら停止、音のボタン、5 言語の動画とポスターがすべて 200、実機の Chrome で再生されることを確認。
### 本番の問題・確認事項
- **GA4 のキーイベント**: play_click・match_start は 2026-12-16 に指定済み。**booth_click・match_complete は残り**（実際のイベントが届いて 管理 → データの表示 → イベント → 最近のイベント に出たら星を付ける）。
- **Search Console の API は未接続**: 読み取り用のサービスアカウントを画面から追加できない（Google 側が「メールアドレスが見つかりません」と拒否。2026-12-16）。数日おいて nunchaku-commando.com（ドメイン）の 設定 → ユーザーと権限 で「制限付き」として追加し直す。追加できれば次のレポートから自動で入る。**所有者にはしない**（原作者の判断）。
- **次の作業（2026-12-18 以降）**: GA4 の通常レポートで、自宅からのアクセスが入っていないことをもう一度確認する。
- 実機スマホでの GA の受信は未確認（スマホ幅 390 の同意バナーの表示は、EEA を模擬してサイト〔手元〕とゲーム〔本番〕で確認済み）。
- **Cloudflare 経由だと wp-admin・wp-login・wp-json が 403**（Xserver の WordPressセキュリティ設定「国外アクセス制限」が Cloudflare の海外拠点を弾く）。公開ページは問題なし。回避: REST は `.env.local` に `WP_RESOLVE_IP=85.131.213.131`（日本の回線から直接 Xserver へ）、管理画面は `--host-resolver-rules` 付きの Chrome。設定を外すかは原作者の判断待ち。
- WordPress 7.2 の更新通知あり（未更新）。CloudSecure WP Security 有効。
- 管理者ユーザー名が CreativeKazoku のサイトと同じ（パスワードを使い回していないか原作者が確認）。
- AdSense の ads.txt の状態は AdSense 管理画面で原作者が確認。
- Hissatsuwaza リポジトリの `apps/site/wrangler.jsonc`（routes を空にした変更）が未コミット。
- **WordPress 上で直接変えた内容は、可能な限り `wordpress/content/` にも反映してコミットする**（REST の sync は手元→本番の一方向。本番で直した文章は手元のファイルにも書き戻す）。作業の終わりには必ず AI_HANDOFF.md を更新して Push する。

### のび〜るねこ 広報素材（Unity・G:\Unity\NobiruNeko）
- 撮影専用の Editor スクリプト `Assets/_PromoCapture/Editor/PromoCapture.cs`（製品版のビルドには入らない。ゲームの仕様・物理・バランスは変更していない）で 13 ミニゲームの静止画・キャラクターの正面・プレイ動画 11 本（1080p と Web 用 720p）を収録。
- 完成素材: `Promo/deliverables/`（サイト用はほかに `hero-wide`・`hero-tall`＝ロゴなし。`ONLY=hero node tools/compose-nobiruneko.mjs` で作り直せる）（キービジュアル横/縦・キャラクター・ステージ・OGP・ロゴ・スクリーンショット10・動画）。合成は `tools/compose-nobiruneko.mjs`。キービジュアル等の合成画像には「開発中の画面」と明記、スクリーンショットと動画は無加工のプレイ画面。原本は Git に入れない（`Promo/README.md` に撮り直し方）。
- 2026-12-15 追加撮影: `Promo/capture-20261215-video3/`（障害物レース・ナワバリ）。トップのループの高画質版 `Promo/deliverables/video/loop-montage-1080p.mp4`。掲載から外した おおずもう・いすとり の動画は削除せず保管（`Promo/` と `wordpress/content/media/nobiruneko/play-sumo*`・`play-chairs*`）。
- 未定の事項（発売日・機種・オンライン対戦）は「未定／開発・テスト中」とだけ書く。

### 必殺技発動！ プレイ映像（G:\Hissatsuwaza\tools\promo）
- 手元の `wrangler dev`＋手元の D1 だけで CPU対戦（3人）を録画（1920×1080・60fps・ゲームの BGM/SE）。ゲームのコード・ルールは変更なし、本番のデータには触れていない。撮り方は `tools/promo/README.md`。
- **いま使っている原本（2026-12-16）**: `tools/promo/out/raw/match-promo-9293/game-seekable.mp4`（1試合・599秒。属性狩りで相手のアイテム5枚が一斉に裏返る → 必殺技で勝利）と `raw/scene-echo/game-seekable.mp4`（反響する詠唱の場面）。前回の原本 `raw/match-promo-846/` も保管。
- 編集済み高画質版（音あり 1080p60）は `tools/promo/out/edited/*-v2-1080p60.mp4`（Git 管理外）。サイト用 720p は `wordpress/content/media/hissatsuwaza/*-v2.mp4`（`-v2` の付かない前の動画も残してある。どのページからも使っていない）。編集の指定は `tools/montage-specs/hs-*.json`（`node tools/make-montage.mjs <json>` で作り直せる）。
- 編集の決まり: カードを使ったら、効果で盤面が変わり終わって 1〜2秒見せるまで切らない。必殺技はカットインの終わりと結果の画面まで。属性狩りは 使用 → 指定の画面 → カットイン → 雷 → 裏返る → 処理後の盤面 を省かない。
- WordPress のメディアは同じ名前のファイルがあると差し替わらない（`tools/wp.mjs`）。動画を差し替えるときは `-v3` のように名前を変える。

## 作業記録
### 2026-12-13〜14 WordPress へのリニューアル（準備）
- テーマ `nunchaku`: 白黒のギャラリー型（Annapurna Interactive を主な参考に、余白・大きなビジュアル・非対称・控えめな動き）。作品ページは作品の色（`nc_color` / `nc_bg`）で世界観を出す。
- 投稿タイプ: 作品（`game`、/games/）・メンバー（`member`）。投稿のカテゴリー: お知らせ・アップデート情報・ゲーム攻略・初心者向けガイド・開発日誌・カード紹介・ボードゲーム制作・イベント情報（＋非公開の「過去の記事」）。
- 多言語: Polylang（無料）。日本語は URL に言語を付けず、他は /en/ /ko/ /zh-hans/ /zh-hant/。無料版は言語ごとに別のスラッグが必要なので、訳したページは `about-en` のようなスラッグ。テンプレートは日本語版のスラッグのものを使う（`page_template_hierarchy`）。記事に訳が無い言語では日本語の記事を出す。
- 移行した記事: ブログ開設・必殺技発動！商品紹介（当時の内容である旨を先頭に追記）・お知らせ3件。マネコモ・Web制作事例は「過去の記事」として非公開＋noindex（削除していない）。サンプル記事は移していない。
- 開発日誌は 2026-12-15 に原作者の視点で全面改稿（`docs/EDITORIAL.md`）。
- 新しい記事: デジタル版の公開・サイトのリニューアル・v0.13・v0.14・遊び方・呪文カード紹介・呪文チェックの考え方・開発日誌（いずれも Hissatsuwaza の CHANGELOG・GAME_RULES・cards.json・ゲーム内の表記に基づく）。
- 画像: キービジュアル（カードの絵と背景から合成。横長・縦長）、ゲーム画面（手元のゲームを CPU 対戦で撮影）、カード画像（ゲームの配信用素材）。

## 既知の問題・確認事項
- PV（プロモーション動画）は未制作（素材は上記の原本・高画質版）。作品の `nc_pv_url` が空のため動画欄は出ない。
- 運営者情報に運営責任者の氏名は載せていない（ゲームの特商法の表記には掲載済み）。載せるかは原作者が判断。
- 訳文は機械的な確認のみ。ネイティブの確認は未実施。
- 移行した旧記事の本文は以前の HTML のまま（絵文字の見出しなど）。
