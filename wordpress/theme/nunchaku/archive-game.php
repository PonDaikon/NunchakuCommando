<?php
/**
 * 作品一覧
 */
get_header();
?>
<header class="page-head">
	<p class="eyebrow">GAMES</p>
	<h1 class="page-head__title"><?php nc_e( '作品' ); ?></h1>
	<p class="page-head__lead"><?php nc_e( 'ヌンチャクコマンドーが制作したボードゲーム・デジタルゲーム。' ); ?></p>
</header>
<section class="works works--archive">
	<div class="works__list">
		<?php
		$i = 0;
		while ( have_posts() ) :
			the_post();
			get_template_part( 'template-parts/game-tile', null, array( 'game' => get_post(), 'index' => $i++ ) );
		endwhile;
		?>
	</div>
</section>
<?php
get_footer();
