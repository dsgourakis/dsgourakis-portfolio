<?php
/**
 * Image formats for uploads.
 *
 * @package DSG\Core
 */

namespace DSG\Core\Media;

/**
 * Saves generated sizes of JPEG uploads as WebP.
 *
 * PNGs are left alone: they're mostly screenshots, where lossy WebP blurs
 * text. Existing uploads need `wp media regenerate --yes`.
 */
class ImageFormats {

	/**
	 * Hook into WordPress.
	 *
	 * @return void
	 */
	public function register_hooks(): void {
		add_filter( 'image_editor_output_format', array( self::class, 'output_formats' ) );
	}

	/**
	 * Map JPEG uploads to WebP output.
	 *
	 * @param array $formats Source MIME type => output MIME type.
	 * @return array
	 */
	public static function output_formats( $formats ): array {
		$formats = (array) $formats;

		// Don't override a mapping set elsewhere.
		$formats['image/jpeg'] = $formats['image/jpeg'] ?? 'image/webp';

		return $formats;
	}
}
