<?php
/**
 * チーム（固定ページ「team」。本文の下にメンバーを並べる。メンバーは管理画面の「チーム」で編集）
 */
get_header();
while ( have_posts() ) :
	the_post();
	?>
	<header class="page-head">
		<p class="eyebrow"><?php echo esc_html( get_post_meta( get_the_ID(), 'nc_eyebrow', true ) ?: 'TEAM' ); ?></p>
		<h1 class="page-head__title"><?php the_title(); ?></h1>
	</header>
	<?php if ( get_the_content() ) : ?>
		<div class="prose prose--page"><?php the_content(); ?></div>
	<?php endif; ?>
	<?php
endwhile;

$members = nc_posts_with_fallback( array( 'post_type' => 'member', 'posts_per_page' => 50, 'orderby' => 'menu_order', 'order' => 'ASC' ) );
if ( $members ) :
	?>
	<section class="team">
		<?php foreach ( $members as $i => $mb ) : ?>
			<article class="member" data-reveal data-colorize>
				<div class="member__photo"><?php echo nc_thumb( $mb->ID, 'medium_large', 'member__img' ); // phpcs:ignore ?></div>
				<div class="member__text">
					<p class="member__role"><?php echo esc_html( (string) get_post_meta( $mb->ID, 'nc_role', true ) ); ?></p>
					<h2 class="member__name"><?php echo esc_html( get_the_title( $mb ) ); ?></h2>
					<div class="member__bio"><?php echo wp_kses_post( wpautop( $mb->post_content ) ); ?></div>
					<?php $link = (string) get_post_meta( $mb->ID, 'nc_link', true ); ?>
					<?php if ( $link ) : ?>
						<a class="link-more" href="<?php echo esc_url( $link ); ?>" target="_blank" rel="noopener"><?php echo esc_html( preg_replace( '~^https?://~', '', $link ) ); ?><span aria-hidden="true">↗</span></a>
					<?php endif; ?>
				</div>
			</article>
		<?php endforeach; ?>
	</section>
<?php endif; ?>
<?php
get_footer();
