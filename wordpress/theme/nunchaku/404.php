<?php
/**
 * 見つからないページ
 */
get_header();
?>
<section class="notfound">
	<p class="eyebrow">404</p>
	<h1 class="notfound__title"><?php nc_e( 'ページが見つかりません。' ); ?></h1>
	<p><?php nc_e( 'URL が変わったか、削除された可能性があります。' ); ?></p>
	<div class="notfound__links">
		<a class="link-more" href="<?php echo esc_url( nc_home_url() ); ?>"><?php nc_e( 'トップへ' ); ?><span aria-hidden="true">→</span></a>
		<a class="link-more" href="<?php echo esc_url( get_post_type_archive_link( 'game' ) ); ?>"><?php nc_e( '作品一覧' ); ?><span aria-hidden="true">→</span></a>
	</div>
</section>
<?php
get_footer();
