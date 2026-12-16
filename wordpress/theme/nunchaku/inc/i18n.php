<?php
/**
 * 多言語
 *
 * - 記事・固定ページ・作品の翻訳は、無料プラグイン Polylang で言語ごとに別のページとして作り、互いに紐付ける。
 *   （Polylang が無いときは日本語だけで動く）
 * - テーマ内の決まった文言（ボタン・見出しなど）は inc/strings.php の辞書で訳す。nc_t( '日本語' ) で呼ぶ。
 * - 言語のスラッグ: ja / en / ko / zh-hans / zh-hant / th（Polylang の「言語」で同じスラッグにする）
 * - 公開しているのは、トップページの訳（固定ページ home）が「公開」の言語だけ（nc_live_langs）。
 *   下書きの間は、切り替えの一覧・hreflang・サイトマップに出さない。
 * - ゲームへのリンクには、見ているページの言語を ?lang= で付ける（nc_game_play_url）。
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/** 対応言語（表示名は各言語の書き方） */
function nc_languages(): array {
	return array(
		'ja'      => array( 'label' => '日本語', 'short' => 'JA', 'locale' => 'ja', 'og' => 'ja_JP' ),
		'en'      => array( 'label' => 'English', 'short' => 'EN', 'locale' => 'en-US', 'og' => 'en_US' ),
		'ko'      => array( 'label' => '한국어', 'short' => 'KO', 'locale' => 'ko', 'og' => 'ko_KR' ),
		'zh-hans' => array( 'label' => '简体中文', 'short' => '简', 'locale' => 'zh-Hans', 'og' => 'zh_CN' ),
		'zh-hant' => array( 'label' => '繁體中文', 'short' => '繁', 'locale' => 'zh-Hant', 'og' => 'zh_TW' ),
		'th'      => array( 'label' => 'ภาษาไทย', 'short' => 'TH', 'locale' => 'th', 'og' => 'th_TH' ),
	);
}

/** 現在の言語のスラッグ */
function nc_lang(): string {
	if ( function_exists( 'pll_current_language' ) ) {
		$l = pll_current_language( 'slug' );
		if ( $l && isset( nc_languages()[ $l ] ) ) {
			return $l;
		}
	}
	return 'ja';
}

/** 公開している言語（トップページの訳が「公開」になっている言語。日本語はいつも公開） */
function nc_live_langs(): array {
	static $live = null;
	if ( null !== $live ) {
		return $live;
	}
	$live  = array( 'ja' );
	$front = (int) get_option( 'page_on_front' );
	if ( ! $front || ! function_exists( 'pll_get_post_translations' ) ) {
		return $live;
	}
	foreach ( pll_get_post_translations( $front ) as $slug => $id ) {
		if ( 'ja' !== $slug && 'publish' === get_post_status( $id ) ) {
			$live[] = $slug;
		}
	}
	return $live;
}

/**
 * ゲーム（hissatsuwaza.nunchaku-commando.com）の URL に、今のページの言語を付ける。
 * すでに lang があるとき・法務ページなど下の階層のページは変えない。utm_* や ref などの値はそのまま残る。
 */
function nc_game_play_url( string $url ): string {
	$p = wp_parse_url( $url );
	if ( ! $p || 'hissatsuwaza.nunchaku-commando.com' !== ( $p['host'] ?? '' ) || ! in_array( $p['path'] ?? '/', array( '', '/' ), true ) ) {
		return $url;
	}
	parse_str( $p['query'] ?? '', $q );
	if ( ! empty( $q['lang'] ) ) {
		return $url;
	}
	$codes = array( 'ja' => 'ja', 'en' => 'en', 'ko' => 'ko', 'zh-hans' => 'zh-Hans', 'zh-hant' => 'zh-Hant', 'th' => 'th' );
	return add_query_arg( 'lang', $codes[ nc_lang() ] ?? 'ja', $url );
}

/** 本文の中のゲームへのリンクにも言語を付ける */
add_filter( 'the_content', function ( $html ) {
	return preg_replace_callback(
		'~href="(https://hissatsuwaza\.nunchaku-commando\.com[^"]*)"~',
		fn( $m ) => 'href="' . esc_url( nc_game_play_url( html_entity_decode( $m[1], ENT_QUOTES, 'UTF-8' ) ) ) . '"',
		$html
	);
}, 20 );

/** アナログ版の購入リンクは日本語のページだけに出す */
function nc_buy_url( int $id ): string {
	return 'ja' === nc_lang() ? (string) get_post_meta( $id, 'nc_buy_url', true ) : '';
}

/** 作品（ID）の、今の言語版の ID（訳が無ければそのまま） */
function nc_local_id( int $id ): int {
	$t = function_exists( 'pll_get_post' ) ? (int) pll_get_post( $id ) : 0;
	return $t && 'publish' === get_post_status( $t ) ? $t : $id;
}

/** テーマの文言を現在の言語で返す（辞書に無ければ日本語のまま） */
function nc_t( string $ja ): string {
	$lang = nc_lang();
	if ( 'ja' === $lang ) {
		return $ja;
	}
	$dict = nc_strings();
	return $dict[ $ja ][ $lang ] ?? $ja;
}

/** エスケープして出力 */
function nc_e( string $ja ): void {
	echo esc_html( nc_t( $ja ) );
}

/** 現在の言語のトップページなどの URL */
function nc_home_url( string $path = '/' ): string {
	if ( function_exists( 'pll_home_url' ) ) {
		return trailingslashit( pll_home_url() ) . ltrim( $path, '/' );
	}
	return home_url( $path );
}

/** 固定ページ（スラッグで指定）の、現在の言語版の URL */
function nc_page_url( string $slug ): string {
	$page = get_page_by_path( $slug );
	if ( $page ) {
		$id = $page->ID;
		if ( function_exists( 'pll_get_post' ) ) {
			$t  = pll_get_post( $id );
			$id = $t && 'publish' === get_post_status( $t ) ? $t : $id;
		}
		return get_permalink( $id );
	}
	return nc_home_url( $slug . '/' );
}

/** カテゴリー（スラッグで指定）の、現在の言語版の URL */
function nc_category_url( string $slug ): string {
	$term = nc_category( $slug );
	if ( ! $term ) {
		return nc_home_url( 'blog/' );
	}
	$id = $term->term_id;
	if ( function_exists( 'pll_get_term' ) ) {
		$t  = pll_get_term( $id );
		$id = $t ? $t : $id;
	}
	return get_category_link( $id );
}

/** Polylang に作品・メンバーを翻訳対象として登録 */
add_filter( 'pll_get_post_types', function ( $types, $is_settings ) {
	$types['game']   = 'game';
	$types['member'] = 'member';
	return $types;
}, 10, 2 );

/** html の lang 属性を言語に合わせる */
add_filter( 'language_attributes', function ( $output ) {
	$l = nc_languages()[ nc_lang() ]['locale'];
	return preg_replace( '/lang="[^"]*"/', 'lang="' . esc_attr( $l ) . '"', $output );
} );

/** 言語の切り替え（ヘッダー・フッター用） */
function nc_language_switcher( string $class = 'lang-switch', bool $short = false ): void {
	if ( ! function_exists( 'pll_the_languages' ) ) {
		return;
	}
	$items = pll_the_languages( array( 'raw' => 1, 'hide_if_empty' => 0, 'hide_if_no_translation' => 0 ) );
	if ( ! is_array( $items ) || count( $items ) < 2 ) {
		return;
	}
	$langs = nc_languages();
	$live  = nc_live_langs();
	echo '<ul class="' . esc_attr( $class ) . '">';
	foreach ( $items as $it ) {
		$slug  = $it['slug'];
		if ( ! in_array( $slug, $live, true ) && ! $it['current_lang'] ) {
			continue; // まだ公開していない言語
		}
		$label = $short ? ( $langs[ $slug ]['short'] ?? $slug ) : ( $langs[ $slug ]['label'] ?? $it['name'] );
		$title = $langs[ $slug ]['label'] ?? $it['name'];
		$attrs = $it['current_lang'] ? ' aria-current="true"' : '';
		$cls   = $it['no_translation'] ? ' class="is-untranslated"' : '';
		echo '<li' . $cls . '><a href="' . esc_url( $it['url'] ) . '" hreflang="' . esc_attr( $langs[ $slug ]['locale'] ?? $slug ) . '" lang="' . esc_attr( $langs[ $slug ]['locale'] ?? $slug ) . '"' . ( $short ? ' title="' . esc_attr( $title ) . '"' : '' ) . $attrs . '>' . esc_html( $label ) . '</a></li>';
	}
	echo '</ul>';
}

/** 日本語の文を、意味の切れ目でだけ改行させる（、の後と『の前に改行の候補を入れる）。CSS の word-break: keep-all と組み合わせる */
function nc_phrase( string $s ): string {
	$h = esc_html( $s );
	return str_replace( array( '、', '『', '「' ), array( '、<wbr>', '<wbr>『', '<wbr>「' ), $h );
}

/**
 * 改行で行を分けて出す（1 行ずつ塊にし、行の中は文節で折る）。
 * $classes[n] は n 行目に足すクラス。
 */
function nc_lines( string $s, array $classes = array() ): string {
	$out = '';
	foreach ( preg_split( '/\R/u', trim( $s ) ) as $n => $line ) {
		$out .= '<span class="studio__line' . ( isset( $classes[ $n ] ) ? ' ' . esc_attr( $classes[ $n ] ) : '' ) . '">' . nc_phrase( $line ) . '</span>';
	}
	return $out;
}

/**
 * カテゴリーをスラッグで探す（言語で絞り込まない）。
 * Polylang は通常のカテゴリー検索を今の言語に絞るため、カテゴリーが日本語にしかないと他の言語で見つからない。
 */
function nc_category( string $slug ): ?WP_Term {
	$args = array( 'taxonomy' => 'category', 'slug' => $slug, 'hide_empty' => false, 'number' => 1 );
	if ( function_exists( 'pll_current_language' ) ) {
		$args['lang'] = '';
	}
	$terms = get_terms( $args );
	return ( is_array( $terms ) && $terms ) ? $terms[0] : null;
}

/** 日本語以外のページでは、サイト名を英字表記に、キャッチコピーを訳にする */
add_action( 'wp', function () {
	if ( is_admin() || 'ja' === nc_lang() ) {
		return;
	}
	add_filter( 'option_blogname', fn() => 'Nunchaku Commando', 99 );
	add_filter( 'option_blogdescription', fn( $v ) => nc_t( (string) $v ), 99 );
} );

/**
 * hreflang: 中国語は地域（zh-CN / zh-TW）でなく文字（zh-Hans / zh-Hant）で示す・公開していない言語は出さない・
 * x-default（日本語版）を加える（Polylang の無料版は出さないため）
 */
add_filter( 'pll_rel_hreflang_attributes', function ( $hreflangs ) {
	if ( is_array( $hreflangs ) ) {
		$live = nc_live_langs();
		$out  = array();
		foreach ( $hreflangs as $code => $url ) {
			$slug = array( 'zh-CN' => 'zh-hans', 'zh' => 'zh-hans', 'zh-TW' => 'zh-hant' )[ $code ] ?? strtolower( 'x-default' === $code ? 'ja' : $code );
			$slug = isset( nc_languages()[ $slug ] ) ? $slug : strtolower( substr( $code, 0, 2 ) );
			if ( in_array( $slug, $live, true ) ) {
				$out[ in_array( $slug, array( 'zh-hans', 'zh-hant' ), true ) ? nc_languages()[ $slug ]['locale'] : $code ] = $url;
			}
		}
		$hreflangs = $out;
	}
	if ( is_array( $hreflangs ) && ! isset( $hreflangs['x-default'] ) && isset( $hreflangs['ja'] ) ) {
		$hreflangs['x-default'] = $hreflangs['ja'];
	}
	return $hreflangs;
} );
