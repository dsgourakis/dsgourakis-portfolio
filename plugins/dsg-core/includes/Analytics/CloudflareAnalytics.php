<?php
/**
 * Cloudflare Web Analytics.
 *
 * @package DSG\Core
 */

namespace DSG\Core\Analytics;

/**
 * Prints Cloudflare's analytics beacon.
 *
 * Cloudflare's automatic edge injection doesn't work for this site, so the
 * dashboard must be set to "Enable with JS Snippet installation" or visits
 * are counted twice.
 */
class CloudflareAnalytics {

	// Public by design: it's in every page's HTML.
	public const TOKEN = 'f961e2f6aab648e8b5fa30be13dbe7a8';

	public const SCRIPT_URL = 'https://static.cloudflareinsights.com/beacon.min.js';

	/**
	 * Hook into WordPress.
	 *
	 * @return void
	 */
	public function register_hooks(): void {
		add_action( 'wp_footer', array( $this, 'print_script' ), 99 );
	}

	/**
	 * Print the beacon script tag.
	 *
	 * @return void
	 */
	public function print_script(): void {
		if ( ! self::should_track() ) {
			return;
		}

		wp_print_script_tag(
			array(
				'type'           => 'module',
				'src'            => self::SCRIPT_URL,
				'data-cf-beacon' => wp_json_encode( array( 'token' => self::TOKEN ) ),
			)
		);
	}

	/**
	 * Whether this request should be counted.
	 *
	 * @return bool
	 */
	public static function should_track(): bool {
		return 'production' === wp_get_environment_type()
			&& ! is_user_logged_in()
			&& ! is_preview()
			&& ! is_customize_preview();
	}
}
