<?php
/**
 * テーマの決まった文言の訳（日本語 → English / 한국어 / 简体中文 / 繁體中文。ภาษาไทย は strings-th.php）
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
		'届け、まだ見ぬ『おもしろい』へ。' => array( 'Chasing the fun nobody has found yet.', '아직 아무도 모르는 재미를 찾아서.', '寻找还没人发现的乐趣。', '尋找還沒有人發現的樂趣。' ),
		'ボードゲームとデジタルゲームをつくる、小さな制作サークルです。' => array( 'We are a small studio making board games and digital games.', '보드게임과 디지털 게임을 만드는 작은 제작 서클입니다.', '我们是一个制作桌游与电子游戏的小型创作社团。', '我們是一個製作桌遊與電子遊戲的小型創作社團。' ),
		'カードを配る手ざわりも、ブラウザで世界中とつながる手軽さも。遊ぶ人の顔を思い浮かべながら、まだ誰も知らない「おもしろい」を探しています。' => array( 'The feel of dealing cards at a table, and the ease of meeting players worldwide in a browser. We picture the people who will play, and keep looking for kinds of fun nobody has found yet.', '카드를 나눠 주는 손맛도, 브라우저로 전 세계와 이어지는 간편함도. 플레이할 사람들의 얼굴을 떠올리며, 아직 아무도 모르는 "재미"를 찾고 있습니다.', '无论是发牌的手感，还是在浏览器中与世界相连的便利。我们想象着玩家的面孔，寻找尚无人知晓的“有趣”。', '無論是發牌的手感，還是在瀏覽器中與世界相連的便利。我們想像著玩家的面孔，尋找尚無人知曉的「有趣」。' ),

		"アナログからデジタルまで\nおもしろいを、カタチに" => array( "From tabletop to digital\nWe turn fun into games", "보드게임부터 디지털 게임까지\n재미를 게임으로 만듭니다", "从桌游到电子游戏\n把乐趣做成游戏", "從桌遊到電子遊戲\n把樂趣做成遊戲" ),
		"ボードゲームもデジタルゲームも、遊びの可能性は無限大。\nまだ誰も知らない『おもしろい』を探し続けるゲーム制作サークルです。" => array( "Whether on a table or on a screen, there is no limit to how we can play.\nWe are a small studio forever looking for the next kind of fun.", "보드게임도 디지털 게임도, 놀이의 가능성은 끝이 없습니다.\n우리는 아직 아무도 모르는 재미를 찾아다니는 게임 제작 서클입니다.", "无论桌游还是电子游戏，玩法的可能性没有尽头。\n我们是一个不断寻找未知乐趣的游戏创作社团。", "無論桌遊還是電子遊戲，玩法的可能性沒有盡頭。\n我們是一個不斷尋找未知樂趣的遊戲創作社團。" ),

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
		'お知らせ、アップデート情報、イベント情報。' => array( 'Announcements and updates.', '공지와 업데이트 소식.', '公告与更新信息。', '公告與更新資訊。' ),
		'アップデート情報、遊び方と攻略、カード紹介、開発日誌。' => array( 'Updates and guides.', '업데이트 소식과 플레이 가이드.', '更新信息与玩法指南。', '更新資訊與玩法指南。' ),
		'はじめての方向けのガイドから、カードの使い方、勝つための考え方まで。' => array( 'Start with the basics, then find your own way to win.', '기본 규칙부터 익히고, 나만의 승리 공식을 찾아보세요.', '先掌握基础，再找到属于你的取胜之道。', '先掌握基礎，再找到屬於你的致勝之道。' ),
		'読んだら、すぐに遊ぶ' => array( 'PLAY NOW', '지금 플레이', '马上开玩', '馬上開玩' ),
		'ヌンチャクコマンドーが制作したボードゲーム・デジタルゲーム。' => array( 'Games made by Nunchaku Commando.', '눈차쿠 코만도가 만든 게임.', '双节棍突击队制作的游戏。', '雙節棍突擊隊製作的遊戲。' ),
		'ヌンチャクコマンドーが制作したボードゲーム・デジタルゲームの一覧。' => array( 'All games by Nunchaku Commando, an indie studio from Japan, including the free-to-play online card game SIGNATURE STRIKE!', '무료 온라인 카드 게임 『필살기 발동!』을 비롯한 일본 인디 게임 제작 서클 눈차쿠 코만도의 작품 목록.', '日本独立游戏社团“双节棍突击队”的全部作品，包括免费在线卡牌游戏《必杀技发动！》。', '日本獨立遊戲社團「雙節棍突擊隊」的全部作品，包括免費線上卡牌遊戲《必殺技發動！》。' ),
		'ボードゲーム・デジタルゲームの制作サークル「ヌンチャクコマンドー」の公式サイト。代表作は、ブラウザで基本プレイ無料のカードゲーム『必殺技発動！』。' => array( 'Official site of Nunchaku Commando, an indie game studio from Japan and the maker of SIGNATURE STRIKE!, a free-to-play online card game for your browser.', '일본의 인디 게임 제작 서클 눈차쿠 코만도의 공식 사이트. 브라우저에서 무료로 즐기는 온라인 카드 게임 『필살기 발동!』을 만들고 있습니다.', '日本独立游戏社团“双节棍突击队”官方网站。代表作为可在浏览器中免费游玩的在线卡牌游戏《必杀技发动！》。', '日本獨立遊戲社團「雙節棍突擊隊」官方網站。代表作為可在瀏覽器中免費遊玩的線上卡牌遊戲《必殺技發動！》。' ),

		'ブラウザで無料プレイ' => array( 'PLAY FOR FREE', '브라우저에서 무료 플레이', '在浏览器中免费开玩', '在瀏覽器中免費開玩' ),
		'無料でプレイ' => array( 'Play for free', '무료로 플레이', '免费开玩', '免費開玩' ),
		'ゲームの詳細を見る' => array( 'Game details', '게임 자세히 보기', '查看游戏详情', '查看遊戲詳情' ),
		'購入する'      => array( 'Buy', '구매하기', '购买', '購買' ),
		'ダウンロード不要' => array( 'No download', '다운로드 불필요', '无需下载', '免下載' ),
		'アカウント登録なしで遊べます' => array( 'No sign-in needed except for Ranked Match', '랭크 매치 외에는 로그인 없이 플레이 가능', '除排位赛外无需登录', '除排位賽外不必登入' ),
		'再生する'      => array( 'Play video', '재생', '播放', '播放' ),
		'遊び方' => array( 'HOW TO PLAY', '플레이 방법', '玩法说明', '玩法說明' ),
		'日本語の記事をすべて見る' => array( 'All articles (in Japanese)', '모든 글 보기 (일본어)', '查看全部文章（日文）', '查看全部文章（日文）' ),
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
		'開発中'       => array( 'In development', '개발 중', '开发中', '開發中' ),
		'ベータ公開中'    => array( 'Open beta', '베타 공개 중', '公测中', '公測中' ),
		'公開中'       => array( 'Available', '공개 중', '已上线', '已上線' ),
		'公開終了'      => array( 'Ended', '공개 종료', '已结束', '已結束' ),
		'予約受付中'     => array( 'Pre-order', '예약 접수 중', '预约中', '預約中' ),
		'発売中'       => array( 'On sale', '판매 중', '发售中', '發售中' ),
		'在庫切れ'      => array( 'Sold out', '품절', '缺货', '缺貨' ),
		'販売終了'      => array( 'Discontinued', '판매 종료', '停售', '停售' ),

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
	// タイ語は別のファイル（訳が無い文言は英語で出す）
	$th = require __DIR__ . '/strings-th.php';
	foreach ( $s as $ja => $t ) {
		$s[ $ja ]['th'] = $th[ $ja ] ?? $t['en'];
	}
	return $s;
}
