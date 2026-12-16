# アクセス解析（Google アナリティクス 4）と Search Console

## GA4

- Google アカウント creative.kazoku00 の GA アカウント「CreativeKazoku」（417856428）に、専用のプロパティ
  **「ヌンチャクコマンドー」（570006811）** を作成（日本時間・日本円）。同じアカウントの他のプロパティ
  （くらしの選択肢・クリエイティブかぞく・マネオタニート）には触れていない。
- ウェブストリーム「ヌンチャクコマンドー（公式サイト＋必殺技発動！）」1本（ストリーム ID 16554266009）、
  **測定 ID G-GPKVD4K0NR**。公式サイトとゲーム（hissatsuwaza.nunchaku-commando.com）の両方がこの ID で送る。
  ゲーム側の説明は Hissatsuwaza リポジトリの Docs/ANALYTICS.md。
- 管理画面の設定（2026-12-15）:
  - 拡張計測: 既定のまま。ただし「ブラウザの履歴イベントに基づくページの変更」はオフ（ゲームの replaceState で余計なページビューが出ないように）。
  - データ保持: イベント・ユーザーとも 14 か月。
  - カスタムディメンション（イベント範囲・18個）: game_name 作品名 / game_id 作品ID / link_position リンクの位置 /
    page_type ページの種類 / video_title 動画名（ファイル名。差し替えの版番号 -v2 などは外す） / video_position 動画の位置 / video_percent 動画の視聴率 /
    language_to 切り替え先の言語 / match_mode 対戦モード / players 対戦人数 / human_players 人間の人数 /
    cpu_level CPUの強さ / timer 制限時間 / rematch 再戦かどうか / result 勝敗 / reason 途中終了の理由 /
    mypage_tab マイページのタブ / launch_source ゲームの起動元。
  - Search Console とのリンク: nunchaku-commando.com（ドメイン）↔ 上記ストリーム。
  - **キーイベント（play_click・booth_click・match_start・match_complete）は未設定**: GA4 では受信したイベントが
    管理画面の「イベント」一覧に出てから（最長 24 時間）星を付けて指定する。2026-12-15 に本番で各イベントの受信を
    リアルタイムで確認済み。翌日以降に 管理 → データの表示 → イベント → 最近のイベント で星を付けること。

## 公式サイト側の実装（テーマ 1.4.0）

- `inc/seo.php` の `nc_ga_id()`: カスタマイザーの `nc_ga4_id`（空なら既定の G-GPKVD4K0NR）。
  **ログイン中のユーザー（管理者）は計測しない**。`window.NC_GA`（ID・ページの種類・作品・作品一覧）と
  `assets/js/analytics.js`（defer）を出す。gtag.js はこの JS が同意の確認後に読み込む（インラインのタグは無い・二重計測なし）。
- 本番のドメイン以外では送らない。手元で確かめるときは `localStorage.setItem('nc.gaDebug','1')`。
- イベント:

| イベント | いつ | 主なパラメータ |
|---|---|---|
| page_view | ページの表示（自動） | content_group（ページの種類） |
| view_game | 作品ページの表示 | game_name, game_id |
| play_click | 「無料プレイ」などゲームの URL へのリンク | game_name, game_id, link_position, page_type, link_url |
| booth_click | BOOTH へのリンク | 同上 |
| language_switch | 言語の切り替え | language_from, language_to, link_position |
| video_start / video_progress / video_complete | サイト内の動画（1本ごとに1回ずつ。25/50/75%） | video_title, video_position, game_name, video_autoplay, video_duration, video_percent |
| video_sound_on | 動画の音を出すボタン | 同上 |

- link_position: 要素の `data-ga-pos`、なければ header / footer / top_hero / game_list / game_hero / related_posts /
  article_game / body / main / other。作品は `data-ga-game`（作品タイル・トップのヒーロー・作品ページ・記事の作品欄）。
- 同じタブで移動するリンクは、送信が終わるまで最長 0.4 秒だけ移動を待つ。

## 同意（Cookie）

- `nc_consent=granted|denied`（`.nunchaku-commando.com`・1年）。サイトとゲームで共通。
- EEA・IS・LI・NO・英国・スイス、または地域を判定できないとき（`/cdn-cgi/trace` の loc）: 同意するまで gtag.js を
  読み込まない（画面下に5言語のバナー）。それ以外の地域: 最初から計測し、フッターの「Cookie の設定」で止められる。
- 同意モードの既定: ad_storage・ad_user_data・ad_personalization は常に denied。Google シグナル・広告のパーソナライズはオフ。
- `_ga` Cookie は親ドメインに置かれるので、サイト → ゲームでセッションが続く（2026-12-15 に同じ cid・sid を確認）。
- プライバシーポリシー（固定ページ privacy-policy）の「2. アクセス解析」に記載。

## Search Console

- ドメインプロパティ **nunchaku-commando.com**（creative.kazoku00 のアカウント）。サブドメインのゲームも含む。
- 所有権の確認: Cloudflare の DNS に TXT（@、`google-site-verification=…`）を**追加**（既存のレコードは変更なし。
  この TXT は消さないこと）。Cloudflare への OAuth 連携は使っていない。
- サイトマップ: https://nunchaku-commando.com/wp-sitemap.xml（2026-12-15 送信・成功。Polylang の言語別サイトマップを含む）。
- URL 検査（2026-12-15）: トップと https://hissatsuwaza.nunchaku-commando.com/ は登録済み。
  /games/hissatsuwaza/ はライブテストで登録可能を確認し、インデックス登録をリクエスト。/en/ は未登録（サイトマップから発見される見込み）。
- 多言語: hreflang（ja・en-US・ko・zh-Hans・zh-Hant＋x-default＝日本語）と canonical をテーマで出力。
- インデックスさせないもの: ゲームの招待リンク（?pw=）・確認用のシード（?seed=）の URL は noindex（ゲームは
  1ページのアプリで、対戦画面やマイページに固有の URL は無い）。WordPress の管理画面・非公開の「過去の記事」は noindex。
