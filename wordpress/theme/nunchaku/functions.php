<?php
/**
 * Nunchaku Commando theme
 *
 * 構成:
 *   inc/setup.php          テーマの基本設定・メニュー・画像サイズ・CSS/JS
 *   inc/content-types.php  投稿タイプ（game・member）・カスタムフィールド・管理画面の入力欄
 *   inc/i18n.php           多言語（Polylang があれば連携。画面の文言は inc/strings.php の辞書）
 *   inc/seo.php            タイトル・説明文・OGP・構造化データ・GA4・Search Console・AdSense
 *   inc/rest.php           Claude Code などから REST API で記事・作品を更新するための項目
 *   inc/template-tags.php  テンプレート用の関数
 *   inc/patterns.php       作品ページ用のブロックパターン（新作の紹介ページを管理画面で組み立てる）
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'NC_VERSION', '1.1.0' );
define( 'NC_DIR', get_template_directory() );
define( 'NC_URI', get_template_directory_uri() );

foreach ( array( 'setup', 'content-types', 'strings', 'i18n', 'seo', 'rest', 'template-tags', 'patterns' ) as $nc_file ) {
	require_once NC_DIR . '/inc/' . $nc_file . '.php';
}
