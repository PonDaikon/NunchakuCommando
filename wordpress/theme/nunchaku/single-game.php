<?php
/**
 * 作品ページ（作品ごとのランディングページ）
 *
 * 作品の設定（色・ロゴ・キービジュアル・動画・プレイURL・購入URL・基本情報）から、
 * ファーストビュー・プレイ誘導・基本情報・最後の誘導を自動で作る。
 * 見どころ・遊び方などは本文（ブロックエディター。パターン「作品ページ」）に書く。
 */
get_header();

while ( have_posts() ) :
	the_post();
	$gid       = get_the_ID();
	$m         = fn( $k ) => (string) get_post_meta( $gid, $k, true );
	$play      = $m( 'nc_play_url' );
	$play_lbl  = $m( 'nc_play_label' ) ?: nc_t( 'ブラウザで無料プレイ' );
	$buy       = nc_buy_url( $gid ); // 日本語のページだけ
	$howto     = 'ja' !== nc_lang() && $play && str_contains( (string) get_post_field( 'post_content', $gid ), 'id="how-to-play"' );
	$buy_lbl   = $m( 'nc_buy_label' ) ?: nc_t( '購入する' );
	$logo      = (int) get_post_meta( $gid, 'nc_logo', true );
	$mobile    = (int) get_post_meta( $gid, 'nc_hero_mobile', true );
	$states    = nc_game_states( $gid );
	$facts     = array_filter(
		array(
			nc_t( '種類' )     => nc_game_kind_label( $gid ),
			nc_t( 'ジャンル' )   => $m( 'nc_genre' ),
			nc_t( '状態' )     => implode( ' / ', $states ),
			nc_t( '価格' )     => $m( 'nc_price_label' ),
			nc_t( '発売・公開時期' ) => $m( 'nc_release' ),
			nc_t( 'プレイ人数' ) => $m( 'nc_players' ),
			nc_t( 'プレイ時間' ) => $m( 'nc_time' ),
			nc_t( '対象年齢' )   => $m( 'nc_age' ),
			nc_t( '遊べる環境' ) => $m( 'nc_platform' ),
			nc_t( '対応言語' )   => $m( 'nc_languages' ),
			nc_t( 'クレジット' ) => $m( 'nc_credit' ),
		)
	);
	?>
	<article class="game<?php echo nc_game_is_light( $gid ) ? ' game--light' : ''; ?>" style="<?php echo esc_attr( nc_game_style( $gid ) ); ?>">

		<header class="game-hero" data-ga-game="<?php echo esc_attr( nc_ga_game_key( get_the_ID() ) ); ?>">
			<div class="game-hero__media" data-parallax>
				<picture>
					<?php if ( $mobile ) : ?>
						<source media="(max-width: 760px)" srcset="<?php echo esc_url( wp_get_attachment_image_url( $mobile, 'nc-tall' ) ); ?>">
					<?php endif; ?>
					<?php the_post_thumbnail( 'nc-wide', array( 'class' => 'game-hero__img', 'loading' => 'eager', 'fetchpriority' => 'high', 'alt' => '', 'sizes' => '100vw' ) ); ?>
				</picture>
			</div>
			<div class="game-hero__body">
				<?php if ( $states ) : ?>
					<p class="eyebrow eyebrow--light"><?php echo esc_html( implode( ' — ', $states ) ); ?></p>
				<?php endif; ?>
				<h1 class="game-hero__title">
					<?php if ( $logo ) : ?>
						<?php echo wp_get_attachment_image( $logo, 'large', false, array( 'class' => 'game-hero__logo', 'alt' => get_the_title(), 'loading' => 'eager' ) ); ?>
					<?php else : ?>
						<?php the_title(); ?>
					<?php endif; ?>
				</h1>
				<?php if ( $m( 'nc_tagline' ) ) : ?>
					<p class="game-hero__tagline"><?php echo esc_html( $m( 'nc_tagline' ) ); ?></p>
				<?php endif; ?>
				<div class="game-hero__actions">
					<?php echo nc_button( $play, $play_lbl, 'accent' ); // phpcs:ignore ?>
					<?php echo nc_button( $buy, $buy_lbl, 'ghost' ); // phpcs:ignore ?>
					<?php echo $howto ? nc_button( '#how-to-play', nc_t( '遊び方' ), 'ghost', false ) : ''; // phpcs:ignore ?>
				</div>
				<?php if ( $m( 'nc_price_label' ) && $play ) : ?>
					<p class="game-hero__note"><?php echo esc_html( $m( 'nc_price_label' ) . ' ・ ' . nc_t( 'ダウンロード不要' ) . ' ・ ' . nc_t( 'アカウント登録なしで遊べます' ) ); ?></p>
				<?php endif; ?>
			</div>
		</header>

		<?php if ( $play || $buy ) : ?>
			<div class="play-bar" data-play-bar>
				<span class="play-bar__title"><?php the_title(); ?></span>
				<?php echo nc_button( $play, $play_lbl, 'accent' ); // phpcs:ignore ?>
				<?php echo $play ? '' : nc_button( $buy, $buy_lbl, 'accent' ); // phpcs:ignore ?>
			</div>
		<?php endif; ?>

		<?php if ( $m( 'nc_pv_url' ) ) : ?>
			<section class="game-pv">
				<p class="nc-kicker">TRAILER</p>
				<div class="game-pv__frame"><?php echo nc_video( $m( 'nc_pv_url' ) ); // phpcs:ignore ?></div>
			</section>
		<?php endif; ?>

		<div class="game-content">
			<?php the_content(); ?>
		</div>

		<?php if ( $facts ) : ?>
			<section class="game-facts">
				<p class="nc-kicker">INFORMATION</p>
				<h2 class="game-facts__title"><?php the_title(); ?></h2>
				<dl>
					<?php foreach ( $facts as $k => $v ) : ?>
						<div><dt><?php echo esc_html( $k ); ?></dt><dd><?php echo esc_html( $v ); ?></dd></div>
					<?php endforeach; ?>
				</dl>
			</section>
		<?php endif; ?>

		<section class="game-cta">
			<?php if ( $logo ) : ?>
				<?php echo wp_get_attachment_image( $logo, 'large', false, array( 'class' => 'game-cta__logo', 'alt' => get_the_title(), 'loading' => 'lazy' ) ); ?>
			<?php else : ?>
				<p class="game-cta__name"><?php the_title(); ?></p>
			<?php endif; ?>
			<div class="game-cta__actions">
				<?php echo nc_button( $play, $play_lbl, 'accent' ); // phpcs:ignore ?>
				<?php echo nc_button( $buy, $buy_lbl, 'ghost' ); // phpcs:ignore ?>
			</div>
		</section>

		<?php
		$nc_rel = get_posts(
			array(
				'posts_per_page' => 3,
				'meta_key'       => 'nc_related_game',
				'meta_value'     => nc_ja_id( $gid ),
			)
		);
		if ( $nc_rel ) :
			?>
			<section class="game-posts">
				<?php nc_section_head( 'ARTICLES', nc_t( 'この作品の記事' ) ); ?>
				<div class="tiles">
					<?php foreach ( $nc_rel as $p ) : ?>
						<?php get_template_part( 'template-parts/post-tile', null, array( 'post' => $p ) ); ?>
					<?php endforeach; ?>
				</div>
			</section>
		<?php endif; ?>
	</article>
	<?php
endwhile;

get_footer();
