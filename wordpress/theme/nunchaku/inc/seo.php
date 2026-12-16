<?php
/**
 * SEO・計測・広告の設定
 *
 * 外観 → カスタマイズ → 「サイトの設定（SEO・計測・SNS）」で入力する:
 *   - Google アナリティクス 4 の測定 ID（G-XXXX）
 *   - Search Console の所有権確認コード（google-site-verification の content）
 *   - AdSense のサイト運営者 ID（ca-pub-…）→ google-adsense-account の meta を出す（広告コードは出さない）
 *   - X のアカウント、既定の OGP 画像
 * サイトマップは WordPress 標準の /wp-sitemap.xml。robots.txt は WordPress が自動で作る（サイトマップの場所を含む）。
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function nc_opt( string $key, string $default = '' ): string {
	$v = get_theme_mod( $key, $default );
	return is_string( $v ) ? trim( $v ) : $default;
}

add_action( 'customize_register', function ( WP_Customize_Manager $wp ) {
	$wp->add_section( 'nc_site', array( 'title' => 'サイトの設定（SEO・計測・SNS）', 'priority' => 30 ) );
	$fields = array(
		'nc_ga4_id'            => array( 'Google アナリティクス 4 の測定 ID（G-…）', '' ),
		'nc_gsc_verification'  => array( 'Search Console の確認コード（meta の content の値）', '' ),
		'nc_adsense_client'    => array( 'AdSense のサイト運営者 ID（ca-pub-…）', '' ),
		'nc_x_account'         => array( 'X のアカウント（@ なし）', 'Nun_C_' ),
		'nc_contact_email'     => array( 'お問い合わせのメールアドレス', 'NunchakuCommando@gmail.com' ),
		'nc_contact_form'      => array( 'お問い合わせフォームの URL', '' ),
		'nc_booth_shop'        => array( 'BOOTH のショップ・商品の URL', '' ),
	);
	foreach ( $fields as $key => [ $label, $default ] ) {
		$wp->add_setting( $key, array( 'default' => $default, 'sanitize_callback' => 'sanitize_text_field' ) );
		$wp->add_control( $key, array( 'label' => $label, 'section' => 'nc_site', 'type' => 'text' ) );
	}
	$wp->add_setting( 'nc_og_image', array( 'default' => 0, 'sanitize_callback' => 'absint' ) );
	$wp->add_control( new WP_Customize_Media_Control( $wp, 'nc_og_image', array( 'label' => '既定の OGP 画像（1200×630）', 'section' => 'nc_site', 'mime_type' => 'image' ) ) );

	// トップページの文章（日本語。各言語の訳は inc/strings.php）
	$wp->add_section( 'nc_home', array( 'title' => 'トップページ', 'priority' => 31 ) );
	$home = array(
		'nc_home_statement' => array( 'スタジオの紹介（見出し）。改行した位置で行を分ける', "アナログからデジタルまで\nおもしろいを、カタチに" ),
		'nc_home_about'     => array( 'スタジオの紹介（本文）。改行した位置で行を分ける', "ボードゲームもデジタルゲームも、遊びの可能性は無限大。\nまだ誰も知らない『おもしろい』を探し続けるゲーム制作サークルです。" ),
	);
	foreach ( $home as $key => [ $label, $default ] ) {
		$wp->add_setting( $key, array( 'default' => $default, 'sanitize_callback' => 'sanitize_textarea_field' ) );
		$wp->add_control( $key, array( 'label' => $label, 'section' => 'nc_home', 'type' => 'textarea' ) );
	}
} );

/** ページの説明文 */
function nc_meta_description(): string {
	$d = '';
	if ( is_singular() ) {
		$id = get_queried_object_id();
		$d  = (string) get_post_meta( $id, 'nc_seo_description', true );
		if ( ! $d ) {
			$p = get_post( $id );
			$d = $p && $p->post_excerpt ? $p->post_excerpt : wp_strip_all_tags( strip_shortcodes( $p ? $p->post_content : '' ) );
		}
	} elseif ( is_category() || is_tag() || is_tax() ) {
		$d = term_description();
	} elseif ( is_post_type_archive( 'game' ) ) {
		$d = nc_t( 'ヌンチャクコマンドーが制作したボードゲーム・デジタルゲームの一覧。' );
	}
	if ( ! $d ) {
		$d = nc_t( 'ボードゲーム・デジタルゲームの制作サークル「ヌンチャクコマンドー」の公式サイト。代表作は、ブラウザで基本プレイ無料のカードゲーム『必殺技発動！』。' );
	}
	$d = trim( preg_replace( '/\s+/u', ' ', wp_strip_all_tags( $d ) ) );
	return mb_strimwidth( $d, 0, 240, '…', 'UTF-8' );
}

/** OGP 画像の URL */
function nc_og_image(): string {
	// 作品ごとに用意した共有用の画像（nc_og_image）を優先する
	$og = is_singular() ? absint( get_post_meta( get_queried_object_id(), 'nc_og_image', true ) ) : 0;
	if ( $og ) {
		$src = wp_get_attachment_image_src( $og, 'full' );
		if ( $src ) {
			return $src[0];
		}
	}
	if ( is_singular() && has_post_thumbnail() ) {
		$src = wp_get_attachment_image_src( get_post_thumbnail_id(), 'nc-card' );
		if ( $src ) {
			return $src[0];
		}
	}
	// 日本語以外の一覧ページなどは、その言語の代表作の画像（既定の画像は日本語のため）
	$lead = 'ja' === nc_lang() ? null : nc_featured_game();
	$og   = $lead ? absint( get_post_meta( $lead->ID, 'nc_og_image', true ) ) : 0;
	if ( $og ) {
		$src = wp_get_attachment_image_src( $og, 'full' );
		if ( $src ) {
			return $src[0];
		}
	}
	$id = absint( get_theme_mod( 'nc_og_image', 0 ) );
	if ( $id ) {
		$src = wp_get_attachment_image_src( $id, 'full' );
		if ( $src ) {
			return $src[0];
		}
	}
	return NC_URI . '/assets/img/og-default.jpg';
}

/** 検索エンジンに表示しないページか */
function nc_is_noindex(): bool {
	if ( is_search() || is_404() ) {
		return true;
	}
	if ( is_singular() ) {
		$id = get_queried_object_id();
		if ( get_post_meta( $id, 'nc_noindex', true ) ) {
			return true;
		}
		if ( 'private' === get_post_status( $id ) ) {
			return true;
		}
	}
	return false;
}

add_filter( 'wp_robots', function ( $robots ) {
	if ( nc_is_noindex() ) {
		$robots['noindex'] = true;
		$robots['follow']  = true;
		unset( $robots['max-image-preview'] );
	} else {
		$robots['max-image-preview'] = 'large';
	}
	return $robots;
} );

/** noindex の記事はサイトマップから外す */
add_filter( 'wp_sitemaps_posts_query_args', function ( $args ) {
	$args['meta_query'] = array(
		'relation' => 'OR',
		array( 'key' => 'nc_noindex', 'compare' => 'NOT EXISTS' ),
		array( 'key' => 'nc_noindex', 'value' => '1', 'compare' => '!=' ),
	);
	return $args;
} );
/** 投稿者・タグのサイトマップは使わない */
add_filter( 'wp_sitemaps_add_provider', fn( $provider, $name ) => 'users' === $name ? false : $provider, 10, 2 );
add_filter( 'wp_sitemaps_taxonomies', function ( $tax ) {
	unset( $tax['post_tag'], $tax['post_format'] );
	return $tax;
} );

add_action( 'wp_head', function () {
	$title = wp_get_document_title();
	$desc  = nc_meta_description();
	$url   = is_singular() ? get_permalink() : ( is_front_page() ? nc_home_url() : trailingslashit( home_url( $GLOBALS['wp']->request ?? '' ) ) );
	$img   = nc_og_image();
	$type  = is_singular( array( 'post' ) ) ? 'article' : 'website';
	$x     = nc_opt( 'nc_x_account', 'Nun_C_' );
	$og    = nc_languages()[ nc_lang() ]['og'];

	// 一覧のページ（ブログ・作品一覧・カテゴリー）の canonical（WordPress は個別のページにしか出さない）
	if ( ! is_singular() && ! is_search() && ! is_404() ) {
		echo '<link rel="canonical" href="' . esc_url( $url ) . '">' . "\n";
	}
	echo '<meta name="description" content="' . esc_attr( $desc ) . '">' . "\n";
	echo '<meta property="og:site_name" content="' . esc_attr( get_bloginfo( 'name' ) ) . '">' . "\n";
	echo '<meta property="og:title" content="' . esc_attr( $title ) . '">' . "\n";
	echo '<meta property="og:description" content="' . esc_attr( $desc ) . '">' . "\n";
	echo '<meta property="og:type" content="' . esc_attr( $type ) . '">' . "\n";
	echo '<meta property="og:url" content="' . esc_url( $url ) . '">' . "\n";
	echo '<meta property="og:image" content="' . esc_url( $img ) . '">' . "\n";
	echo '<meta property="og:locale" content="' . esc_attr( $og ) . '">' . "\n";
	echo '<meta name="twitter:card" content="summary_large_image">' . "\n";
	if ( $x ) {
		echo '<meta name="twitter:site" content="@' . esc_attr( $x ) . '">' . "\n";
	}
	if ( 'article' === $type ) {
		echo '<meta property="article:published_time" content="' . esc_attr( get_the_date( 'c' ) ) . '">' . "\n";
		echo '<meta property="article:modified_time" content="' . esc_attr( get_the_modified_date( 'c' ) ) . '">' . "\n";
	}
	echo '<meta name="theme-color" content="#0a0a0a">' . "\n";

	$gsc = nc_opt( 'nc_gsc_verification' );
	if ( $gsc ) {
		echo '<meta name="google-site-verification" content="' . esc_attr( $gsc ) . '">' . "\n";
	}
	$ads = nc_opt( 'nc_adsense_client' );
	if ( $ads ) {
		echo '<meta name="google-adsense-account" content="' . esc_attr( $ads ) . '">' . "\n";
	}

	// サイトアイコンが未設定なら、テーマのファビコン
	if ( ! has_site_icon() ) {
		echo '<link rel="icon" href="' . esc_url( NC_URI . '/assets/img/favicon.png' ) . '" sizes="512x512">' . "\n";
		echo '<link rel="apple-touch-icon" href="' . esc_url( NC_URI . '/assets/img/apple-touch-icon.png' ) . '">' . "\n";
	}

	nc_json_ld();
}, 2 );

/** Google アナリティクス 4 の測定 ID（未設定・形式が違う・ログイン中なら空） */
function nc_ga_id(): string {
	// 既定はヌンチャクコマンドーのプロパティ（公式サイトと必殺技発動！で共通。docs/ANALYTICS.md）。カスタマイザーで上書きできる
	$id = (string) nc_opt( 'nc_ga4_id', 'G-GPKVD4K0NR' );
	return ( preg_match( '/^G-[A-Z0-9]+$/', $id ) && ! is_user_logged_in() ) ? $id : '';
}

/** 編集者のブラウザは、ログアウトした後も計測しない（Cookie は assets/js/analytics.js が見る。ゲームは nc_consent を見る） */
function nc_ga_staff_optout(): void {
	if ( is_user_logged_in() && current_user_can( 'edit_posts' ) && preg_match( '/(^|\.)nunchaku-commando\.com$/', (string) wp_parse_url( home_url(), PHP_URL_HOST ) ) ) {
		echo '<script>["ga_optout=1; max-age=34560000","nc_consent=denied; max-age=31536000"].forEach(function(c){document.cookie=c+"; path=/; domain=.nunchaku-commando.com; SameSite=Lax; Secure";});</script>' . "\n";
	}
}
add_action( 'wp_head', 'nc_ga_staff_optout', 3 );
add_action( 'admin_head', 'nc_ga_staff_optout' );

/** 解析で使う作品の名前（言語によらず日本語版のスラッグ） */
function nc_ga_game_key( int $id ): string {
	$ja = function_exists( 'pll_get_post' ) ? (int) pll_get_post( $id, 'ja' ) : 0;
	return (string) get_post_field( 'post_name', $ja ? $ja : $id );
}

/** 解析で使う作品の題名（日本語版） */
function nc_ga_game_title( int $id ): string {
	$ja = function_exists( 'pll_get_post' ) ? (int) pll_get_post( $id, 'ja' ) : 0;
	return html_entity_decode( get_the_title( $ja ? $ja : $id ), ENT_QUOTES, 'UTF-8' );
}

/**
 * Google アナリティクス 4（測定 ID があるときだけ）。同意・読み込み・イベントは assets/js/analytics.js（docs/ANALYTICS.md）
 */
add_action( 'wp_head', function () {
	$id = nc_ga_id();
	if ( ! $id ) {
		return;
	}
	$games = array();
	foreach ( get_posts( array( 'post_type' => 'game', 'numberposts' => 100, 'post_status' => 'publish', 'lang' => '' ) ) as $g ) {
		$games[] = array(
			'slug'  => nc_ga_game_key( $g->ID ),
			'title' => nc_ga_game_title( $g->ID ),
			'play'  => (string) get_post_meta( $g->ID, 'nc_play_url', true ),
			'buy'   => nc_buy_url( $g->ID ),
		);
	}
	$type = is_front_page() ? 'top' : ( is_singular( 'game' ) ? 'game' : ( is_singular( 'post' ) ? 'post' : ( is_page() ? 'page' : ( is_post_type_archive( 'game' ) ? 'game_list' : ( is_404() ? '404' : 'archive' ) ) ) ) );
	$cfg  = array(
		'id'       => $id,
		'privacy'  => nc_page_url( 'privacy-policy' ),
		'pageType' => $type,
		'game'     => is_singular( 'game' ) ? array( 'slug' => nc_ga_game_key( get_queried_object_id() ), 'title' => nc_ga_game_title( get_queried_object_id() ) ) : null,
		'games'    => $games,
		'config'   => array( 'content_group' => $type ),
	);
	echo '<script>window.NC_GA=' . wp_json_encode( $cfg, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG ) . ';</script>' . "\n";
	echo '<script src="' . esc_url( NC_URI . '/assets/js/analytics.js?ver=' . NC_VERSION . '.' . filemtime( NC_DIR . '/assets/js/analytics.js' ) ) . '" defer></script>' . "\n";
}, 3 );

/** 構造化データ（事実として確かなものだけ） */
function nc_json_ld(): void {
	$data = array();
	if ( is_front_page() ) {
		$same = array();
		$x    = nc_opt( 'nc_x_account', 'Nun_C_' );
		if ( $x ) {
			$same[] = 'https://x.com/' . $x;
		}
		$data[] = array(
			'@context' => 'https://schema.org',
			'@type'    => 'Organization',
			'name'     => get_bloginfo( 'name' ),
			'url'      => home_url( '/' ),
			'logo'     => NC_URI . '/assets/img/logo-emblem-black.png',
			'sameAs'   => $same,
		);
		$data[] = array(
			'@context' => 'https://schema.org',
			'@type'    => 'WebSite',
			'name'     => get_bloginfo( 'name' ),
			'url'      => nc_home_url(),
			'inLanguage' => nc_languages()[ nc_lang() ]['locale'],
		);
	} elseif ( is_singular( 'game' ) ) {
		$id   = get_queried_object_id();
		$game = array(
			'@context'    => 'https://schema.org',
			'@type'       => in_array( get_post_meta( $id, 'nc_kind', true ), array( 'digital', 'both' ), true ) ? 'VideoGame' : 'Game',
			'name'        => get_the_title( $id ),
			'description' => nc_meta_description(),
			'url'         => get_permalink( $id ),
			'inLanguage'  => nc_languages()[ nc_lang() ]['locale'],
			'image'       => nc_og_image(),
			'publisher'   => array( '@type' => 'Organization', 'name' => get_bloginfo( 'name' ) ),
		);
		$players = (string) get_post_meta( $id, 'nc_players', true );
		if ( $players && preg_match( '/(\d+)\D+(\d+)/u', $players, $m ) ) {
			$game['numberOfPlayers'] = array( '@type' => 'QuantitativeValue', 'minValue' => (int) $m[1], 'maxValue' => (int) $m[2] );
		}
		$play = (string) get_post_meta( $id, 'nc_play_url', true );
		if ( $play && 'VideoGame' === $game['@type'] ) {
			$game['gamePlatform']        = 'Web browser';
			$game['applicationCategory'] = 'Game';
			$game['operatingSystem']     = 'Any';
			$game['offers']              = array( '@type' => 'Offer', 'price' => '0', 'priceCurrency' => 'JPY', 'url' => nc_game_play_url( $play ) );
		}
		$data[] = $game;
	} elseif ( is_singular( 'post' ) ) {
		$id     = get_queried_object_id();
		$auth   = nc_post_author( $id );
		$data[] = array(
			'@context'      => 'https://schema.org',
			'@type'         => 'BlogPosting',
			'headline'      => get_the_title( $id ),
			'datePublished' => get_the_date( 'c', $id ),
			'dateModified'  => get_the_modified_date( 'c', $id ),
			'image'         => nc_og_image(),
			'author'        => $auth ? array( '@type' => 'Person', 'name' => get_the_title( $auth ) ) : array( '@type' => 'Organization', 'name' => get_bloginfo( 'name' ) ),
			'publisher'     => array( '@type' => 'Organization', 'name' => get_bloginfo( 'name' ), 'logo' => array( '@type' => 'ImageObject', 'url' => NC_URI . '/assets/img/logo-emblem-black.png' ) ),
			'mainEntityOfPage' => get_permalink( $id ),
			'inLanguage'    => nc_languages()[ nc_lang() ]['locale'],
		);
	}
	foreach ( $data as $d ) {
		echo '<script type="application/ld+json">' . wp_json_encode( $d, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES ) . '</script>' . "\n";
	}
}
