<?php
/**
 * Copyright line block bindings source.
 *
 * @package DSG\Core
 */

namespace DSG\Core\Blocks;

/**
 * Binds "© <year> <name>" to a paragraph; name falls back to the site title.
 */
class Copyright {

	public const SOURCE = 'dsg-core/copyright';

	/**
	 * Hook into WordPress.
	 *
	 * @return void
	 */
	public function register_hooks(): void {
		add_action( 'init', array( $this, 'register_binding_source' ) );
	}

	/**
	 * Register the source.
	 *
	 * @return void
	 */
	public function register_binding_source(): void {
		register_block_bindings_source(
			self::SOURCE,
			array(
				'label'              => __( 'Copyright line', 'dsg-core' ),
				'get_value_callback' => array( self::class, 'text' ),
			)
		);
	}

	/**
	 * The copyright line.
	 *
	 * @param array $args The binding's arguments.
	 * @return string
	 */
	public static function text( array $args = array() ): string {
		$name = trim( (string) ( $args['name'] ?? '' ) );
		if ( '' === $name ) {
			$name = get_bloginfo( 'name' );
		}

		return sprintf( '© %s %s', wp_date( 'Y' ), esc_html( $name ) );
	}
}
