<?php
/**
 * 予備のテンプレート（検索結果など）
 */
get_header();
?>
<header class="page-head">
	<p class="eyebrow"><?php echo esc_html( is_search() ? 'SEARCH' : 'ARCHIVE' ); ?></p>
	<h1 class="page-head__title"><?php echo esc_html( is_search() ? sprintf( nc_t( '「%s」の検索結果' ), get_search_query() ) : wp_strip_all_tags( get_the_archive_title() ) ); ?></h1>
</header>
<?php get_template_part( 'template-parts/post-list' ); ?>
<?php
get_footer();
