<?php
/**
 * フッター
 */
$nc_x     = nc_opt( 'nc_x_account', 'Nun_C_' );
$nc_games = get_posts( array( 'post_type' => 'game', 'posts_per_page' => 6, 'orderby' => 'menu_order date', 'order' => 'ASC' ) );
?>
</main>

<footer class="site-footer">
	<div class="site-footer__top">
		<p class="site-footer__copy"><?php echo nc_phrase( nc_t( get_bloginfo( 'description' ) ? get_bloginfo( 'description' ) : '届け、まだ見ぬ『おもしろい』へ。' ) ); // phpcs:ignore ?></p>
		<img class="site-footer__mark" src="<?php echo esc_url( NC_URI . '/assets/img/logo-emblem-white.png' ); ?>" alt="" width="120" height="120" loading="lazy">
	</div>

	<div class="site-footer__cols">
		<div>
			<p class="eyebrow">GAMES</p>
			<ul>
				<?php foreach ( $nc_games as $g ) : ?>
					<li><a href="<?php echo esc_url( get_permalink( $g ) ); ?>"><?php echo esc_html( get_the_title( $g ) ); ?></a></li>
					<?php $play = (string) get_post_meta( $g->ID, 'nc_play_url', true ); ?>
					<?php if ( $play ) : ?>
						<li><a href="<?php echo esc_url( nc_game_play_url( $play ) ); ?>" target="_blank" rel="noopener"><?php echo esc_html( nc_t( '無料でプレイ' ) ); ?> ↗</a></li>
					<?php endif; ?>
				<?php endforeach; ?>
				<li><a href="<?php echo esc_url( get_post_type_archive_link( 'game' ) ); ?>"><?php nc_e( '作品一覧' ); ?></a></li>
			</ul>
		</div>
		<div>
			<p class="eyebrow">STUDIO</p>
			<ul>
				<li><a href="<?php echo esc_url( nc_page_url( 'news' ) ); ?>"><?php nc_e( 'ニュース' ); ?></a></li>
				<li><a href="<?php echo esc_url( nc_page_url( 'blog' ) ); ?>"><?php nc_e( 'ブログ' ); ?></a></li>
				<li><a href="<?php echo esc_url( nc_page_url( 'about' ) ); ?>"><?php nc_e( 'ヌンチャクコマンドーについて' ); ?></a></li>
				<li><a href="<?php echo esc_url( nc_page_url( 'team' ) ); ?>"><?php nc_e( 'チーム' ); ?></a></li>
			</ul>
		</div>
		<div>
			<p class="eyebrow">CONTACT</p>
			<ul>
				<li><a href="<?php echo esc_url( nc_page_url( 'contact' ) ); ?>"><?php nc_e( 'お問い合わせ' ); ?></a></li>
				<?php if ( $nc_x ) : ?>
					<li><a href="<?php echo esc_url( 'https://x.com/' . $nc_x ); ?>" target="_blank" rel="noopener">X @<?php echo esc_html( $nc_x ); ?> ↗</a></li>
				<?php endif; ?>
				<li><a href="<?php echo esc_url( nc_page_url( 'privacy-policy' ) ); ?>"><?php nc_e( 'プライバシーポリシー' ); ?></a></li>
				<li><a href="<?php echo esc_url( nc_page_url( 'operator' ) ); ?>"><?php nc_e( '運営者情報' ); ?></a></li>
				<?php if ( nc_ga_id() ) : ?>
					<li><a href="#" data-nc-consent><?php nc_e( 'Cookie の設定' ); ?></a></li>
				<?php endif; ?>
			</ul>
		</div>
		<div class="site-footer__lang">
			<p class="eyebrow">LANGUAGE</p>
			<?php nc_language_switcher( 'lang-list' ); ?>
		</div>
	</div>

	<div class="site-footer__bottom">
		<svg class="site-footer__word" viewBox="0 0 1000 118" aria-hidden="true" focusable="false"><text x="0" y="104" textLength="1000" lengthAdjust="spacingAndGlyphs">NUNCHAKU COMMANDO</text></svg>
		<p class="site-footer__legal">© <?php echo esc_html( gmdate( 'Y' ) ); ?> <?php bloginfo( 'name' ); ?></p>
	</div>
</footer>

<?php wp_footer(); ?>
</body>
</html>
