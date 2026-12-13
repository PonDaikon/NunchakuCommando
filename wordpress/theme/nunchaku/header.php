<?php
/**
 * ヘッダー
 */
?><!doctype html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<a class="skip-link" href="#main"><?php nc_e( '本文へ移動' ); ?></a>

<header class="site-header" data-header>
	<a class="brand" href="<?php echo esc_url( nc_home_url() ); ?>" aria-label="<?php echo esc_attr( get_bloginfo( 'name' ) ); ?>">
		<img class="brand__mark" src="<?php echo esc_url( NC_URI . '/assets/img/logo-emblem-white.png' ); ?>" alt="" width="40" height="40">
		<span class="brand__word">Nunchaku<br>Commando</span>
	</a>

	<nav class="site-nav" id="site-nav" aria-label="<?php nc_e( 'メインメニュー' ); ?>">
		<?php
		if ( has_nav_menu( 'primary' ) ) {
			wp_nav_menu(
				array(
					'theme_location' => 'primary',
					'container'      => false,
					'menu_class'     => 'site-nav__list',
					'depth'          => 1,
				)
			);
		} else {
			$items = array(
				array( 'GAMES', get_post_type_archive_link( 'game' ) ),
				array( 'NEWS', nc_page_url( 'news' ) ),
				array( 'BLOG', nc_page_url( 'blog' ) ),
				array( 'ABOUT', nc_page_url( 'about' ) ),
				array( 'TEAM', nc_page_url( 'team' ) ),
				array( 'CONTACT', nc_page_url( 'contact' ) ),
			);
			echo '<ul class="site-nav__list">';
			foreach ( $items as [ $label, $url ] ) {
				echo '<li><a href="' . esc_url( $url ) . '">' . esc_html( $label ) . '</a></li>';
			}
			echo '</ul>';
		}
		?>
		<div class="site-nav__lang">
			<?php nc_language_switcher( 'lang-switch', true ); ?>
		</div>
	</nav>

	<button class="menu-toggle" type="button" aria-controls="site-nav" aria-expanded="false" data-menu-toggle>
		<span class="menu-toggle__label"><?php nc_e( 'メニュー' ); ?></span>
		<span class="menu-toggle__bars" aria-hidden="true"><i></i><i></i></span>
	</button>
</header>

<main id="main" class="site-main">
