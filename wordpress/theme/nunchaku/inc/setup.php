<?php
/**
 * テーマの基本設定
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

add_action( 'after_setup_theme', function () {
	add_theme_support( 'title-tag' );
	add_theme_support( 'post-thumbnails' );
	add_theme_support( 'responsive-embeds' );
	add_theme_support( 'align-wide' );
	add_theme_support( 'editor-styles' );
	add_theme_support( 'html5', array( 'search-form', 'gallery', 'caption', 'style', 'script', 'navigation-widgets' ) );
	add_theme_support( 'custom-logo', array( 'height' => 256, 'width' => 256, 'flex-height' => true, 'flex-width' => true ) );
	remove_theme_support( 'core-block-patterns' );

	add_editor_style( 'assets/css/editor.css' );

	register_nav_menus(
		array(
			'primary' => 'メインメニュー（ヘッダー）',
			'footer'  => 'フッターメニュー',
		)
	);

	// 画像サイズ（作品のキービジュアルは横長・縦長の両方を使う）
	add_image_size( 'nc-wide', 2400, 1350, true );
	add_image_size( 'nc-tall', 1200, 1600, true );
	add_image_size( 'nc-card', 1200, 800, true );
} );

add_filter( 'document_title_separator', fn() => '｜' );

/** 抜粋の長さ（日本語は文字数） */
add_filter( 'excerpt_length', fn() => 80 );
add_filter( 'excerpt_more', fn() => '…' );

/** CSS・JS */
add_action( 'wp_enqueue_scripts', function () {
	$ver = NC_VERSION . '.' . filemtime( NC_DIR . '/assets/css/main.css' );
	wp_enqueue_style( 'nc-main', NC_URI . '/assets/css/main.css', array(), $ver );
	wp_enqueue_script( 'nc-main', NC_URI . '/assets/js/main.js', array(), NC_VERSION . '.' . filemtime( NC_DIR . '/assets/js/main.js' ), array( 'strategy' => 'defer', 'in_footer' => true ) );

	// 使っていないブロックライブラリの CSS は読み込まない（記事の本文では使う）
	if ( is_front_page() ) {
		wp_dequeue_style( 'wp-block-library' );
		wp_dequeue_style( 'global-styles' );
		wp_dequeue_style( 'classic-theme-styles' );
	}
} );

/** JavaScript が動く環境の印（表示の演出を CSS で準備するため） */
add_action( 'wp_head', function () {
	echo "<script>document.documentElement.classList.add('js')</script>\n";
}, 0 );

/** フォントの先読み（見出しの欧文だけ。和文は端末のフォント） */
add_action( 'wp_head', function () {
	printf( '<link rel="preload" href="%s" as="font" type="font/woff2" crossorigin>' . "\n", esc_url( NC_URI . '/assets/fonts/archivo-wdth.woff2' ) );
}, 1 );

/** 絵文字のスクリプトなど、使わないものを外す（表示を速くする） */
remove_action( 'wp_head', 'print_emoji_detection_script', 7 );
remove_action( 'wp_print_styles', 'print_emoji_styles' );
remove_action( 'wp_head', 'wp_generator' );
remove_action( 'wp_head', 'wlwmanifest_link' );
remove_action( 'wp_head', 'rsd_link' );

/** 本文の幅 */
$GLOBALS['content_width'] = 760;

/** ブロックエディターの配色（白黒＋作品の色は各作品で指定） */
add_action( 'after_setup_theme', function () {
	add_theme_support(
		'editor-color-palette',
		array(
			array( 'name' => '黒', 'slug' => 'ink', 'color' => '#0a0a0a' ),
			array( 'name' => '白', 'slug' => 'paper', 'color' => '#ffffff' ),
			array( 'name' => '灰', 'slug' => 'stone', 'color' => '#8a8a86' ),
			array( 'name' => '淡い灰', 'slug' => 'mist', 'color' => '#efeeeb' ),
		)
	);
	add_theme_support( 'disable-custom-gradients' );
	add_theme_support( 'editor-gradient-presets', array() );
} );

/** body のクラス（作品ページの配色・ヘッダーの重ね表示） */
add_filter( 'body_class', function ( $classes ) {
	if ( is_front_page() || is_singular( 'game' ) ) {
		$classes[] = 'has-hero';
	}
	if ( is_singular( 'game' ) && nc_game_is_light( get_queried_object_id() ) ) {
		$classes[] = 'is-light-game';
	}
	return $classes;
} );

/** グループブロックの内側の箱（.wp-block-group__inner-container）を付けない。レイアウトは外側の要素の CSS で組む */
add_action( 'init', function () {
	remove_filter( 'render_block_core/group', 'wp_restore_group_inner_container', 10 );
	remove_filter( 'render_block', 'wp_restore_group_inner_container', 10 );
} );

/**
 * 翻訳した固定ページ（例: team-en）にも、日本語版のスラッグのテンプレート（page-team.php）を使う。
 * Polylang（無料版）は言語ごとに別のスラッグが必要なため。
 */
add_filter( 'page_template_hierarchy', function ( array $templates ): array {
	if ( ! function_exists( 'pll_get_post' ) || ! is_page() ) {
		return $templates;
	}
	$ja = pll_get_post( get_queried_object_id(), 'ja' );
	if ( $ja && $ja !== get_queried_object_id() ) {
		$slug = get_post_field( 'post_name', $ja );
		if ( $slug ) {
			array_unshift( $templates, 'page-' . $slug . '.php' );
		}
	}
	return $templates;
} );


/** 作品一覧（/games/）はトップと同じ表示順（menu_order の小さい順） */
add_action( 'pre_get_posts', function ( $q ) {
	if ( ! is_admin() && $q->is_main_query() && $q->is_post_type_archive( 'game' ) ) {
		$q->set( 'orderby', array( 'menu_order' => 'ASC', 'date' => 'DESC' ) );
	}
} );
