<?php
/**
 * ニュース（固定ページ「news」。お知らせ・アップデート情報・イベント情報をまとめて表示）
 */
get_header();
$paged = max( 1, (int) get_query_var( 'paged' ) );
$ids   = array();
foreach ( nc_category_groups()['news'] as $slug ) {
	$t = nc_category( $slug );
	if ( $t ) {
		$ids[] = function_exists( 'pll_get_term' ) ? ( pll_get_term( $t->term_id ) ?: $t->term_id ) : $t->term_id;
	}
}
$nc_args = array( 'category__in' => $ids ? $ids : array( 0 ), 'posts_per_page' => 20, 'paged' => $paged, 'ignore_sticky_posts' => true );
$q       = new WP_Query( $nc_args );
if ( ! $q->have_posts() && function_exists( 'pll_current_language' ) && 'ja' !== pll_current_language( 'slug' ) ) {
	$q = new WP_Query( array_merge( $nc_args, array( 'lang' => 'ja' ) ) ); // 訳が無ければ日本語の記事
}
?>
<header class="page-head">
	<p class="eyebrow">NEWS</p>
	<h1 class="page-head__title"><?php nc_e( 'ニュース' ); ?></h1>
	<p class="page-head__lead"><?php nc_e( 'お知らせ、アップデート情報、イベント情報。' ); ?></p>
</header>
<section class="news news--page">
	<?php if ( $q->have_posts() ) : ?>
		<ol class="news__list">
			<?php
			while ( $q->have_posts() ) :
				$q->the_post();
				get_template_part( 'template-parts/post-row', null, array( 'post' => get_post() ) );
			endwhile;
			?>
		</ol>
		<?php
		echo wp_kses_post( paginate_links( array( 'total' => $q->max_num_pages, 'current' => $paged, 'prev_text' => '←', 'next_text' => '→', 'type' => 'list' ) ) ?: '' );
		wp_reset_postdata();
		?>
	<?php else : ?>
		<p class="empty"><?php nc_e( 'まだ記事がありません。' ); ?></p>
	<?php endif; ?>
</section>
<?php
get_footer();
