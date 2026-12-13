<?php
/**
 * 記事の一行（ニュースの一覧）
 *
 * @var array $args { post: WP_Post }
 */
$p   = $args['post'];
$cat = nc_primary_category( $p->ID );
?>
<li class="post-row" data-reveal>
	<a href="<?php echo esc_url( get_permalink( $p ) ); ?>">
		<time class="post-row__date" datetime="<?php echo esc_attr( get_the_date( 'c', $p ) ); ?>"><?php echo esc_html( nc_date( $p ) ); ?></time>
		<span class="post-row__cat"><?php echo esc_html( $cat ? nc_term_name( $cat ) : '' ); ?></span>
		<span class="post-row__title"><?php echo esc_html( get_the_title( $p ) ); ?></span>
		<span class="post-row__arrow" aria-hidden="true">→</span>
	</a>
</li>
