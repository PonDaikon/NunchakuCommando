<?php
/**
 * ブログ（投稿の一覧。設定 → 表示設定 の「投稿ページ」= blog）
 */
get_header();
?>
<header class="page-head">
	<p class="eyebrow">BLOG</p>
	<h1 class="page-head__title"><?php nc_e( 'ブログ' ); ?></h1>
	<p class="page-head__lead"><?php nc_e( 'アップデート情報、遊び方と攻略、カード紹介、開発日誌。' ); ?></p>
</header>
<?php get_template_part( 'template-parts/archive-filter' ); ?>
<?php get_template_part( 'template-parts/post-list' ); ?>
<?php nc_ja_articles_link( 'blog' ); ?>
<?php
get_footer();
