<?php
/**
 * 多言語
 *
 * - 記事・固定ページ・作品の翻訳は、無料プラグイン Polylang で言語ごとに別のページとして作り、互いに紐付ける。
 *   （Polylang が無いときは日本語だけで動く）
 * - テーマ内の決まった文言（ボタン・見出しなど）は inc/strings.php の辞書で訳す。nc_t( '日本語' ) で呼ぶ。
 * - 言語のスラッグ: ja / en / ko / zh-hans / zh-hant（Polylang の「言語」で同じスラッグにする）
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
			$id = $t ? $t : $id;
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
	echo '<ul class="' . esc_attr( $class ) . '">';
	foreach ( $items as $it ) {
		$slug  = $it['slug'];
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

/** hreflang に x-default（日本語版）を加える（Polylang の無料版は出さないため） */
add_filter( 'pll_rel_hreflang_attributes', function ( $hreflangs ) {
	if ( is_array( $hreflangs ) && ! isset( $hreflangs['x-default'] ) && isset( $hreflangs['ja'] ) ) {
		$hreflangs['x-default'] = $hreflangs['ja'];
	}
	return $hreflangs;
} );
