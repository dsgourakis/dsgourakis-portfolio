<?php
/**
 * Block registration.
 *
 * @package DSG\Core
 */

namespace DSG\Core\Blocks;

/**
 * Registers every block.json found in build/.
 */
class Blocks {

	/**
	 * Hook into WordPress.
	 *
	 * @return void
	 */
	public function register_hooks(): void {
		add_action( 'init', array( $this, 'register_blocks' ) );
	}

	/**
	 * Register the built blocks.
	 *
	 * @return void
	 */
	public function register_blocks(): void {
		foreach ( self::block_folders() as $folder ) {
			register_block_type( $folder );
		}
	}

	/**
	 * Absolute paths of all built block folders.
	 *
	 * @param string|null $build_dir Folder to scan. Defaults to build/.
	 * @return string[]
	 */
	public static function block_folders( ?string $build_dir = null ): array {
		$build_dir = $build_dir ?? DSG_CORE_DIR . 'build';
		$files     = glob( trailingslashit( $build_dir ) . '*/block.json' );

		if ( false === $files ) {
			return array();
		}

		return array_map( 'dirname', $files );
	}
}
