<?php
/**
 * テンプレート用の関数
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/** 作品の状態（「ブラウザ版 ベータ公開中」など。設定されている分だけ） */
function nc_game_states( int $id ): array {
	$labels = array(
		'digital' => array( 'development' => '開発中', 'beta' => 'ベータ公開中', 'live' => '公開中', 'ended' => '公開終了' ),
		'analog'  => array( 'development' => '開発中', 'preorder' => '予約受付中', 'sale' => '発売中', 'soldout' => '在庫切れ', 'ended' => '販売終了' ),
	);
	$out = array();
	$d   = (string) get_post_meta( $id, 'nc_digital_status', true );
	$a   = (string) get_post_meta( $id, 'nc_analog_status', true );
	if ( $d && isset( $labels['digital'][ $d ] ) ) {
		// 日本語以外はアナログ版を案内しないので、「デジタル版」とは書かない
		$out[] = ( 'ja' === nc_lang() ? nc_t( 'デジタル版' ) . ' ' : '' ) . nc_t( $labels['digital'][ $d ] );
	}
	if ( $a && 'ja' === nc_lang() && isset( $labels['analog'][ $a ] ) ) {
		$out[] = nc_t( 'アナログ版' ) . ' ' . nc_t( $labels['analog'][ $a ] );
	}
	return $out;
}

/** 作品の種類の表示 */
function nc_game_kind_label( int $id ): string {
	$k = (string) get_post_meta( $id, 'nc_kind', true );
	if ( 'both' === $k && 'ja' !== nc_lang() ) {
		$k = 'digital';
	}
	return array(
		'digital' => nc_t( 'デジタルゲーム' ),
		'analog'  => nc_t( 'アナログゲーム' ),
		'both'    => nc_t( 'デジタル＋アナログ' ),
	)[ $k ] ?? '';
}

/** 作品の色（CSS 変数） */
function nc_game_style( int $id ): string {
	$c  = (string) get_post_meta( $id, 'nc_color', true );
	$bg = (string) get_post_meta( $id, 'nc_bg', true );
	$s  = '';
	if ( $c ) {
		$s .= '--game:' . $c . ';--game-ink:' . nc_contrast_ink( $c ) . ';';
	}
	if ( $bg ) {
		$s .= '--game-bg:' . $bg . ';';
	}
	return $s;
}

/** 背景色に対して読みやすい文字色（黒か白） */
function nc_contrast_ink( string $hex ): string {
	$hex = ltrim( $hex, '#' );
	if ( strlen( $hex ) !== 6 ) {
		return '#0a0a0a';
	}
	$r = hexdec( substr( $hex, 0, 2 ) );
	$g = hexdec( substr( $hex, 2, 2 ) );
	$b = hexdec( substr( $hex, 4, 2 ) );
	return ( 0.299 * $r + 0.587 * $g + 0.114 * $b ) > 150 ? '#0a0a0a' : '#ffffff';
}

/** 作品ページの背景が明るい色か（明るいなら文字を黒にする） */
function nc_game_is_light( int $id ): bool {
	$bg = (string) get_post_meta( $id, 'nc_bg', true );
	return $bg && '#0a0a0a' === nc_contrast_ink( $bg );
}

/** 作品の小見出し（種類・ジャンル） */
function nc_game_meta_line( int $id ): string {
	return implode( ' ／ ', array_filter( array( nc_game_kind_label( $id ), (string) get_post_meta( $id, 'nc_genre', true ) ) ) );
}

/** トップのファーストビューに出す作品（現在の言語） */
function nc_featured_game(): ?WP_Post {
	$q = get_posts(
		array(
			'post_type'      => 'game',
			'posts_per_page' => 1,
			'meta_key'       => 'nc_featured',
			'meta_value'     => '1',
			'orderby'        => 'menu_order date',
			'order'          => 'ASC',
		)
	);
	if ( $q ) {
		return $q[0];
	}
	$q = get_posts( array( 'post_type' => 'game', 'posts_per_page' => 1, 'orderby' => 'menu_order date', 'order' => 'ASC' ) );
	return $q ? $q[0] : null;
}

/** 記事の最初のカテゴリー */
function nc_primary_category( ?int $post_id = null ): ?WP_Term {
	$cats = get_the_category( $post_id ?? get_the_ID() );
	if ( ! $cats ) {
		return null;
	}
	foreach ( $cats as $c ) {
		if ( 'uncategorized' !== $c->slug ) {
			return $c;
		}
	}
	return $cats[0];
}

/** 日付（言語ごとの書式） */
function nc_date( $post = null, bool $modified = false ): string {
	$fmt = 'ja' === nc_lang() || str_starts_with( nc_lang(), 'zh' ) ? 'Y.m.d' : ( 'ko' === nc_lang() ? 'Y.m.d' : 'M j, Y' );
	return $modified ? get_the_modified_date( $fmt, $post ) : get_the_date( $fmt, $post );
}

/** カテゴリー名を言語に合わせて表示（Polylang の訳が無ければ辞書） */
function nc_term_name( WP_Term $t ): string {
	return 'ja' === nc_lang() ? $t->name : nc_t( $t->name );
}

/** 日本語以外の一覧の下に出す、日本語の記事すべてへのリンク */
function nc_ja_articles_link( string $slug ): void {
	$page = 'ja' === nc_lang() ? null : get_page_by_path( $slug );
	if ( $page ) {
		echo '<p class="ja-more"><a class="link-more" href="' . esc_url( get_permalink( $page ) ) . '" hreflang="ja">' . esc_html( nc_t( '日本語の記事をすべて見る' ) ) . '<span aria-hidden="true">→</span></a></p>';
	}
}

/** ニュース・攻略・開発日誌の区分（トップや一覧の振り分けに使う） */
function nc_category_groups(): array {
	return array(
		'news'    => array( 'news', 'update', 'event' ),
		'guide'   => array( 'guide', 'beginner', 'cards' ),
		'journal' => array( 'devlog', 'boardgame-making' ),
	);
}

/**
 * 記事の取得。今の言語の記事が無ければ日本語の記事を出す（ブログは日本語が先で、訳は後から足すため）。
 * トップページと作品ページの区画では使わない（外国語のページに日本語の記事の見出しを並べない）
 */
function nc_posts_with_fallback( array $args ): array {
	$posts = get_posts( $args );
	if ( ! $posts && function_exists( 'pll_current_language' ) && 'ja' !== pll_current_language( 'slug' ) ) {
		$posts = get_posts( array_merge( $args, array( 'lang' => 'ja' ) ) );
	}
	return $posts;
}

/** 投稿の日本語版の ID（日本語の記事から作品を参照するときの照合用） */
function nc_ja_id( int $id ): int {
	if ( function_exists( 'pll_get_post' ) ) {
		$ja = pll_get_post( $id, 'ja' );
		return $ja ? (int) $ja : $id;
	}
	return $id;
}

/** 区分に属する記事 */
function nc_group_posts( string $group, int $n = 5, array $exclude = array() ): array {
	$slugs = nc_category_groups()[ $group ] ?? array();
	$ids   = array();
	foreach ( $slugs as $s ) {
		$t = nc_category( $s );
		if ( $t ) {
			$tid = function_exists( 'pll_get_term' ) ? ( pll_get_term( $t->term_id ) ?: $t->term_id ) : $t->term_id;
			$ids[] = $tid;
		}
	}
	if ( ! $ids ) {
		return array();
	}
	return get_posts(
		array(
			'posts_per_page'      => $n,
			'category__in'        => $ids,
			'post__not_in'        => $exclude,
			'ignore_sticky_posts' => true,
		)
	);
}

/** 関連記事（同じカテゴリー → 同じ作品の順） */
function nc_related_posts( int $post_id, int $n = 3 ): array {
	$cat  = nc_primary_category( $post_id );
	$args = array(
		'posts_per_page'      => $n,
		'post__not_in'        => array( $post_id ),
		'ignore_sticky_posts' => true,
	);
	if ( $cat ) {
		$args['cat'] = $cat->term_id;
	}
	$posts = get_posts( $args );
	if ( count( $posts ) < $n ) {
		$more  = get_posts( array( 'posts_per_page' => $n - count( $posts ), 'post__not_in' => array_merge( array( $post_id ), wp_list_pluck( $posts, 'ID' ) ), 'ignore_sticky_posts' => true ) );
		$posts = array_merge( $posts, $more );
	}
	return $posts;
}

/** 動画（YouTube はクリックしてから読み込む。表示を速くするため） */
function nc_video( string $url, string $poster = '' ): string {
	if ( ! $url ) {
		return '';
	}
	if ( preg_match( '~(?:youtu\.be/|youtube\.com/(?:watch\?v=|embed/|shorts/))([A-Za-z0-9_-]{11})~', $url, $m ) ) {
		$vid    = $m[1];
		$poster = $poster ? $poster : 'https://i.ytimg.com/vi/' . $vid . '/maxresdefault.jpg';
		return '<button class="video-lite" type="button" data-youtube="' . esc_attr( $vid ) . '" style="background-image:url(' . esc_url( $poster ) . ')"><span class="video-lite__play">' . esc_html( nc_t( '再生する' ) ) . '</span></button>';
	}
	return '<video class="video-file" src="' . esc_url( $url ) . '" controls playsinline preload="none"' . ( $poster ? ' poster="' . esc_url( $poster ) . '"' : '' ) . '></video>';
}

/** 外部リンクのボタン */
function nc_button( string $url, string $label, string $variant = 'solid', bool $external = true ): string {
	$url = nc_game_play_url( $url );
	if ( ! $url ) {
		return '';
	}
	$ext = $external ? ' target="_blank" rel="noopener"' : '';
	return '<a class="btn btn--' . esc_attr( $variant ) . '" href="' . esc_url( $url ) . '"' . $ext . '><span>' . esc_html( $label ) . '</span><svg class="btn__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg></a>';
}

/** 区切りの見出し（小さな英字＋本文の見出し） */
function nc_section_head( string $eyebrow, string $title = '', string $link = '', string $link_label = '' ): void {
	echo '<header class="section-head">';
	echo '<p class="eyebrow">' . esc_html( $eyebrow ) . '</p>';
	if ( $title ) {
		echo '<h2 class="section-head__title">' . esc_html( $title ) . '</h2>';
	}
	if ( $link ) {
		echo '<a class="link-more" href="' . esc_url( $link ) . '">' . esc_html( $link_label ? $link_label : nc_t( 'すべて見る' ) ) . '<span aria-hidden="true">→</span></a>';
	}
	echo '</header>';
}

/** アイキャッチ（無ければ白黒のロゴの面） */
function nc_thumb( int $post_id, string $size = 'nc-card', string $class = '' ): string {
	if ( has_post_thumbnail( $post_id ) ) {
		return get_the_post_thumbnail( $post_id, $size, array( 'class' => $class, 'loading' => 'lazy', 'decoding' => 'async' ) );
	}
	return '<span class="thumb-fallback ' . esc_attr( $class ) . '"><img src="' . esc_url( NC_URI . '/assets/img/logo-emblem-white.png' ) . '" alt="" loading="lazy" width="160" height="160"></span>';
}
