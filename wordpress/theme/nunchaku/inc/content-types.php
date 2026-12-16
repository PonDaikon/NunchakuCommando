<?php
/**
 * 投稿タイプとカスタムフィールド
 *
 * - game   … 作品（ゲーム）。1作品 = 1ページの専用ランディングページ。新作は「作品 → 新規追加」で増やす。
 * - member … チームのメンバー（TEAM ページに並ぶ）。
 * - post   … ニュース・アップデート・攻略・開発日誌（カテゴリーで分ける）。
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

add_action( 'init', function () {
	register_post_type(
		'game',
		array(
			'labels'        => array(
				'name'          => '作品',
				'singular_name' => '作品',
				'add_new'       => '新規追加',
				'add_new_item'  => '作品を追加',
				'edit_item'     => '作品を編集',
				'all_items'     => '作品一覧',
				'menu_name'     => '作品（ゲーム）',
			),
			'public'        => true,
			'has_archive'   => 'games',
			'rewrite'       => array( 'slug' => 'games', 'with_front' => false ),
			'menu_icon'     => 'dashicons-games',
			'menu_position' => 5,
			'supports'      => array( 'title', 'editor', 'excerpt', 'thumbnail', 'page-attributes', 'custom-fields', 'revisions' ),
			'show_in_rest'  => true,
			'template'      => array(),
		)
	);

	register_post_type(
		'member',
		array(
			'labels'        => array(
				'name'          => 'メンバー',
				'singular_name' => 'メンバー',
				'add_new_item'  => 'メンバーを追加',
				'edit_item'     => 'メンバーを編集',
				'menu_name'     => 'チーム',
			),
			'public'              => false,
			'publicly_queryable'  => false,
			'show_ui'             => true,
			'show_in_rest'        => true,
			'menu_icon'           => 'dashicons-groups',
			'menu_position'       => 6,
			'supports'            => array( 'title', 'editor', 'thumbnail', 'page-attributes', 'custom-fields' ),
			'exclude_from_search' => true,
		)
	);
} );

/**
 * 作品のカスタムフィールド
 * type: text / url / color / textarea / select / image / checkbox
 */
function nc_game_fields(): array {
	return array(
		'nc_tagline'        => array( 'label' => 'キャッチコピー', 'type' => 'text', 'help' => '作品ページのキービジュアルに重ねる一文' ),
		'nc_label'          => array( 'label' => 'トップページの作品欄に添える英字', 'type' => 'text', 'help' => '例: NOW PLAYING / NEW TITLE' ),
		'nc_genre'          => array( 'label' => 'ジャンル', 'type' => 'text', 'help' => '例: マルチプレイ・パーティーアクション' ),
		'nc_kind'           => array(
			'label'   => '種類',
			'type'    => 'select',
			'options' => array( 'digital' => 'デジタルゲーム', 'analog' => 'アナログゲーム', 'both' => 'デジタル＋アナログ' ),
		),
		'nc_digital_status' => array(
			'label'   => 'デジタル版の状態',
			'type'    => 'select',
			'options' => array( '' => '（なし）', 'development' => '開発中', 'beta' => 'ベータ公開中', 'live' => '公開中', 'ended' => '公開終了' ),
		),
		'nc_analog_status'  => array(
			'label'   => 'アナログ版の状態',
			'type'    => 'select',
			'options' => array( '' => '（なし）', 'development' => '開発中', 'preorder' => '予約受付中', 'sale' => '発売中', 'soldout' => '在庫切れ', 'ended' => '販売終了' ),
		),
		'nc_color'          => array( 'label' => 'メインカラー', 'type' => 'color', 'help' => 'ボタン・見出しの差し色（例: #f2b024）' ),
		'nc_bg'             => array( 'label' => '作品ページの背景色', 'type' => 'color', 'help' => '例: #0d0b14。明るい色にすると、文字が黒の明るいページになる' ),
		'nc_logo'           => array( 'label' => 'タイトルロゴ（画像）', 'type' => 'image', 'help' => '背景が透明な PNG / WebP' ),
		'nc_hero_mobile'    => array( 'label' => 'キービジュアル（スマホ用・縦長）', 'type' => 'image', 'help' => '未設定ならアイキャッチ画像を使う' ),
		'nc_og_image'       => array( 'label' => 'SNS で共有したときの画像（OGP・1200×630）', 'type' => 'image', 'help' => '未設定ならアイキャッチ画像を使う' ),
		'nc_loop_video'     => array( 'label' => 'トップページの作品欄で流す短い動画（MP4 の URL）', 'type' => 'url', 'help' => '音なし・くり返し再生。未設定ならアイキャッチ画像' ),
		'nc_loop_poster'    => array( 'label' => '短い動画のポスター画像', 'type' => 'image', 'help' => '動画を読み込むまで・自動再生できないとき・動きを減らす設定のときに表示。未設定ならアイキャッチ画像' ),
		'nc_pv_url'         => array( 'label' => 'プロモーション動画の URL', 'type' => 'url', 'help' => 'YouTube の URL、または MP4 の URL。未設定なら動画の欄を表示しない' ),
		'nc_play_url'       => array( 'label' => 'プレイ URL（デジタル版）', 'type' => 'url' ),
		'nc_play_label'     => array( 'label' => 'プレイボタンの文言', 'type' => 'text', 'help' => '例: ブラウザで無料プレイ' ),
		'nc_buy_url'        => array( 'label' => '購入 URL（アナログ版など）', 'type' => 'url' ),
		'nc_buy_label'      => array( 'label' => '購入ボタンの文言', 'type' => 'text', 'help' => '例: BOOTH で購入' ),
		'nc_price_label'    => array( 'label' => '価格の表示', 'type' => 'text', 'help' => '例: 基本プレイ無料' ),
		'nc_release'        => array( 'label' => '発売・公開時期', 'type' => 'text', 'help' => '未定なら空のまま（表示しない）' ),
		'nc_players'        => array( 'label' => 'プレイ人数', 'type' => 'text' ),
		'nc_time'           => array( 'label' => 'プレイ時間', 'type' => 'text' ),
		'nc_age'            => array( 'label' => '対象年齢', 'type' => 'text' ),
		'nc_platform'       => array( 'label' => '遊べる環境', 'type' => 'text', 'help' => '例: PC のブラウザ（推奨）' ),
		'nc_languages'      => array( 'label' => '対応言語', 'type' => 'text', 'help' => '例: 日本語・English・한국어・简体中文・繁體中文' ),
		'nc_credit'         => array( 'label' => 'クレジット', 'type' => 'text', 'help' => '例: 原作・制作：ぽん大根' ),
		'nc_seo_description' => array( 'label' => '検索結果の説明文（空なら抜粋）', 'type' => 'textarea' ),
		'nc_featured'       => array( 'label' => 'トップページのファーストビューに表示する', 'type' => 'checkbox' ),
	);
}

/** 記事（post）のカスタムフィールド */
function nc_post_fields(): array {
	return array(
		'nc_author'          => array( 'label' => '著者（メンバーから選ぶ。空ならサイト名）', 'type' => 'member' ),
		'nc_related_game'    => array( 'label' => '関連する作品（攻略記事などから作品へ誘導）', 'type' => 'game' ),
		'nc_seo_description' => array( 'label' => '検索結果の説明文（空なら抜粋）', 'type' => 'textarea' ),
		'nc_noindex'         => array( 'label' => '検索エンジンに表示しない（noindex）', 'type' => 'checkbox' ),
		'nc_og_image'        => array( 'label' => 'SNS で共有したときの画像（OGP・1200×630）', 'type' => 'image', 'help' => '未設定ならアイキャッチ画像を使う' ),
	);
}

/** メンバーのカスタムフィールド */
function nc_member_fields(): array {
	return array(
		'nc_role' => array( 'label' => '役割', 'type' => 'text' ),
		'nc_link' => array( 'label' => 'リンク（X など・任意）', 'type' => 'url' ),
	);
}

/** 固定ページのカスタムフィールド */
function nc_page_fields(): array {
	return array(
		'nc_seo_description' => array( 'label' => '検索結果の説明文（空なら抜粋）', 'type' => 'textarea' ),
		'nc_eyebrow'         => array( 'label' => 'ページ見出しの上の小さな英字（例: ABOUT US）', 'type' => 'text' ),
		'nc_og_image'        => array( 'label' => 'SNS で共有したときの画像（OGP・1200×630）', 'type' => 'image', 'help' => '未設定ならアイキャッチ画像を使う' ),
	);
}

/** REST API と管理画面の両方から使えるように登録する */
add_action( 'init', function () {
	$sets = array(
		'game'   => nc_game_fields(),
		'post'   => nc_post_fields(),
		'member' => nc_member_fields(),
		'page'   => nc_page_fields(),
	);
	foreach ( $sets as $post_type => $fields ) {
		foreach ( $fields as $key => $f ) {
			$is_int  = in_array( $f['type'], array( 'image', 'game', 'member' ), true );
			$is_bool = 'checkbox' === $f['type'];
			register_post_meta(
				$post_type,
				$key,
				array(
					'type'              => $is_int ? 'integer' : ( $is_bool ? 'boolean' : 'string' ),
					'single'            => true,
					'show_in_rest'      => true,
					'default'           => $is_int ? 0 : ( $is_bool ? false : '' ),
					'sanitize_callback' => function ( $v ) use ( $f ) {
						return nc_sanitize_field( $v, $f );
					},
					'auth_callback'     => fn() => current_user_can( 'edit_posts' ),
				)
			);
		}
	}
} );

function nc_sanitize_field( $v, array $f ) {
	switch ( $f['type'] ) {
		case 'url':
			return esc_url_raw( (string) $v );
		case 'color':
			$c = sanitize_hex_color( (string) $v );
			return $c ? $c : '';
		case 'textarea':
			return sanitize_textarea_field( (string) $v );
		case 'image':
		case 'game':
		case 'member':
			return absint( $v );
		case 'checkbox':
			return (bool) $v;
		case 'select':
			return array_key_exists( (string) $v, $f['options'] ) ? (string) $v : '';
		default:
			return sanitize_text_field( (string) $v );
	}
}

/** 管理画面の入力欄（ブロックエディターの下に表示） */
add_action( 'add_meta_boxes', function () {
	$boxes = array(
		'game'   => array( '作品の設定（色・ボタン・状態・基本情報）', 'nc_game_fields' ),
		'post'   => array( '記事の設定', 'nc_post_fields' ),
		'member' => array( 'メンバーの設定', 'nc_member_fields' ),
		'page'   => array( 'ページの設定', 'nc_page_fields' ),
	);
	foreach ( $boxes as $type => [ $title, $fn ] ) {
		add_meta_box(
			'nc_fields',
			$title,
			function ( $post ) use ( $fn ) {
				nc_render_fields( $post, call_user_func( $fn ) );
			},
			$type,
			'normal',
			'high'
		);
	}
} );

function nc_render_fields( WP_Post $post, array $fields ): void {
	wp_nonce_field( 'nc_fields', 'nc_fields_nonce' );
	echo '<table class="form-table nc-fields"><tbody>';
	foreach ( $fields as $key => $f ) {
		$v  = get_post_meta( $post->ID, $key, true );
		$id = esc_attr( $key );
		echo '<tr><th><label for="' . $id . '">' . esc_html( $f['label'] ) . '</label></th><td>';
		switch ( $f['type'] ) {
			case 'textarea':
				echo '<textarea id="' . $id . '" name="' . $id . '" rows="3" class="large-text">' . esc_textarea( (string) $v ) . '</textarea>';
				break;
			case 'select':
				echo '<select id="' . $id . '" name="' . $id . '">';
				foreach ( $f['options'] as $ov => $ol ) {
					echo '<option value="' . esc_attr( $ov ) . '"' . selected( (string) $v, (string) $ov, false ) . '>' . esc_html( $ol ) . '</option>';
				}
				echo '</select>';
				break;
			case 'checkbox':
				echo '<label><input type="checkbox" id="' . $id . '" name="' . $id . '" value="1"' . checked( (bool) $v, true, false ) . '> 有効</label>';
				break;
			case 'color':
				echo '<input type="text" id="' . $id . '" name="' . $id . '" value="' . esc_attr( (string) $v ) . '" placeholder="#000000" class="regular-text" pattern="#[0-9a-fA-F]{6}">';
				if ( $v ) {
					echo ' <span style="display:inline-block;width:18px;height:18px;vertical-align:middle;background:' . esc_attr( (string) $v ) . '"></span>';
				}
				break;
			case 'image':
				$img = $v ? wp_get_attachment_image( (int) $v, 'thumbnail', false, array( 'style' => 'max-height:60px;width:auto;vertical-align:middle;margin-right:8px' ) ) : '';
				echo $img; // phpcs:ignore WordPress.Security.EscapeOutput -- wp_get_attachment_image は安全な HTML を返す
				echo '<input type="number" id="' . $id . '" name="' . $id . '" value="' . esc_attr( (string) $v ) . '" class="small-text"> ';
				echo '<button type="button" class="button nc-pick-image" data-target="' . $id . '">画像を選ぶ</button>';
				break;
			case 'game':
				$games = get_posts( array( 'post_type' => 'game', 'numberposts' => 50, 'post_status' => 'publish', 'lang' => '' ) );
				echo '<select id="' . $id . '" name="' . $id . '"><option value="0">（なし）</option>';
				foreach ( $games as $g ) {
					echo '<option value="' . esc_attr( (string) $g->ID ) . '"' . selected( (int) $v, $g->ID, false ) . '>' . esc_html( get_the_title( $g ) ) . '</option>';
				}
				echo '</select>';
				break;
			case 'member':
				$members = get_posts( array( 'post_type' => 'member', 'numberposts' => 50, 'post_status' => 'publish', 'lang' => 'ja' ) );
				echo '<select id="' . $id . '" name="' . $id . '"><option value="0">（なし）</option>';
				foreach ( $members as $m ) {
					echo '<option value="' . esc_attr( (string) $m->ID ) . '"' . selected( (int) $v, $m->ID, false ) . '>' . esc_html( get_the_title( $m ) ) . '</option>';
				}
				echo '</select>';
				break;
			default:
				echo '<input type="' . ( 'url' === $f['type'] ? 'url' : 'text' ) . '" id="' . $id . '" name="' . $id . '" value="' . esc_attr( (string) $v ) . '" class="large-text">';
		}
		if ( ! empty( $f['help'] ) ) {
			echo '<p class="description">' . esc_html( $f['help'] ) . '</p>';
		}
		echo '</td></tr>';
	}
	echo '</tbody></table>';
}

add_action( 'save_post', function ( $post_id, $post ) {
	if ( ! isset( $_POST['nc_fields_nonce'] ) || ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['nc_fields_nonce'] ) ), 'nc_fields' ) ) {
		return;
	}
	if ( ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) || ! current_user_can( 'edit_post', $post_id ) ) {
		return;
	}
	$map    = array( 'game' => 'nc_game_fields', 'post' => 'nc_post_fields', 'member' => 'nc_member_fields', 'page' => 'nc_page_fields' );
	$fields = isset( $map[ $post->post_type ] ) ? call_user_func( $map[ $post->post_type ] ) : array();
	foreach ( $fields as $key => $f ) {
		// phpcs:ignore WordPress.Security.ValidatedSanitizedInput -- nc_sanitize_field で検証する
		$raw = isset( $_POST[ $key ] ) ? wp_unslash( $_POST[ $key ] ) : ( 'checkbox' === $f['type'] ? '' : null );
		if ( null === $raw ) {
			continue;
		}
		update_post_meta( $post_id, $key, nc_sanitize_field( $raw, $f ) );
	}
}, 10, 2 );

/** 画像選択ボタン（メディアライブラリ） */
add_action( 'admin_enqueue_scripts', function ( $hook ) {
	if ( ! in_array( $hook, array( 'post.php', 'post-new.php' ), true ) ) {
		return;
	}
	wp_enqueue_media();
	wp_add_inline_script(
		'media-editor',
		"document.addEventListener('click',function(e){var b=e.target.closest('.nc-pick-image');if(!b)return;e.preventDefault();var f=wp.media({title:'画像を選ぶ',multiple:false});f.on('select',function(){var a=f.state().get('selection').first().toJSON();document.getElementById(b.dataset.target).value=a.id;});f.open();});"
	);
} );

/** 一覧画面に状態を表示 */
add_filter( 'manage_game_posts_columns', function ( $cols ) {
	$cols['nc_state'] = '状態';
	return $cols;
} );
add_action( 'manage_game_posts_custom_column', function ( $col, $post_id ) {
	if ( 'nc_state' === $col ) {
		echo esc_html( implode( ' / ', nc_game_states( $post_id ) ) );
	}
}, 10, 2 );

/** 記事の著者（nc_author のメンバー）。未設定・非公開なら 0 */
function nc_post_author( int $post_id ): int {
	$m = (int) get_post_meta( $post_id, 'nc_author', true );
	return ( $m && 'member' === get_post_type( $m ) && 'publish' === get_post_status( $m ) ) ? $m : 0;
}
