<?php
/**
 * トップページ
 *
 * 1. ファーストビュー（トップに出す作品。作品の「トップページのファーストビューに表示する」）
 * 2. スタジオの紹介（外観 → カスタマイズ → トップページ）
 * 3. 作品
 * 4. ニュース（お知らせ・アップデート情報・イベント情報）
 * 5. 遊び方・攻略（初心者向けガイド・カード紹介・ゲーム攻略）
 * 6. 開発ブログ（開発日誌・ボードゲーム制作）
 */
get_header();

$nc_game  = nc_featured_game();
$nc_catch = get_bloginfo( 'description' ) ? get_bloginfo( 'description' ) : '届け、まだ見ぬ『おもしろい』へ。';
?>

<?php if ( $nc_game ) : ?>
	<?php
	$gid     = $nc_game->ID;
	$play    = (string) get_post_meta( $gid, 'nc_play_url', true );
	$logo    = (int) get_post_meta( $gid, 'nc_logo', true );
	$mobile  = (int) get_post_meta( $gid, 'nc_hero_mobile', true );
	$tagline = (string) get_post_meta( $gid, 'nc_tagline', true );
	$price   = (string) get_post_meta( $gid, 'nc_price_label', true );
	$states  = nc_game_states( $gid );
	?>
	<section class="hero" data-ga-game="<?php echo esc_attr( nc_ga_game_key( $gid ) ); ?>" style="<?php echo esc_attr( nc_game_style( $gid ) ); ?>">
		<div class="hero__media" data-parallax>
			<picture>
				<?php if ( $mobile ) : ?>
					<source media="(max-width: 760px)" srcset="<?php echo esc_url( wp_get_attachment_image_url( $mobile, 'nc-tall' ) ); ?>">
				<?php endif; ?>
				<?php
				echo get_the_post_thumbnail(
					$gid,
					'nc-wide',
					array(
						'class'         => 'hero__img',
						'loading'       => 'eager',
						'fetchpriority' => 'high',
						'decoding'      => 'async',
						'sizes'         => '100vw',
						'alt'           => '',
					)
				);
				?>
			</picture>
		</div>

		<h1 class="hero__catch"><span class="sr-only"><?php bloginfo( 'name' ); ?> — </span><?php echo nc_phrase( nc_t( $nc_catch ) ); // phpcs:ignore ?></h1>

		<div class="hero__body">
			<p class="eyebrow eyebrow--light"><?php echo esc_html( 'NOW PLAYING' . ( $states ? ' — ' . $states[0] : '' ) ); ?></p>
			<a class="hero__title" href="<?php echo esc_url( get_permalink( $gid ) ); ?>">
				<?php if ( $logo ) : ?>
					<?php echo wp_get_attachment_image( $logo, 'large', false, array( 'class' => 'hero__logo', 'alt' => get_the_title( $gid ), 'loading' => 'eager' ) ); ?>
				<?php else : ?>
					<span class="hero__name"><?php echo esc_html( get_the_title( $gid ) ); ?></span>
				<?php endif; ?>
			</a>
			<?php if ( $tagline ) : ?>
				<p class="hero__tagline"><?php echo esc_html( $tagline ); ?></p>
			<?php endif; ?>
			<div class="hero__actions">
				<?php echo nc_button( $play, (string) get_post_meta( $gid, 'nc_play_label', true ) ?: nc_t( 'ブラウザで無料プレイ' ), 'solid' ); // phpcs:ignore ?>
				<?php echo nc_button( get_permalink( $gid ), nc_t( 'ゲームの詳細を見る' ), 'ghost', false ); // phpcs:ignore ?>
			</div>
			<?php if ( $price ) : ?>
				<p class="hero__note"><?php echo esc_html( $price . ' ・ ' . nc_t( 'ダウンロード不要' ) ); ?></p>
			<?php endif; ?>
		</div>

		<a class="hero__scroll" href="#studio" aria-label="<?php nc_e( '下へスクロール' ); ?>"><span>SCROLL</span></a>
	</section>
<?php else : ?>
	<section class="hero hero--plain">
		<h1 class="hero__catch"><?php echo nc_phrase( nc_t( $nc_catch ) ); // phpcs:ignore ?></h1>
	</section>
<?php endif; ?>

<section class="studio" id="studio">
	<div class="studio__label">
		<p class="eyebrow">STUDIO</p>
		<img src="<?php echo esc_url( NC_URI . '/assets/img/logo-emblem-black.png' ); ?>" alt="" width="96" height="96" loading="lazy">
	</div>
	<div class="studio__text" data-reveal>
		<h2 class="studio__statement"><?php echo nc_lines( nc_t( nc_opt( 'nc_home_statement', "アナログからデジタルまで\nおもしろいを、カタチに" ) ), array( 'studio__line--sub' ) ); // phpcs:ignore ?></h2>
		<p class="studio__body"><?php echo nc_lines( nc_t( nc_opt( 'nc_home_about', "ボードゲームもデジタルゲームも、遊びの可能性は無限大。\nまだ誰も知らない『おもしろい』を探し続けるゲーム制作サークルです。" ) ) ); // phpcs:ignore ?></p>
		<a class="link-more" href="<?php echo esc_url( nc_page_url( 'about' ) ); ?>"><?php nc_e( 'ヌンチャクコマンドーについて' ); ?><span aria-hidden="true">→</span></a>
	</div>
</section>

<?php
$nc_games = get_posts( array( 'post_type' => 'game', 'posts_per_page' => 7, 'orderby' => 'menu_order date', 'order' => 'ASC' ) );
if ( $nc_games ) :
	?>
	<section class="works">
		<?php nc_section_head( 'GAMES', nc_t( '作品' ), get_post_type_archive_link( 'game' ), nc_t( '作品一覧' ) ); ?>
		<div class="works__list">
			<?php foreach ( $nc_games as $i => $g ) : ?>
				<?php get_template_part( 'template-parts/game-tile', null, array( 'game' => $g, 'index' => $i ) ); ?>
			<?php endforeach; ?>
		</div>
	</section>
<?php endif; ?>

<?php
$nc_news = nc_group_posts( 'news', 5 );
if ( $nc_news ) :
	?>
	<section class="news">
		<?php nc_section_head( 'NEWS', nc_t( 'ニュース' ), nc_page_url( 'news' ) ); ?>
		<ol class="news__list">
			<?php foreach ( $nc_news as $p ) : ?>
				<?php get_template_part( 'template-parts/post-row', null, array( 'post' => $p ) ); ?>
			<?php endforeach; ?>
		</ol>
	</section>
<?php endif; ?>

<?php
$nc_guides = nc_group_posts( 'guide', 4 );
if ( $nc_guides ) :
	$guide_game = $nc_game;
	?>
	<section class="guides" <?php echo $guide_game ? 'style="' . esc_attr( nc_game_style( $guide_game->ID ) ) . '"' : ''; ?>>
		<div class="guides__intro">
			<p class="eyebrow eyebrow--light">HOW TO PLAY</p>
			<h2 class="guides__title"><?php nc_e( '遊び方・攻略' ); ?></h2>
			<p class="guides__lead"><?php nc_e( 'はじめての方向けのガイドから、カードの使い方、勝つための考え方まで。' ); ?></p>
			<?php if ( $guide_game && get_post_meta( $guide_game->ID, 'nc_play_url', true ) ) : ?>
				<?php echo nc_button( (string) get_post_meta( $guide_game->ID, 'nc_play_url', true ), nc_t( '読んだら、すぐに遊ぶ' ), 'solid' ); // phpcs:ignore ?>
			<?php endif; ?>
		</div>
		<ol class="guides__list">
			<?php foreach ( $nc_guides as $n => $p ) : ?>
				<?php $cat = nc_primary_category( $p->ID ); ?>
				<li data-reveal>
					<a href="<?php echo esc_url( get_permalink( $p ) ); ?>">
						<span class="guides__num"><?php echo esc_html( sprintf( '%02d', $n + 1 ) ); ?></span>
						<span class="guides__cat"><?php echo esc_html( $cat ? nc_term_name( $cat ) : '' ); ?></span>
						<span class="guides__name"><?php echo esc_html( get_the_title( $p ) ); ?></span>
					</a>
				</li>
			<?php endforeach; ?>
		</ol>
	</section>
<?php endif; ?>

<?php
$nc_journal = nc_group_posts( 'journal', 3 );
if ( $nc_journal ) :
	?>
	<section class="journal">
		<?php nc_section_head( 'JOURNAL', nc_t( '開発ブログ' ), nc_page_url( 'blog' ), nc_t( 'ブログを読む' ) ); ?>
		<div class="journal__grid">
			<?php foreach ( $nc_journal as $i => $p ) : ?>
				<?php get_template_part( 'template-parts/post-tile', null, array( 'post' => $p, 'size' => 0 === $i ? 'large' : 'small' ) ); ?>
			<?php endforeach; ?>
		</div>
	</section>
<?php endif; ?>

<section class="closing">
	<p class="closing__copy"><?php echo nc_phrase( nc_t( $nc_catch ) ); // phpcs:ignore ?></p>
	<div class="closing__links">
		<a class="link-more" href="<?php echo esc_url( nc_page_url( 'contact' ) ); ?>"><?php nc_e( 'お問い合わせ' ); ?><span aria-hidden="true">→</span></a>
		<?php if ( nc_opt( 'nc_x_account', 'Nun_C_' ) ) : ?>
			<a class="link-more" href="<?php echo esc_url( 'https://x.com/' . nc_opt( 'nc_x_account', 'Nun_C_' ) ); ?>" target="_blank" rel="noopener"><?php nc_e( 'X で最新情報を見る' ); ?><span aria-hidden="true">↗</span></a>
		<?php endif; ?>
	</div>
</section>

<?php
get_footer();
