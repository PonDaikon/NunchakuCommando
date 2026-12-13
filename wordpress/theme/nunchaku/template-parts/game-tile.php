<?php
/**
 * 作品の一枚（トップ・作品一覧）
 * 白黒で表示し、マウスを乗せる（スマホでは画面に入る）とカラーになる。
 *
 * @var array $args { game: WP_Post, index: int }
 */
$g      = $args['game'];
$i      = (int) ( $args['index'] ?? 0 );
$gid    = $g->ID;
$states = nc_game_states( $gid );
$kind   = nc_game_kind_label( $gid );
?>
<article class="game-tile game-tile--<?php echo esc_attr( 0 === $i ? 'lead' : ( 1 === $i % 2 ? 'right' : 'left' ) ); ?>" style="<?php echo esc_attr( nc_game_style( $gid ) ); ?>" data-reveal data-colorize>
	<a class="game-tile__media" href="<?php echo esc_url( get_permalink( $g ) ); ?>" tabindex="-1" aria-hidden="true">
		<?php echo nc_thumb( $gid, 0 === $i ? 'nc-wide' : 'nc-tall', 'game-tile__img' ); // phpcs:ignore ?>
	</a>
	<div class="game-tile__text">
		<p class="game-tile__meta"><?php echo esc_html( $kind ); ?></p>
		<h3 class="game-tile__title"><a href="<?php echo esc_url( get_permalink( $g ) ); ?>"><?php echo esc_html( get_the_title( $g ) ); ?></a></h3>
		<?php if ( $states ) : ?>
			<ul class="game-tile__states">
				<?php foreach ( $states as $s ) : ?>
					<li><?php echo esc_html( $s ); ?></li>
				<?php endforeach; ?>
			</ul>
		<?php endif; ?>
		<?php if ( has_excerpt( $g ) ) : ?>
			<p class="game-tile__excerpt"><?php echo esc_html( get_the_excerpt( $g ) ); ?></p>
		<?php endif; ?>
		<a class="link-more" href="<?php echo esc_url( get_permalink( $g ) ); ?>"><?php nc_e( '作品を見る' ); ?><span aria-hidden="true">→</span></a>
	</div>
</article>
