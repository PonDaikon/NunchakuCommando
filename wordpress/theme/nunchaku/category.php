<?php
/**
 * カテゴリー別の記事一覧
 */
get_header();
$term = get_queried_object();
?>
<header class="page-head">
	<p class="eyebrow"><a href="<?php echo esc_url( nc_page_url( 'blog' ) ); ?>">BLOG</a></p>
	<h1 class="page-head__title"><?php echo esc_html( nc_term_name( $term ) ); ?></h1>
	<?php if ( term_description() ) : ?>
		<div class="page-head__lead"><?php echo wp_kses_post( term_description() ); ?></div>
	<?php endif; ?>
</header>
<?php get_template_part( 'template-parts/archive-filter' ); ?>
<?php get_template_part( 'template-parts/post-list' ); ?>
<?php
get_footer();
