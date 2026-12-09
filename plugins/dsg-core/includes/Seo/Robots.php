<?php
/**
 * Robots meta adjustments.
 *
 * @package DSG\Core
 */

namespace DSG\Core\Seo;

/**
 * Adds "noindex, follow" where Context::is_noindex() says so.
 */
class Robots {

	/**
	 * Hook into WordPress.
	 *
	 * @return void
	 */
	public function register_hooks(): void {
		add_filter( 'wp_robots', array( $this, 'filter' ) );
	}

	/**
	 * Filter the robots directives.
	 *
	 * @param array $robots Directives.
	 * @return array
	 */
	public function filter( array $robots ): array {
		if ( ! Context::is_noindex() ) {
			return $robots;
		}

		$robots['noindex'] = true;
		// Respect nofollow from "Discourage search engines".
		if ( empty( $robots['nofollow'] ) ) {
			$robots['follow'] = true;
		}
		unset( $robots['max-image-preview'] );

		return $robots;
	}
}
