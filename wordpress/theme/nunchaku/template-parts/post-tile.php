<?php
/**
 * 記事の一枚（ブログ・開発日誌・関連記事）
 *
 * @var array $args { post: WP_Post, size: 'large'|'small' }
 */
$p    = $args['post'];
$size = $args['size'] ?? 'small';
$cat  = nc_primary_category( $p->ID );
?>
<article class="post-tile post-tile--<?php echo esc_attr( $size ); ?>" data-reveal data-colorize>
	<a class="post-tile__media" href="<?php echo esc_url( get_permalink( $p ) ); ?>" tabindex="-1" aria-hidden="true">
		<?php echo nc_thumb( $p->ID, 'large' === $size ? 'nc-wide' : 'nc-card', 'post-tile__img' ); // phpcs:ignore ?>
	</a>
	<div class="post-tile__text">
		<p class="post-tile__meta">
			<?php if ( $cat ) : ?><span><?php echo esc_html( nc_term_name( $cat ) ); ?></span><?php endif; ?>
			<time datetime="<?php echo esc_attr( get_the_date( 'c', $p ) ); ?>"><?php echo esc_html( nc_date( $p ) ); ?></time>
		</p>
		<h3 class="post-tile__title"><a href="<?php echo esc_url( get_permalink( $p ) ); ?>"><?php echo esc_html( get_the_title( $p ) ); ?></a></h3>
		<?php if ( 'large' === $size ) : ?>
			<p class="post-tile__excerpt"><?php echo esc_html( get_the_excerpt( $p ) ); ?></p>
		<?php endif; ?>
	</div>
</article>
