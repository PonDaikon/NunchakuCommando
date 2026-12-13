<?php
/**
 * 作品ページ用のブロックパターン
 *
 * 作品（game）の本文に、ブロックエディターの「パターン」→「作品ページ」から差し込める。
 * キービジュアル・ボタン・基本情報・最後のプレイ誘導はテンプレート（single-game.php）が自動で出すので、
 * 本文には作品ごとの見どころだけを書けばよい。
 * クラス名（nc-…）は assets/css/main.css の「作品ページの本文」で装飾している。
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

add_action( 'init', function () {
	register_block_pattern_category( 'nc-game', array( 'label' => '作品ページ' ) );

	$img = esc_url( NC_URI . '/assets/img/placeholder.jpg' );

	register_block_pattern(
		'nc/lead',
		array(
			'title'      => '導入（大きな見出しと文章）',
			'categories' => array( 'nc-game' ),
			'content'    => '<!-- wp:group {"className":"nc-lead","layout":{"type":"constrained"}} --><div class="wp-block-group nc-lead"><!-- wp:paragraph {"className":"nc-kicker"} --><p class="nc-kicker">ABOUT THE GAME</p><!-- /wp:paragraph --><!-- wp:heading {"level":2} --><h2 class="wp-block-heading">作品のいちばんの魅力を、一文で。</h2><!-- /wp:heading --><!-- wp:paragraph --><p>どんな体験ができるのかを、2〜3文で紹介します。</p><!-- /wp:paragraph --></div><!-- /wp:group -->',
		)
	);

	register_block_pattern(
		'nc/feature',
		array(
			'title'      => '見どころ（画像と文章）',
			'categories' => array( 'nc-game' ),
			'content'    => '<!-- wp:media-text {"align":"full","mediaType":"image","className":"nc-feature","imageFill":false} --><div class="wp-block-media-text alignfull is-stacked-on-mobile nc-feature"><figure class="wp-block-media-text__media"><img src="' . $img . '" alt=""/></figure><div class="wp-block-media-text__content"><!-- wp:paragraph {"className":"nc-kicker"} --><p class="nc-kicker">FEATURE 01</p><!-- /wp:paragraph --><!-- wp:heading {"level":3} --><h3 class="wp-block-heading">見どころの見出し</h3><!-- /wp:heading --><!-- wp:paragraph --><p>見どころの説明。</p><!-- /wp:paragraph --></div></div><!-- /wp:media-text -->',
		)
	);

	register_block_pattern(
		'nc/steps',
		array(
			'title'      => '遊び方（番号つきの手順）',
			'categories' => array( 'nc-game' ),
			'content'    => '<!-- wp:group {"className":"nc-block","layout":{"type":"constrained"}} --><div class="wp-block-group nc-block"><!-- wp:paragraph {"className":"nc-kicker"} --><p class="nc-kicker">HOW TO PLAY</p><!-- /wp:paragraph --><!-- wp:heading {"level":2} --><h2 class="wp-block-heading">遊び方</h2><!-- /wp:heading --><!-- wp:list {"ordered":true,"className":"nc-steps"} --><ol class="nc-steps"><!-- wp:list-item --><li><strong>手順の見出し</strong>手順の説明。</li><!-- /wp:list-item --><!-- wp:list-item --><li><strong>手順の見出し</strong>手順の説明。</li><!-- /wp:list-item --></ol><!-- /wp:list --></div><!-- /wp:group -->',
		)
	);

	register_block_pattern(
		'nc/index',
		array(
			'title'      => '一覧（モード・機能などを行で並べる）',
			'categories' => array( 'nc-game' ),
			'content'    => '<!-- wp:group {"className":"nc-block nc-index","layout":{"type":"constrained"}} --><div class="wp-block-group nc-block nc-index"><!-- wp:paragraph {"className":"nc-kicker"} --><p class="nc-kicker">MODES</p><!-- /wp:paragraph --><!-- wp:heading {"level":2} --><h2 class="wp-block-heading">見出し</h2><!-- /wp:heading --><!-- wp:group {"className":"nc-row","layout":{"type":"default"}} --><div class="wp-block-group nc-row"><!-- wp:heading {"level":3} --><h3 class="wp-block-heading">項目</h3><!-- /wp:heading --><!-- wp:paragraph --><p>説明。</p><!-- /wp:paragraph --></div><!-- /wp:group --></div><!-- /wp:group -->',
		)
	);

	register_block_pattern(
		'nc/gallery',
		array(
			'title'      => 'カード・画面写真の並び',
			'categories' => array( 'nc-game' ),
			'content'    => '<!-- wp:group {"className":"nc-block","layout":{"type":"constrained"}} --><div class="wp-block-group nc-block"><!-- wp:paragraph {"className":"nc-kicker"} --><p class="nc-kicker">GALLERY</p><!-- /wp:paragraph --><!-- wp:gallery {"linkTo":"none","className":"nc-cards"} --><figure class="wp-block-gallery has-nested-images columns-default is-cropped nc-cards"><!-- wp:image --><figure class="wp-block-image"><img src="' . $img . '" alt=""/></figure><!-- /wp:image --></figure><!-- /wp:gallery --></div><!-- /wp:group -->',
		)
	);

	register_block_pattern(
		'nc/statement',
		array(
			'title'      => '大きな一文（区切り）',
			'categories' => array( 'nc-game' ),
			'content'    => '<!-- wp:paragraph {"className":"nc-statement"} --><p class="nc-statement">印象に残る一文。</p><!-- /wp:paragraph -->',
		)
	);
} );
