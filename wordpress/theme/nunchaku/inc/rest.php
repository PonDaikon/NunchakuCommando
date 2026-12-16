<?php
/**
 * REST API（Claude Code などから記事・作品・ニュースを更新する）
 *
 * 認証: WordPress の「アプリケーションパスワード」（ユーザー → プロフィール）。値はリポジトリに入れない
 *       （手元の .env.local に置く。tools/wp.mjs が読む）。
 * 追加する項目:
 *   - nc_lang          … この投稿の言語（Polylang があるとき。ja / en / ko / zh-hans / zh-hant / th）
 *   - nc_translations  … 翻訳の紐付け（{"ja": 12, "en": 34}）。読み書きできる
 * カスタムフィールドは register_post_meta（inc/content-types.php）で meta として読み書きできる。
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

add_action( 'rest_api_init', function () {
	foreach ( array( 'post', 'page', 'game', 'member' ) as $type ) {
		register_rest_field(
			$type,
			'nc_lang',
			array(
				'get_callback'    => function ( $obj ) {
					return function_exists( 'pll_get_post_language' ) ? ( pll_get_post_language( $obj['id'], 'slug' ) ?: '' ) : 'ja';
				},
				'update_callback' => function ( $value, $post ) {
					if ( ! function_exists( 'pll_set_post_language' ) ) {
						return true;
					}
					$value = sanitize_key( (string) $value );
					if ( ! isset( nc_languages()[ $value ] ) ) {
						return new WP_Error( 'nc_lang', '未対応の言語です', array( 'status' => 400 ) );
					}
					pll_set_post_language( $post->ID, $value );
					return true;
				},
				'schema'          => array( 'type' => 'string', 'description' => '投稿の言語（Polylang）' ),
			)
		);
		register_rest_field(
			$type,
			'nc_translations',
			array(
				'get_callback'    => function ( $obj ) {
					return function_exists( 'pll_get_post_translations' ) ? (object) pll_get_post_translations( $obj['id'] ) : (object) array();
				},
				'update_callback' => function ( $value, $post ) {
					if ( ! function_exists( 'pll_save_post_translations' ) || ! is_array( $value ) ) {
						return true;
					}
					$map = array();
					foreach ( $value as $lang => $id ) {
						$lang = sanitize_key( (string) $lang );
						$id   = absint( $id );
						if ( isset( nc_languages()[ $lang ] ) && $id && current_user_can( 'edit_post', $id ) ) {
							$map[ $lang ] = $id;
						}
					}
					if ( $map ) {
						pll_save_post_translations( $map );
					}
					return true;
				},
				'schema'          => array( 'type' => 'object', 'description' => '翻訳の紐付け（言語 → 投稿ID）' ),
			)
		);
	}
} );

/** カテゴリーにも言語（Polylang） */
add_action( 'rest_api_init', function () {
	register_rest_field(
		'category',
		'nc_lang',
		array(
			'get_callback'    => fn( $obj ) => function_exists( 'pll_get_term_language' ) ? ( pll_get_term_language( $obj['id'], 'slug' ) ?: '' ) : 'ja',
			'update_callback' => function ( $value, $term ) {
				if ( function_exists( 'pll_set_term_language' ) && isset( nc_languages()[ (string) $value ] ) ) {
					pll_set_term_language( $term->term_id, (string) $value );
				}
				return true;
			},
			'schema'          => array( 'type' => 'string' ),
		)
	);
	register_rest_field(
		'category',
		'nc_translations',
		array(
			'get_callback'    => fn( $obj ) => function_exists( 'pll_get_term_translations' ) ? (object) pll_get_term_translations( $obj['id'] ) : (object) array(),
			'update_callback' => function ( $value ) {
				if ( function_exists( 'pll_save_term_translations' ) && is_array( $value ) ) {
					$map = array_filter( array_map( 'absint', array_intersect_key( $value, nc_languages() ) ) );
					if ( $map ) {
						pll_save_term_translations( $map );
					}
				}
				return true;
			},
			'schema'          => array( 'type' => 'object' ),
		)
	);
} );

/** REST で作品の一覧を取るとき、表示順（menu_order）で並べられるようにする */
add_filter( 'rest_game_collection_params', function ( $params ) {
	$params['orderby']['enum'][] = 'menu_order';
	return $params;
} );

/**
 * 初期設定（管理者だけ）: Polylang の言語を作り、URL の方式を決める。何度呼んでも同じ結果になる。
 *   POST /wp-json/nc/v1/setup-languages
 * 既定の言語（日本語）は URL に付けない。他の言語は /en/ /ko/ /zh-hans/ /zh-hant/ /th/。
 * ブラウザの言語による自動の振り分けはしない（検索エンジンが全言語を読めるように）。
 */
/** サイトにある言語と公開している言語（tools/wp.mjs が、まだ無い言語を飛ばすために読む） */
add_action( 'rest_api_init', function () {
	register_rest_route(
		'nc/v1',
		'/languages',
		array(
			'methods'             => 'GET',
			'permission_callback' => fn() => current_user_can( 'edit_posts' ),
			'callback'            => fn() => array( 'languages' => function_exists( 'pll_languages_list' ) ? pll_languages_list() : array( 'ja' ), 'live' => nc_live_langs() ),
		)
	);
} );

add_action( 'rest_api_init', function () {
	register_rest_route(
		'nc/v1',
		'/setup-languages',
		array(
			'methods'             => 'POST',
			'permission_callback' => fn() => current_user_can( 'manage_options' ),
			'callback'            => function () {
				if ( ! function_exists( 'PLL' ) || ! PLL() || ! isset( PLL()->model ) ) {
					return new WP_Error( 'nc_no_polylang', 'Polylang が有効ではありません', array( 'status' => 400 ) );
				}
				$model   = PLL()->model;
				$locales = array( 'ja' => 'ja', 'en' => 'en_US', 'ko' => 'ko_KR', 'zh-hans' => 'zh_CN', 'zh-hant' => 'zh_TW', 'th' => 'th' );
				$flags   = array( 'ja' => 'jp', 'en' => 'us', 'ko' => 'kr', 'zh-hans' => 'cn', 'zh-hant' => 'tw', 'th' => 'th' );
				$done    = array();
				$order   = 0;
				foreach ( nc_languages() as $slug => $l ) {
					$order++;
					if ( $model->get_language( $slug ) ) {
						$done[ $slug ] = 'exists';
						continue;
					}
					$args = array(
						'name'       => $l['label'],
						'slug'       => $slug,
						'locale'     => $locales[ $slug ],
						'rtl'        => 0,
						'term_group' => $order,
						'flag'       => $flags[ $slug ],
					);
					$r = isset( $model->languages ) && method_exists( $model->languages, 'add' ) ? $model->languages->add( $args ) : $model->add_language( $args );
					$done[ $slug ] = is_wp_error( $r ) ? $r->get_error_message() : 'added';
				}
				$want = array( 'default_lang' => 'ja', 'force_lang' => 1, 'hide_default' => true, 'rewrite' => true, 'browser' => false, 'redirect_lang' => true );
				$pll  = PLL();
				if ( isset( $pll->options ) && is_object( $pll->options ) && method_exists( $pll->options, 'set' ) ) {
					// Polylang 3.7 以降: 設定はオブジェクト経由で保存する（update_option だと終了時に上書きされる）
					foreach ( $want as $k => $v ) {
						$pll->options->set( $k, $v );
					}
					if ( method_exists( $pll->options, 'save' ) ) {
						$pll->options->save();
					}
				} else {
					update_option( 'polylang', array_merge( (array) get_option( 'polylang', array() ), $want ) );
				}
				if ( method_exists( $model, 'set_language_in_mass' ) ) {
					$model->set_language_in_mass( 'ja' );
				}
				if ( method_exists( $model, 'clean_languages_cache' ) ) {
					$model->clean_languages_cache();
				}
				flush_rewrite_rules();
				return array( 'languages' => $done, 'options' => array_intersect_key( (array) get_option( 'polylang', array() ), $want ) );
			},
		)
	);
} );
