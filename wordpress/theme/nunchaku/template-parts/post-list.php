<?php
/**
 * 記事の一覧（最初の1件を大きく、残りは2列で上下にずらす）
 */
?>
<section class="post-list">
	<?php if ( have_posts() ) : ?>
		<div class="post-list__grid">
			<?php
			$i = 0;
			while ( have_posts() ) :
				the_post();
				get_template_part( 'template-parts/post-tile', null, array( 'post' => get_post(), 'size' => ( 0 === $i && ! is_paged() ) ? 'large' : 'small' ) );
				$i++;
			endwhile;
			?>
		</div>
		<?php
		the_posts_pagination(
			array(
				'mid_size'  => 1,
				'prev_text' => '←',
				'next_text' => '→',
				'class'     => 'pager',
			)
		);
		?>
	<?php else : ?>
		<p class="empty"><?php nc_e( 'まだ記事がありません。' ); ?></p>
	<?php endif; ?>
</section>
