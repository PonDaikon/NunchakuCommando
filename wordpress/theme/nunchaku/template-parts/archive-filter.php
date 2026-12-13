<?php
/**
 * ブログのカテゴリーの切り替え（文字のリンク）
 */
$current = is_category() ? get_queried_object_id() : 0;
$cats    = get_categories( array( 'hide_empty' => true, 'exclude' => array( (int) get_option( 'default_category' ) ) ) );
$legacy  = nc_category( 'archive-legacy' );
?>
<nav class="filter" aria-label="<?php nc_e( 'カテゴリー' ); ?>">
	<a href="<?php echo esc_url( nc_page_url( 'blog' ) ); ?>"<?php echo $current ? '' : ' aria-current="page"'; ?>><?php nc_e( 'すべて' ); ?></a>
	<?php foreach ( $cats as $c ) : ?>
		<?php if ( $legacy && $c->term_id === $legacy->term_id ) { continue; } ?>
		<a href="<?php echo esc_url( get_category_link( $c ) ); ?>"<?php echo $current === $c->term_id ? ' aria-current="page"' : ''; ?>><?php echo esc_html( nc_term_name( $c ) ); ?></a>
	<?php endforeach; ?>
</nav>
