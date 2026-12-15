<?php
/**
 * 記事
 */
get_header();
while ( have_posts() ) :
	the_post();
	$pid  = get_the_ID();
	$cat  = nc_primary_category( $pid );
	$game = (int) get_post_meta( $pid, 'nc_related_game', true );
	$auth = nc_post_author( $pid );
	?>
	<article class="article">
		<header class="article-head">
			<p class="article-head__meta">
				<?php if ( $cat ) : ?><a href="<?php echo esc_url( get_category_link( $cat ) ); ?>"><?php echo esc_html( nc_term_name( $cat ) ); ?></a><?php endif; ?>
				<time datetime="<?php echo esc_attr( get_the_date( 'c' ) ); ?>"><?php echo esc_html( nc_date() ); ?></time>
				<?php if ( get_the_modified_date( 'Ymd' ) !== get_the_date( 'Ymd' ) ) : ?>
					<span><?php nc_e( '更新' ); ?> <time datetime="<?php echo esc_attr( get_the_modified_date( 'c' ) ); ?>"><?php echo esc_html( nc_date( null, true ) ); ?></time></span>
				<?php endif; ?>
			</p>
			<h1 class="article-head__title"><?php the_title(); ?></h1>
			<?php if ( $auth ) : ?>
				<p class="byline">
					<?php if ( has_post_thumbnail( $auth ) ) : ?><?php echo get_the_post_thumbnail( $auth, 'thumbnail', array( 'class' => 'byline__avatar', 'alt' => '' ) ); ?><?php endif; ?>
					<span class="byline__text"><span class="byline__label"><?php nc_e( '文' ); ?></span> <span class="byline__name"><?php echo esc_html( get_the_title( $auth ) ); ?></span></span>
				</p>
			<?php endif; ?>
			<?php if ( has_excerpt() ) : ?>
				<p class="article-head__lead"><?php echo esc_html( get_the_excerpt() ); ?></p>
			<?php endif; ?>
		</header>

		<?php if ( has_post_thumbnail() ) : ?>
			<figure class="article-visual"><?php the_post_thumbnail( 'nc-wide', array( 'loading' => 'eager', 'fetchpriority' => 'high' ) ); ?></figure>
		<?php endif; ?>

		<div class="prose"><?php the_content(); ?></div>

		<?php if ( $game && 'publish' === get_post_status( $game ) ) : ?>
			<?php
			$play = (string) get_post_meta( $game, 'nc_play_url', true );
			$buy  = (string) get_post_meta( $game, 'nc_buy_url', true );
			?>
			<aside class="article-game" data-ga-game="<?php echo esc_attr( nc_ga_game_key( $game ) ); ?>" style="<?php echo esc_attr( nc_game_style( $game ) ); ?>">
				<div class="article-game__media"><?php echo nc_thumb( $game, 'nc-card' ); // phpcs:ignore ?></div>
				<div class="article-game__text">
					<p class="nc-kicker"><?php nc_e( 'この記事のゲーム' ); ?></p>
					<p class="article-game__title"><a href="<?php echo esc_url( get_permalink( $game ) ); ?>"><?php echo esc_html( get_the_title( $game ) ); ?></a></p>
					<div class="article-game__actions">
						<?php echo nc_button( $play, (string) get_post_meta( $game, 'nc_play_label', true ) ?: nc_t( 'ブラウザで無料プレイ' ), 'accent' ); // phpcs:ignore ?>
						<?php echo nc_button( get_permalink( $game ), nc_t( 'ゲームの詳細を見る' ), 'ghost', false ); // phpcs:ignore ?>
					</div>
				</div>
			</aside>
		<?php endif; ?>

		<footer class="article-foot">
			<?php
			$share = rawurlencode( get_the_title() . ' ' . get_permalink() );
			?>
			<a class="link-more" href="<?php echo esc_url( 'https://x.com/intent/post?text=' . $share ); ?>" target="_blank" rel="noopener"><?php nc_e( 'X でシェア' ); ?><span aria-hidden="true">↗</span></a>
			<a class="link-more" href="<?php echo esc_url( nc_page_url( 'blog' ) ); ?>"><?php nc_e( '記事一覧へ' ); ?><span aria-hidden="true">→</span></a>
		</footer>
	</article>

	<?php $rel = nc_related_posts( $pid, 3 ); ?>
	<?php if ( $rel ) : ?>
		<section class="related">
			<?php nc_section_head( 'RELATED', nc_t( '関連記事' ) ); ?>
			<div class="tiles">
				<?php foreach ( $rel as $p ) : ?>
					<?php get_template_part( 'template-parts/post-tile', null, array( 'post' => $p ) ); ?>
				<?php endforeach; ?>
			</div>
		</section>
	<?php endif; ?>
	<?php
endwhile;
get_footer();
