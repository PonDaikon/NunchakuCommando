<?php
/**
 * 作品の一枚（トップ・作品一覧）
 * 白黒で表示し、マウスを乗せる（スマホでは画面に入る）とカラーになる。
 *
 * 並び方（作品が増えても崩れないよう、順番で形を決める）
 *   1 本目 lead  : 横長の大きな絵（左）＋ 文字（右）
 *   2 本目 spot  : 作品の色の面を敷き、横長の大きな絵（右・画面の端まで）＋ 文字（左）。短い動画があれば流す
 *   3 本目以降   : 縦長の絵を左右にずらして交互に
 *
 * @var array $args { game: WP_Post, index: int }
 */
$g      = $args['game'];
$i      = (int) ( $args['index'] ?? 0 );
$gid    = $g->ID;
$states = nc_game_states( $gid );
$meta   = nc_game_meta_line( $gid );
$label  = (string) get_post_meta( $gid, 'nc_label', true );
$loop   = (string) get_post_meta( $gid, 'nc_loop_video', true );
$type   = 0 === $i ? 'lead' : ( 1 === $i ? 'spot' : ( 0 === $i % 2 ? 'right' : 'left' ) );
$wide   = in_array( $type, array( 'lead', 'spot' ), true );
$tall   = (int) get_post_meta( $gid, 'nc_hero_mobile', true );
$light  = nc_game_is_light( $gid );
?>
<article class="game-tile game-tile--<?php echo esc_attr( $type . ( $light ? ' is-light' : '' ) ); ?>" style="<?php echo esc_attr( nc_game_style( $gid ) ); ?>" data-reveal data-colorize>
	<a class="game-tile__media" href="<?php echo esc_url( get_permalink( $g ) ); ?>" tabindex="-1" aria-hidden="true">
		<?php if ( $wide && $loop ) : ?>
			<video class="game-tile__img" src="<?php echo esc_url( $loop ); ?>" poster="<?php echo esc_url( (string) get_the_post_thumbnail_url( $gid, 'nc-wide' ) ); ?>" muted loop playsinline autoplay preload="none" data-autoplay></video>
		<?php elseif ( ! $wide && $tall ) : ?>
			<?php echo wp_get_attachment_image( $tall, 'nc-tall', false, array( 'class' => 'game-tile__img', 'loading' => 'lazy', 'decoding' => 'async', 'alt' => '' ) ); ?>
		<?php else : ?>
			<?php echo nc_thumb( $gid, $wide ? 'nc-wide' : 'nc-tall', 'game-tile__img' ); // phpcs:ignore ?>
		<?php endif; ?>
	</a>
	<div class="game-tile__text">
		<?php if ( $label ) : ?>
			<p class="game-tile__label"><?php echo esc_html( $label ); ?></p>
		<?php endif; ?>
		<p class="game-tile__meta"><?php echo esc_html( $meta ); ?></p>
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
