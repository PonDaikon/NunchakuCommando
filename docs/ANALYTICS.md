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
  - キーイベント: play_click・match_start（2026-12-16 指定）。booth_click・match_complete は、イベントが届いて
    管理 → データの表示 → イベント → 最近のイベント に出てから星を付ける。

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

## 自分たちのアクセスの除外（2026-12-16・テーマ 1.4.2）

| 対象 | 方法 |
|---|---|
| 自宅の回線 | GA4 のストリームの「内部トラフィックの定義」（ルール名: 自宅回線、`traffic_type=internal`）＋データフィルタ「Internal Traffic」（除外・**有効**）。**IP アドレスは GA4 の管理画面だけに置き、リポジトリには書かない** |
| 管理者 | ログイン中はタグを出さない。さらに編集者以上がサイトか管理画面を開くと Cookie `ga_optout=1`（400日）が付き、ログアウト後も外れたまま |
| 自動テスト | `navigator.webdriver` が true なら送らない。計測そのものを試すときだけ、読み込み前に `window.__gaAllowTest = true` |
| 手元・テスト環境 | 本番のドメイン以外では送らない |
| スマホなど別の端末 | その端末で一度 `https://nunchaku-commando.com/?ga_optout=1` を開く（戻すときは `?ga_optout=0`） |

- opt-out すると `nc_consent=denied` も入るので、ゲーム側の計測も止まる（ゲームのコードは変更していない）。
- 自宅の IP が変わったら除外から外れる。管理 → データ ストリーム → タグ設定 → 内部トラフィックの定義 で直し、タグの「公開」まで行う。
  範囲を広げると一般の人まで消えるので、IPv4 は1つ、IPv6 は自宅の /64 だけにする。
- フィルタは過去のデータには効かない。有効にした後に除外したデータは戻せない。
- 確認（2026-12-16）: 自宅からは internal の印つきで送信され、有効化後の GA4 のリアルタイムには出ない。外部のサーバーからの判定は internal にならない。
  GA4 画面の「テスト」の印は、出る前に原作者の判断で有効にした。

## 定期レポート（2026-12-16）

- `tools/analytics/report.ps1`: 直近28日の GA4（表示・流入元・ページ・作品別の操作・キーイベント）と Search Console（キーワード・順位・改善候補）を
  `%USERPROFILE%\.nunchaku-commando\reports\<日付>.md` に書く。`-Install` で毎週月曜 9:30 のタスクを登録（登録済み）、`-Uninstall` で解除。
- 認証: Google Cloud の読み取り専用サービスアカウント（CreativeKazoku と共用）。GA4 は「閲覧者」。鍵は Windows の DPAPI で暗号化してユーザーフォルダーに置く。
- データが少ない間（28日で100セッション未満）は傾向を判断しない。
- **Search Console の権限は未付与**（AI_HANDOFF の「本番の問題・確認事項」）。

## 同意（Cookie）

- `nc_consent=granted|denied`（`.nunchaku-commando.com`・1年）。サイトとゲームで共通。
- EEA・IS・LI・NO・英国・スイス、または地域を判定できないとき（`/cdn-cgi/trace` の loc）: 同意するまで gtag.js を
  読み込まない（画面下に5言語のバナー）。それ以外の地域: 最初から計測し、フッターの「Cookie の設定」で止められる。
- 同意モードの既定: ad_storage・ad_user_data・ad_personalization は常に denied。Google シグナル・広告のパーソナライズはオフ。
- `_ga` Cookie は親ドメインに置かれるので、サイト → ゲームでセッションが続く（2026-12-15 に同じ cid・sid を確認）。
- プライバシーポリシー（固定ページ privacy-policy）の「2. アクセス解析」に記載。

## Search Console

- URL プレフィックスのプロパティ https://nunchaku-commando.com/ も 2026-12-16 に追加（所有権は下のドメインの確認で自動。DNS の変更なし）。
- ドメインプロパティ **nunchaku-commando.com**（creative.kazoku00 のアカウント）。サブドメインのゲームも含む。
- 所有権の確認: Cloudflare の DNS に TXT（@、`google-site-verification=…`）を**追加**（既存のレコードは変更なし。
  この TXT は消さないこと）。Cloudflare への OAuth 連携は使っていない。
- サイトマップ: https://nunchaku-commando.com/wp-sitemap.xml（2026-12-15 送信・成功。Polylang の言語別サイトマップを含む）。
- URL 検査（2026-12-15）: トップと https://hissatsuwaza.nunchaku-commando.com/ は登録済み。
  /games/hissatsuwaza/ はライブテストで登録可能を確認し、インデックス登録をリクエスト。/en/ は未登録（サイトマップから発見される見込み）。
- 多言語: hreflang（ja・en-US・ko・zh-Hans・zh-Hant＋x-default＝日本語）と canonical をテーマで出力。
- インデックスさせないもの: ゲームの招待リンク（?pw=）・確認用のシード（?seed=）の URL は noindex（ゲームは
  1ページのアプリで、対戦画面やマイページに固有の URL は無い）。WordPress の管理画面・非公開の「過去の記事」は noindex。
