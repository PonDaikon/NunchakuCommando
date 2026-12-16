<?php
/**
 * 作品の一枚（トップ・作品一覧）
 * 白黒で表示し、マウスを乗せる（スマホでは画面に入る）とカラーになる。
 *
 * 並び方（作品が増えても崩れないよう、順番で形を決める）
 *   1 本目 lead  : 横長の大きな絵（左）＋ 文字（右）
 *   2 本目 spot  : 作品の色の面を敷き、横長の大きな絵（右・画面の端まで）＋ 文字（左）。短い動画があれば流す
 *   （1 本目に 短い動画が あるときは、キービジュアルを 先に 出し、再生が 始まったら 同じ 枠いっぱいの プレイ映像に 切りかえる）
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
$lposter = (int) get_post_meta( $gid, 'nc_loop_poster', true );
$poster = $lposter ? (string) wp_get_attachment_image_url( $lposter, 'nc-wide' ) : (string) get_the_post_thumbnail_url( $gid, 'nc-wide' );
$type   = 0 === $i ? 'lead' : ( 1 === $i ? 'spot' : ( 0 === $i % 2 ? 'right' : 'left' ) );
$wide   = in_array( $type, array( 'lead', 'spot' ), true );
$tall   = (int) get_post_meta( $gid, 'nc_hero_mobile', true );
$light  = nc_game_is_light( $gid );
?>
<article data-ga-game="<?php echo esc_attr( nc_ga_game_key( $gid ) ); ?>" class="game-tile game-tile--<?php echo esc_attr( $type . ( $light ? ' is-light' : '' ) . ( 'lead' === $type && $loop ? ' has-loop' : '' ) ); ?>" style="<?php echo esc_attr( nc_game_style( $gid ) ); ?>" data-reveal data-colorize>
	<a class="game-tile__media" href="<?php echo esc_url( get_permalink( $g ) ); ?>" tabindex="-1" aria-hidden="true">
		<?php if ( 'lead' === $type && $loop ) : ?>
			<?php // 1 本目: 読み込むまでは キービジュアル。再生が 始まったら main.js が is-playing を 付け、枠いっぱいの プレイ映像（16:9）に 切りかわる ?>
			<?php echo nc_thumb( $gid, 'nc-wide', 'game-tile__img' ); // phpcs:ignore ?>
			<video class="game-tile__loop" src="<?php echo esc_url( $loop ); ?>" muted loop playsinline preload="none" data-autoplay></video>
		<?php elseif ( $wide && $loop ) : ?>
			<?php // 音なし・くり返し。再生は main.js が 画面に 入っている 間だけ（autoplay 属性は 付けない: 最初に まとめて 読み込まない・動きを減らす 設定を 守る） ?>
			<video class="game-tile__img" src="<?php echo esc_url( $loop ); ?>" poster="<?php echo esc_url( $poster ); ?>" muted loop playsinline preload="none" data-autoplay></video>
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
