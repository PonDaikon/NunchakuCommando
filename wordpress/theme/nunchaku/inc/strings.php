<?php
/**
 * テーマの決まった文言の訳（日本語 → English / 한국어 / 简体中文 / 繁體中文）
 * 文言を足したら、ここにも訳を足す（無ければ日本語のまま表示される）。
 * 記事・固定ページ・作品の本文の訳は、Polylang で言語ごとのページとして作る（inc/i18n.php）。
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function nc_strings(): array {
	static $s = null;
	if ( null !== $s ) {
		return $s;
	}
	$rows = array(
		// 日本語 => [ en, ko, zh-hans, zh-hant ]
		'届け、まだ見ぬ『おもしろい』へ。' => array( 'To the fun no one has seen yet.', '아직 만나지 못한 "재미"에 닿기를.', '传达给尚未见过的“有趣”。', '傳達給尚未見過的「有趣」。' ),
		'ボードゲームとデジタルゲームをつくる、小さな制作サークルです。' => array( 'We are a small studio making board games and digital games.', '보드게임과 디지털 게임을 만드는 작은 제작 서클입니다.', '我们是一个制作桌游与电子游戏的小型创作社团。', '我們是一個製作桌遊與電子遊戲的小型創作社團。' ),
		'カードを配る手ざわりも、ブラウザで世界中とつながる手軽さも。遊ぶ人の顔を思い浮かべながら、まだ誰も知らない「おもしろい」を探しています。' => array( 'The feel of dealing cards at a table, and the ease of meeting players worldwide in a browser. We picture the people who will play, and keep looking for kinds of fun nobody has found yet.', '카드를 나눠 주는 손맛도, 브라우저로 전 세계와 이어지는 간편함도. 플레이할 사람들의 얼굴을 떠올리며, 아직 아무도 모르는 "재미"를 찾고 있습니다.', '无论是发牌的手感，还是在浏览器中与世界相连的便利。我们想象着玩家的面孔，寻找尚无人知晓的“有趣”。', '無論是發牌的手感，還是在瀏覽器中與世界相連的便利。我們想像著玩家的面孔，尋找尚無人知曉的「有趣」。' ),

		"アナログからデジタルまで\nおもしろいを、カタチに" => array( "From analog to digital\nShaping fun into form", "아날로그부터 디지털까지\n재미를, 형태로", "从桌游到电子游戏\n把有趣，变成作品", "從桌遊到電子遊戲\n把有趣，變成作品" ),
		"ボードゲームもデジタルゲームも、遊びの可能性は無限大。\nまだ誰も知らない『おもしろい』を探し続けるゲーム制作サークルです。" => array( "Board games or digital games, the possibilities for play are endless.\nWe are a game studio that keeps searching for kinds of fun nobody has found yet.", "보드게임도 디지털 게임도, 놀이의 가능성은 무한대.\n아직 아무도 모르는 \"재미\"를 계속 찾아가는 게임 제작 서클입니다.", "无论桌游还是电子游戏，游戏的可能性都是无限的。\n我们是一个不断寻找尚无人知晓的“有趣”的游戏创作社团。", "無論桌遊還是電子遊戲，遊戲的可能性都是無限的。\n我們是一個不斷尋找尚無人知曉的「有趣」的遊戲創作社團。" ),

		'ジャンル'     => array( 'Genre', '장르', '游戏类型', '遊戲類型' ),
		'発売・公開時期' => array( 'Release', '발매 시기', '发售时间', '發售時間' ),

		'本文へ移動'   => array( 'Skip to content', '본문으로 이동', '跳到正文', '跳到正文' ),
		'メインメニュー' => array( 'Main menu', '메인 메뉴', '主菜单', '主選單' ),
		'メニュー'    => array( 'Menu', '메뉴', '菜单', '選單' ),
		'下へスクロール' => array( 'Scroll down', '아래로 스크롤', '向下滚动', '向下捲動' ),

		'作品'       => array( 'Games', '작품', '作品', '作品' ),
		'作品一覧'     => array( 'All games', '작품 목록', '全部作品', '全部作品' ),
		'作品を見る'    => array( 'View game', '작품 보기', '查看作品', '查看作品' ),
		'ニュース'     => array( 'News', '뉴스', '新闻', '新聞' ),
		'ブログ'      => array( 'Blog', '블로그', '博客', '部落格' ),
		'ブログを読む'   => array( 'Read the blog', '블로그 읽기', '阅读博客', '閱讀部落格' ),
		'開発ブログ'    => array( 'Dev journal', '개발 블로그', '开发日志', '開發日誌' ),
		'遊び方・攻略'   => array( 'How to play & strategy', '플레이 방법・공략', '玩法与攻略', '玩法與攻略' ),
		'チーム'      => array( 'Team', '팀', '团队', '團隊' ),
		'お問い合わせ'   => array( 'Contact', '문의', '联系我们', '聯絡我們' ),
		'プライバシーポリシー' => array( 'Privacy policy', '개인정보 처리방침', '隐私政策', '隱私權政策' ),
		'運営者情報'    => array( 'Operator information', '운영자 정보', '运营者信息', '營運者資訊' ),
		'ヌンチャクコマンドーについて' => array( 'About Nunchaku Commando', '눈차쿠 코만도 소개', '关于双节棍突击队', '關於雙節棍突擊隊' ),
		'すべて見る'    => array( 'View all', '모두 보기', '查看全部', '查看全部' ),
		'すべて'      => array( 'All', '전체', '全部', '全部' ),
		'カテゴリー'    => array( 'Categories', '카테고리', '分类', '分類' ),
		'関連記事'     => array( 'Related articles', '관련 글', '相关文章', '相關文章' ),
		'記事一覧へ'    => array( 'All articles', '글 목록으로', '文章列表', '文章列表' ),
		'更新'       => array( 'Updated', '업데이트', '更新', '更新' ),
		'Cookie の設定' => array( 'Cookie settings', '쿠키 설정', 'Cookie 设置', 'Cookie 設定' ),
		'文'         => array( 'By', '글', '文', '文' ),
		'X でシェア'   => array( 'Share on X', 'X에 공유', '分享到 X', '分享到 X' ),
		'X で最新情報を見る' => array( 'Follow updates on X', 'X에서 최신 소식 보기', '在 X 上查看最新消息', '在 X 上查看最新消息' ),
		'まだ記事がありません。' => array( 'No articles yet.', '아직 글이 없습니다.', '暂无文章。', '暫無文章。' ),
		'「%s」の検索結果' => array( 'Search results for “%s”', '"%s" 검색 결과', '“%s”的搜索结果', '「%s」的搜尋結果' ),
		'ページが見つかりません。' => array( 'Page not found.', '페이지를 찾을 수 없습니다.', '找不到页面。', '找不到頁面。' ),
		'URL が変わったか、削除された可能性があります。' => array( 'The URL may have changed, or the page may have been removed.', 'URL이 바뀌었거나 삭제되었을 수 있습니다.', '网址可能已更改，或页面已被删除。', '網址可能已變更，或頁面已被刪除。' ),
		'トップへ'     => array( 'Home', '홈으로', '返回首页', '返回首頁' ),
		'お知らせ、アップデート情報、イベント情報。' => array( 'Announcements, updates and events.', '공지, 업데이트 정보, 이벤트 정보.', '公告、更新信息与活动信息。', '公告、更新資訊與活動資訊。' ),
		'アップデート情報、遊び方と攻略、カード紹介、開発日誌。' => array( 'Updates, guides and strategy, card spotlights, and the dev journal.', '업데이트 정보, 플레이 방법과 공략, 카드 소개, 개발 일지.', '更新信息、玩法与攻略、卡牌介绍、开发日志。', '更新資訊、玩法與攻略、卡牌介紹、開發日誌。' ),
		'はじめての方向けのガイドから、カードの使い方、勝つための考え方まで。' => array( 'From a first-time guide to how the cards work and how to think about winning.', '처음 하는 분을 위한 가이드부터 카드 사용법, 이기기 위한 사고방식까지.', '从新手指南到卡牌用法，再到取胜思路。', '從新手指南到卡牌用法，再到取勝思路。' ),
		'読んだら、すぐに遊ぶ' => array( 'Read it, then play', '읽었다면 바로 플레이', '读完马上玩', '讀完馬上玩' ),
		'ヌンチャクコマンドーが制作したボードゲーム・デジタルゲーム。' => array( 'Board games and digital games made by Nunchaku Commando.', '눈차쿠 코만도가 제작한 보드게임・디지털 게임.', '双节棍突击队制作的桌游与电子游戏。', '雙節棍突擊隊製作的桌遊與電子遊戲。' ),
		'ヌンチャクコマンドーが制作したボードゲーム・デジタルゲームの一覧。' => array( 'All board games and digital games made by Nunchaku Commando.', '눈차쿠 코만도가 제작한 보드게임・디지털 게임 목록.', '双节棍突击队制作的桌游与电子游戏一览。', '雙節棍突擊隊製作的桌遊與電子遊戲一覽。' ),
		'ボードゲーム・デジタルゲームの制作サークル「ヌンチャクコマンドー」の公式サイト。代表作は、ブラウザで基本プレイ無料のカードゲーム『必殺技発動！』。' => array( 'Official site of Nunchaku Commando, a studio making board games and digital games. Our flagship title is the free-to-play browser card game “Hissatsuwaza Hatsudou!”.', '보드게임・디지털 게임 제작 서클 "눈차쿠 코만도"의 공식 사이트. 대표작은 브라우저에서 기본 플레이 무료인 카드 게임 『필살기 발동!』.', '桌游与电子游戏创作社团“双节棍突击队”的官方网站。代表作是可在浏览器中免费游玩的卡牌游戏《必杀技发动！》。', '桌遊與電子遊戲創作社團「雙節棍突擊隊」的官方網站。代表作是可在瀏覽器中免費遊玩的卡牌遊戲《必殺技發動！》。' ),

		'ブラウザで無料プレイ' => array( 'Play free in your browser', '브라우저에서 무료 플레이', '在浏览器中免费游玩', '在瀏覽器中免費遊玩' ),
		'無料でプレイ'    => array( 'Play free', '무료 플레이', '免费游玩', '免費遊玩' ),
		'ゲームの詳細を見る' => array( 'Game details', '게임 자세히 보기', '查看游戏详情', '查看遊戲詳情' ),
		'購入する'      => array( 'Buy', '구매하기', '购买', '購買' ),
		'ダウンロード不要'  => array( 'No download', '다운로드 불필요', '无需下载', '無需下載' ),
		'アカウント登録なしで遊べます' => array( 'No account needed', '계정 등록 없이 플레이 가능', '无需注册账号', '無需註冊帳號' ),
		'再生する'      => array( 'Play video', '재생', '播放', '播放' ),
		'この作品の記事'   => array( 'Articles about this game', '이 작품의 글', '本作相关文章', '本作相關文章' ),
		'この記事のゲーム'  => array( 'The game in this article', '이 글의 게임', '本文介绍的游戏', '本文介紹的遊戲' ),

		'種類'    => array( 'Type', '종류', '类型', '類型' ),
		'状態'    => array( 'Status', '상태', '状态', '狀態' ),
		'価格'    => array( 'Price', '가격', '价格', '價格' ),
		'プレイ人数' => array( 'Players', '플레이 인원', '游戏人数', '遊戲人數' ),
		'プレイ時間' => array( 'Play time', '플레이 시간', '游戏时长', '遊戲時長' ),
		'対象年齢'  => array( 'Age', '대상 연령', '适用年龄', '適用年齡' ),
		'遊べる環境' => array( 'Platform', '플레이 환경', '运行环境', '執行環境' ),
		'対応言語'  => array( 'Languages', '지원 언어', '支持语言', '支援語言' ),
		'クレジット' => array( 'Credits', '크레딧', '制作人员', '製作人員' ),

		'デジタルゲーム'   => array( 'Digital game', '디지털 게임', '电子游戏', '電子遊戲' ),
		'アナログゲーム'   => array( 'Tabletop game', '아날로그 게임', '实体桌游', '實體桌遊' ),
		'デジタル＋アナログ' => array( 'Digital + tabletop', '디지털+아날로그', '电子+实体', '電子+實體' ),
		'デジタル版'     => array( 'Digital', '디지털판', '电子版', '電子版' ),
		'アナログ版'     => array( 'Tabletop', '아날로그판', '实体版', '實體版' ),
		'開発中'       => array( 'in development', '개발 중', '开发中', '開發中' ),
		'ベータ公開中'    => array( 'open beta', '베타 공개 중', '公测中', '公測中' ),
		'公開中'       => array( 'available', '공개 중', '已上线', '已上線' ),
		'公開終了'      => array( 'ended', '공개 종료', '已结束', '已結束' ),
		'予約受付中'     => array( 'pre-order', '예약 접수 중', '预约中', '預約中' ),
		'発売中'       => array( 'on sale', '판매 중', '发售中', '發售中' ),
		'在庫切れ'      => array( 'sold out', '품절', '缺货', '缺貨' ),
		'販売終了'      => array( 'discontinued', '판매 종료', '停售', '停售' ),

		// カテゴリー
		'お知らせ'      => array( 'Announcements', '공지', '公告', '公告' ),
		'アップデート情報'  => array( 'Updates', '업데이트 정보', '更新信息', '更新資訊' ),
		'ゲーム攻略'     => array( 'Strategy', '게임 공략', '游戏攻略', '遊戲攻略' ),
		'初心者向けガイド'  => array( 'Beginner’s guide', '초보자 가이드', '新手指南', '新手指南' ),
		'開発日誌'      => array( 'Dev journal', '개발 일지', '开发日志', '開發日誌' ),
		'カード紹介'     => array( 'Card spotlight', '카드 소개', '卡牌介绍', '卡牌介紹' ),
		'ボードゲーム制作'  => array( 'Making board games', '보드게임 제작', '桌游制作', '桌遊製作' ),
		'イベント情報'    => array( 'Events', '이벤트 정보', '活动信息', '活動資訊' ),
	);
	$s = array();
	foreach ( $rows as $ja => $t ) {
		$s[ $ja ] = array( 'en' => $t[0], 'ko' => $t[1], 'zh-hans' => $t[2], 'zh-hant' => $t[3] );
	}
	return $s;
}
