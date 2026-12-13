<?php
/**
 * 固定ページ（ABOUT・お問い合わせ・プライバシーポリシー・運営者情報など）
 */
get_header();
while ( have_posts() ) :
	the_post();
	$eyebrow = (string) get_post_meta( get_the_ID(), 'nc_eyebrow', true );
	?>
	<header class="page-head">
		<?php if ( $eyebrow ) : ?>
			<p class="eyebrow"><?php echo esc_html( $eyebrow ); ?></p>
		<?php endif; ?>
		<h1 class="page-head__title"><?php the_title(); ?></h1>
		<?php if ( has_excerpt() ) : ?>
			<p class="page-head__lead"><?php echo esc_html( get_the_excerpt() ); ?></p>
		<?php endif; ?>
	</header>
	<?php if ( has_post_thumbnail() ) : ?>
		<figure class="page-visual" data-colorize><?php the_post_thumbnail( 'nc-wide', array( 'loading' => 'eager' ) ); ?></figure>
	<?php endif; ?>
	<div class="prose prose--page"><?php the_content(); ?></div>
	<?php
endwhile;
get_footer();
