<?php
/**
 * ブログ（投稿の一覧。設定 → 表示設定 の「投稿ページ」= blog）
 */
get_header();

// 今の言語の記事がまだ無ければ、日本語の記事を出す（ブログは日本語が先で、訳は後から足すため）
if ( ! have_posts() && function_exists( 'pll_current_language' ) && 'ja' !== pll_current_language( 'slug' ) ) {
	$GLOBALS['wp_query'] = new WP_Query( // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited
		array(
			'post_type'      => 'post',
			'lang'           => 'ja',
			'paged'          => max( 1, (int) get_query_var( 'paged' ) ),
			'posts_per_page' => (int) get_option( 'posts_per_page' ),
		)
	);
}
?>
<header class="page-head">
	<p class="eyebrow">BLOG</p>
	<h1 class="page-head__title"><?php nc_e( 'ブログ' ); ?></h1>
	<p class="page-head__lead"><?php nc_e( 'アップデート情報、遊び方と攻略、カード紹介、開発日誌。' ); ?></p>
</header>
<?php get_template_part( 'template-parts/archive-filter' ); ?>
<?php get_template_part( 'template-parts/post-list' ); ?>
<?php
get_footer();
