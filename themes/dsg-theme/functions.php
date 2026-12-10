<?php
/**
 * Theme setup.
 *
 * @package DSG\Theme
 */

defined( 'ABSPATH' ) || exit;

/**
 * Load style.css on the frontend and in the editor.
 *
 * @return void
 */
function dsg_theme_enqueue_styles() {
	wp_enqueue_style(
		'dsg-theme',
		get_stylesheet_uri(),
		array(),
		wp_get_theme()->get( 'Version' )
	);

	// Giving WordPress the file path lets it print the CSS inline instead of
	// as a render-blocking <link> (see dsg_theme_styles_inline_size_limit()).
	wp_style_add_data( 'dsg-theme', 'path', get_stylesheet_directory() . '/style.css' );
}
add_action( 'wp_enqueue_scripts', 'dsg_theme_enqueue_styles' );

/**
 * Raise the inline CSS budget so no stylesheet blocks rendering.
 *
 * Core's 20 KB default leaves the theme's style.css and the navigation
 * block's stylesheet as separate requests, which hold up the first paint
 * on mobile. Inlined, the whole page renders from the HTML response.
 *
 * @return int Bytes.
 */
function dsg_theme_styles_inline_size_limit() {
	return 80000;
}
add_filter( 'styles_inline_size_limit', 'dsg_theme_styles_inline_size_limit' );

/**
 * Theme supports.
 *
 * @return void
 */
function dsg_theme_setup() {
	add_editor_style( 'style.css' );

	// Used as the intro under the title.
	add_post_type_support( 'page', 'excerpt' );
}
add_action( 'after_setup_theme', 'dsg_theme_setup' );

/**
 * Site Editor names for custom templates core doesn't know.
 *
 * @param array $types Template slug => title and description.
 * @return array
 */
function dsg_theme_template_types( $types ) {
	$types['single-dsg_project'] = array(
		'title'       => __( 'Single Project', 'dsg-theme' ),
		'description' => __( 'Case-study layout for one project: title, project details, cover image, "Built with" card and the next project.', 'dsg-theme' ),
	);

	$types['archive-dsg_project'] = array(
		'title'       => __( 'Projects Archive', 'dsg-theme' ),
		'description' => __( 'The Work page: every project as a card, with the technology filter.', 'dsg-theme' ),
	);

	$types['page-about'] = array(
		'title'       => __( 'About Page', 'dsg-theme' ),
		'description' => __( 'Used automatically for the page with the address "about". Big heading and intro above the page content.', 'dsg-theme' ),
	);

	$types['page-contact'] = array(
		'title'       => __( 'Contact Page', 'dsg-theme' ),
		'description' => __( 'Used automatically for the page with the address "contact". Big heading and intro above the page content; the footer\'s contact card is hidden here.', 'dsg-theme' ),
	);

	return $types;
}
add_filter( 'default_template_types', 'dsg_theme_template_types' );

/**
 * Hide the page Excerpt block unless an excerpt was written; the generated
 * one would repeat the content below it.
 *
 * @param string   $block_content The block's HTML.
 * @param array    $block         The block's data.
 * @param WP_Block $instance      The block instance.
 * @return string
 */
function dsg_theme_page_excerpt_only_if_written( $block_content, $block, $instance ) {
	$post_id = $instance->context['postId'] ?? 0;

	if ( $post_id && 'page' === get_post_type( $post_id ) && ! has_excerpt( $post_id ) ) {
		return '';
	}

	return $block_content;
}
add_filter( 'render_block_core/post-excerpt', 'dsg_theme_page_excerpt_only_if_written', 10, 3 );

/**
 * Preload the heading font only; preloading the mono font too would compete
 * for bandwidth above the fold.
 *
 * @param array $resources Resources WordPress will preload.
 * @return array
 */
function dsg_theme_preload_fonts( $resources ) {
	$resources[] = array(
		'href'        => get_theme_file_uri( 'assets/fonts/schibsted-grotesk-latin-wght-normal.woff2' ),
		'as'          => 'font',
		'type'        => 'font/woff2',
		'crossorigin' => 'anonymous', // Fonts load in CORS mode; without this the preload is wasted.
	);

	return $resources;
}
add_filter( 'wp_preload_resources', 'dsg_theme_preload_fonts' );

/**
 * Extra block styles, styled in style.css.
 *
 * @return void
 */
function dsg_theme_register_block_styles() {
	register_block_style(
		'core/button',
		array(
			'name'  => 'text',
			'label' => __( 'Text link', 'dsg-theme' ),
		)
	);
}
add_action( 'init', 'dsg_theme_register_block_styles' );

// localStorage key; must match assets/js/color-scheme.js.
const DSG_THEME_SCHEME_KEY = 'dsg-color-scheme';

/**
 * Inline in <head> so the saved or system scheme applies before first paint.
 *
 * @return void
 */
function dsg_theme_print_color_scheme_script() {
	wp_print_inline_script_tag(
		sprintf(
			'try{var s=localStorage.getItem(%s)}catch(e){}if(s==="light"||(s!=="dark"&&matchMedia("(prefers-color-scheme: light)").matches))document.documentElement.dataset.theme="light"',
			wp_json_encode( DSG_THEME_SCHEME_KEY )
		)
	);
}
add_action( 'wp_head', 'dsg_theme_print_color_scheme_script', 1 );

/**
 * Light palette CSS, generated from styles/light.json. `:root[data-theme]`
 * outranks core's `:root` regardless of order.
 *
 * @return string
 */
function dsg_theme_light_scheme_css() {
	$light   = wp_json_file_decode( get_theme_file_path( 'styles/light.json' ), array( 'associative' => true ) );
	$palette = $light['settings']['color']['palette'] ?? array();

	$vars = '';
	foreach ( $palette as $color ) {
		$vars .= sprintf( '--wp--preset--color--%s:%s;', sanitize_key( $color['slug'] ), $color['color'] );
	}

	return ':root[data-theme="light"]{' . $vars . '}';
}

/**
 * Load the light palette and the toggle script.
 *
 * @return void
 */
function dsg_theme_enqueue_color_scheme() {
	wp_add_inline_style( 'dsg-theme', dsg_theme_light_scheme_css() );

	wp_enqueue_script_module(
		'dsg-theme/color-scheme',
		get_theme_file_uri( 'assets/js/color-scheme.js' ),
		array(),
		wp_get_theme()->get( 'Version' )
	);
}
add_action( 'wp_enqueue_scripts', 'dsg_theme_enqueue_color_scheme' );

/**
 * Console easter egg carried over from the old site.
 *
 * @return void
 */
function dsg_theme_enqueue_mar() {
	wp_enqueue_script_module(
		'dsg-theme/mar',
		get_theme_file_uri( 'assets/js/mar.js' ),
		array(),
		wp_get_theme()->get( 'Version' )
	);
}
add_action( 'wp_enqueue_scripts', 'dsg_theme_enqueue_mar' );

/**
 * Theme favicon, unless a Site Icon is set.
 *
 * @return void
 */
function dsg_theme_print_favicon_links() {
	if ( has_site_icon() ) {
		return;
	}
	printf(
		'<link rel="icon" href="%1$s" sizes="32x32">' . "\n" .
		'<link rel="icon" href="%2$s" type="image/svg+xml">' . "\n" .
		'<link rel="apple-touch-icon" href="%3$s">' . "\n",
		esc_url( get_theme_file_uri( 'assets/icons/favicon.ico' ) ),
		esc_url( get_theme_file_uri( 'assets/icons/favicon.svg' ) ),
		esc_url( get_theme_file_uri( 'assets/icons/apple-touch-icon.png' ) )
	);
}
add_action( 'wp_head', 'dsg_theme_print_favicon_links', 2 );
add_action( 'admin_head', 'dsg_theme_print_favicon_links' );
add_action( 'login_head', 'dsg_theme_print_favicon_links' );

/**
 * Serve /favicon.ico before core redirects it to the WordPress logo.
 *
 * @return void
 */
function dsg_theme_serve_favicon_ico() {
	if ( has_site_icon() ) {
		return;
	}
	wp_safe_redirect( get_theme_file_uri( 'assets/icons/favicon.ico' ) );
	exit;
}
add_action( 'do_faviconico', 'dsg_theme_serve_favicon_ico', 9 );
