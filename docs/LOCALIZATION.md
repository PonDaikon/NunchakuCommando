# 公式サイトの多言語

対応言語: 日本語（原本）・English・한국어・简体中文・繁體中文・ภาษาไทย。無料プラグイン Polylang とテーマの辞書だけで動かす（有料プラグインは使わない）。

## 『必殺技発動！』の正式タイトル（ゲームと共通）
| 言語 | タイトル |
|---|---|
| 日本語 | 必殺技発動！ |
| English | SIGNATURE STRIKE! |
| 한국어 | 필살기 발동! |
| 简体中文 | 必杀技发动！ |
| 繁體中文 | 必殺技發動！ |
| ภาษาไทย | ปลดปล่อยท่าไม้ตาย! |

- "Hissatsuwaza Hatsudou!" "Hissatsuwaza" "Ultimate Skill Activated!" はタイトルとして使わない。URL・スラッグ・ファイル名・GA4 の作品名（`hissatsuwaza`）はそのまま。
- ゲーム中の用語は Hissatsuwaza の `Docs/LOCALIZATION.md`（英語の「必殺技」は Signature Strike、属性は element / カテゴリは category）。カード名はゲーム内の表記に合わせる。

## 外国語ページの決まり
- **アナログ版の案内は日本語だけ**: BOOTH のリンク・価格・「デジタル＋アナログ」・「発売中」・国内イベントの告知を外国語のページに書かない。作品の設定は `nc_kind: digital`・`nc_analog_status: ''`・`nc_buy_url: ''`。テーマ側も日本語以外では購入ボタンを出さない（`nc_buy_url()`）。制作団体の沿革として、クラウドファンディングに触れるのは可。
- **紹介文は直訳しない**: ブラウザですぐ遊べる・基本無料・ダウンロード不要・2〜5人・属性とカテゴリーの組み合わせ・フレンド／CPU／ランクマッチ。**ランクマッチと記録の保存には Google ログインが要る**ことを必ず書く（全部が登録なしで遊べるようには書かない）。
- **ゲームへのリンク**: `https://hissatsuwaza.nunchaku-commando.com/?lang=<ja|en|ko|zh-Hans|zh-Hant|th>`。テーマの `nc_game_play_url()` が、ボタンと本文のリンクに今の言語を付ける（utm_* や ref は残す。`/legal/` などは変えない）。**ステージングの URL は載せない**。
- 外国語で出す記事は「遊び方」と「ベータ版の公開」の2本。ほかは日本語だけで、一覧の下に日本語の記事へのリンクを出す。
- プライバシーポリシーは参考訳（日本語版が優先）。日本語版を直したら `i18n/<言語>.json` の `privacy` も直す。

## ファイル
| 場所 | 内容 |
|---|---|
| `wordpress/content/i18n/<言語>.json` | 作品ページ・固定ページ・メンバー・記事・プライバシーポリシーの文章 |
| `wordpress/content/games-src/hissatsuwaza-features.json` / `nobiruneko.json` | 「特徴」・のび〜るねこの文章 |
| `wordpress/content/languages.json` | `draft`（まだ公開しない言語）・`gameLegalLocalized`（ゲーム本番に各言語の法務ページがあるか） |
| `wordpress/content/categories.json` | カテゴリー名の訳（`i18n`） |
| `wordpress/content/game-assets.json`・`media/game/<言語>/` | ゲームから取り込んだロゴ・カード画像・メインビジュアル・共有画像・ゲーム画面（**自動。手で直さない**） |
| `wordpress/content/game-media.json` | 画面・動画の台帳。『必殺技発動！』のロゴが写っているか、どのロゴで撮ったか（`logo` が null＝写っていない）。`retired` は使うのをやめた画像 |
| `wordpress/theme/nunchaku/inc/strings.php` / `strings-th.php` | テーマの文言 |
| `tools/build-translations.mjs` | 上の文章から `content/{games,pages,members,posts}/*.<言語>.html` を書き出す（**書き出されたファイルは直接直さない**） |

反映: `node tools/build-translations.mjs` → 手元で確認 → `node tools/wp.mjs sync --langs en,ko,zh-hans,zh-hant`（2回。日本語の記事の更新日を変えない）。

## ロゴ・カード画像・メインビジュアルの同期（正本はゲーム）
### ロゴ
- **正本はゲームのリポジトリ**（Hissatsuwaza の `origin/develop` の `design/logo/official.json` と、そこに書かれた PNG）。`tools/game-logos.mjs` が題名と sha256 を確かめて読む。Drive やメールの画像をこのサイトに直接入れない。
- 今の正式ロゴは 2026-12-16 版（日本語・韓国語・簡体字・タイ語は FINAL、繁体字は **FINAL_v2**、英語は SIGNATURE STRIKE!）。日本語の初版・v2、繁体字の旧 FINAL は不採用。
- 加工は余白の切り取りと縮小だけ。**影・発光・装飾を足さない**（テーマの CSS でも足さない。1.5.1 で外した）。
- アナログ版の商品写真（`work_hissatsu_waza.webp`）のロゴは、実物の箱なので変えない。

### ロゴが変わったとき
1. ゲームで `official.json` と画像を更新して公開する。
2. `--check` を実行すると、古いロゴの言語と、前のロゴが写っている画面・動画が全部出る。
3. 画面は Hissatsuwaza `node tools/site-shots.mjs <フォルダ>` で撮り直し `--shots <フォルダ>`。記事の画像・動画は**新しい名前**で作り、`--stamp <名前>` で台帳に記録し、前の名前を `retired` に足す。
4. `--publish` → `--check --live`（サイトマップの全ページを見て、前の画像が残っていないか調べる）。
- 毎週月曜の `tools/analytics/report.ps1` も `--check --live` を行い、`%USERPROFILE%\.nunchaku-commando\reports\site-assets.txt` に結果を書く。

### カード画像・メインビジュアル
カードの絵・訳を直すのは**ゲームだけ**（Hissatsuwaza の `npm run cards`）。このサイトでは作らず、公開中のゲームから取り込む。
```
node tools/sync-game-assets.mjs --check      # 変わったカードがあるか（ゲームの素材一覧のハッシュで比べる）
$env:WP_RESOLVE_IP='85.131.213.131'; node tools/sync-game-assets.mjs --publish   # 取り込み → 合成 → ページ作成 → WordPress へ
```
- 一括で変わるもの（日本語以外の5言語）: 作品ページの「カード」の8枚、メインビジュアル（PC 横長・スマホ縦長）、SNS の共有画像。日本語はカードの8枚だけ（メインビジュアルは原本のまま）。
- メインビジュアルは `tools/kv-cards.mjs` が、原本の背景・光・影・角度を残してカードの面だけを置き換える（位置は `kv-cards.json`）。AI は使わない。原本の絵を変えたら位置も測り直す。
- 名前に中身のハッシュが入るので、古い画像がキャッシュに残らない。各ページは自分の言語の画像だけを読む。
- **ゲームを本番に出すたびに `--check`** を行う（Hissatsuwaza の DEPLOY.md S-4）。実行後は内容を見てコミットする。前の画像はメディアに残る（消すときは管理画面で）。

## 公開していない言語（今は無し。タイ語は 2026-12-16 に公開）
`languages.json` の `draft` にある言語は下書きで書き込まれ、言語の切り替え・hreflang に出ない（テーマは、トップページの訳が「公開」の言語だけを出す）。

**タイ語を公開する手順**（ゲーム本番がタイ語に対応したら）:
1. `languages.json` の `draft` から `th` を外す。ゲーム本番に `/legal/th/` があれば `gameLegalLocalized` を `true` に。
2. `node tools/build-translations.mjs` → `node tools/wp.mjs sync --langs en,ko,zh-hans,zh-hant,th` を2回（対応言語の欄にもタイ語が入る）。日本語の作品ページ・記事の対応言語にも「ภาษาไทย」を足す。
3. `/th/` の表示・切り替え・`hreflang="th"`・`/wp-sitemap.xml` を確認し、Search Console でサイトマップを送り直す。

## ゲームに新しい言語を足したとき、このサイトで必要な作業
1. `inc/i18n.php`（`nc_languages()` と `nc_game_play_url()` の言語コード）、`inc/rest.php`（`$locales`・`$flags`）、`inc/strings.php`（または `strings-<言語>.php`）、`assets/js/analytics.js` の `TEXT`、`assets/css/main.css` の「言語ごとの調整」（書体・行の高さ）。テーマの版を上げて zip をアップロード。
2. `content/i18n/<言語>.json`・`games-src/*.json`・`categories.json`・`build-translations.mjs` の `GAME_LANG`・`LABELS`、`tools/game-logos.mjs` の `CODE`・`TITLE`、`tools/sync-game-assets.mjs` の `LANGS`。
3. ゲームの画面を撮る（Hissatsuwaza `node tools/site-shots.mjs <フォルダ> --langs <言語>`）→ `node tools/sync-game-assets.mjs --shots <フォルダ>`。**画面を生成AIで作らない。**
4. `languages.json` の `draft` に入れて反映 → `node tools/wp.mjs languages`（Polylang に言語を足す）→ sync → 確認 → 公開。

## 残っていること
- 「サポーター会員限定演出」の紹介文は `games-src/hissatsuwaza-spellfx.json`（`languages.json` の `gameSpellFx: true` で表示。2026-12-16 公開）。
- 勝利条件: ブラウザ版の標準は**7点先取**、アナログ版と「レガシールール」は10点先取。アナログ版の記事・説明書は書き換えない。
- 「特徴」の 03（反響する詠唱）・05（報酬）の映像は日本語版（注記つき）。
- 訳はネイティブの確認を受けていない。
