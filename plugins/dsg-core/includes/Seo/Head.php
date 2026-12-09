<?php
/**
 * Meta tags in <head>: description, canonical, Open Graph and Twitter.
 *
 * @package DSG\Core
 */

namespace DSG\Core\Seo;

use DSG\Core\PostTypes\Project;

/**
 * Prints meta tags from Context. WordPress still prints <title> and the
 * canonical link on singular pages.
 */
class Head {

	/**
	 * Hook into WordPress.
	 *
	 * @return void
	 */
	public function register_hooks(): void {
		add_filter( 'document_title_parts', array( $this, 'title_parts' ) );
		// Right after <title> (priority 1).
		add_action( 'wp_head', array( $this, 'print_tags' ), 2 );
	}

	/**
	 * Apply SEO titles and the "Work" archive title to the document title.
	 *
	 * @param array $parts Title parts: title, page, tagline, site.
	 * @return array
	 */
	public function title_parts( array $parts ): array {
		$post   = Context::post();
		$custom = $post ? Context::custom_title( $post ) : '';

		if ( is_front_page() ) {
			if ( '' !== $custom ) {
				return array( 'title' => $custom );
			}

			$parts = array( 'title' => get_bloginfo( 'name' ) );
			if ( get_bloginfo( 'description' ) ) {
				$parts['tagline'] = get_bloginfo( 'description' );
			}
			return $parts;
		}

		if ( '' !== $custom ) {
			$parts['title'] = $custom;
		} elseif ( is_post_type_archive( Project::POST_TYPE ) ) {
			$parts['title'] = Context::work_title();
		}

		return $parts;
	}

	/**
	 * Print the tags.
	 *
	 * @return void
	 */
	public function print_tags(): void {
		if ( ! Context::is_supported() ) {
			return;
		}

		$description = Context::description();
		$url         = Context::url();
		$image       = Context::image();

		if ( '' !== $description ) {
			self::meta( 'name', 'description', $description );
		}

		// Core only handles singular pages.
		if ( $url && ! is_singular() ) {
			printf( '<link rel="canonical" href="%s" />' . "\n", esc_url( $url ) );
		}

		self::meta( 'property', 'og:type', Context::type() );
		self::meta( 'property', 'og:site_name', get_bloginfo( 'name' ) );
		self::meta( 'property', 'og:locale', get_locale() );
		self::meta( 'property', 'og:title', Context::title() );
		if ( '' !== $description ) {
			self::meta( 'property', 'og:description', $description );
		}
		if ( $url ) {
			self::meta( 'property', 'og:url', $url );
		}

		$post = Context::post();
		if ( $post && 'article' === Context::type() ) {
			self::meta( 'property', 'article:published_time', get_post_time( 'c', true, $post ) );
			self::meta( 'property', 'article:modified_time', get_post_modified_time( 'c', true, $post ) );
		}

		if ( $image ) {
			self::meta( 'property', 'og:image', $image['url'] );
			self::meta( 'property', 'og:image:width', (string) $image['width'] );
			self::meta( 'property', 'og:image:height', (string) $image['height'] );
			if ( '' !== $image['alt'] ) {
				self::meta( 'property', 'og:image:alt', $image['alt'] );
			}
		}

		// Small images (e.g. the site icon) get the compact card.
		$large = $image && $image['width'] >= 600;
		self::meta( 'name', 'twitter:card', $large ? 'summary_large_image' : 'summary' );
	}

	/**
	 * Print one <meta> tag.
	 *
	 * @param string $attribute "name" or "property".
	 * @param string $key       The tag's name.
	 * @param string $content   The tag's value.
	 * @return void
	 */
	private static function meta( string $attribute, string $key, string $content ): void {
		printf(
			'<meta %s="%s" content="%s" />' . "\n",
			esc_attr( $attribute ),
			esc_attr( $key ),
			esc_attr( $content )
		);
	}
}
