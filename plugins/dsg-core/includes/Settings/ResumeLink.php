<?php
/**
 * Resume PDF setting, /cv.pdf endpoint and block binding.
 *
 * @package DSG\Core
 */

namespace DSG\Core\Settings;

use WP_Block;

/**
 * Serves the chosen resume PDF at /cv.pdf and exposes it as a block
 * bindings source for Buttons.
 */
class ResumeLink {

	public const OPTION = 'dsg_resume_id';

	public const SOURCE = 'dsg-core/resume';

	public const PATH = 'cv.pdf';

	private const MAX_AGE = HOUR_IN_SECONDS;

	/**
	 * Hook into WordPress.
	 *
	 * @return void
	 */
	public function register_hooks(): void {
		add_action( 'parse_request', array( $this, 'serve' ) );
		add_action( 'init', array( $this, 'register_setting' ) );
		add_action( 'init', array( $this, 'register_binding_source' ) );
		add_action( 'admin_init', array( $this, 'add_settings_field' ) );
		add_filter( 'render_block_core/button', array( $this, 'hide_when_empty' ), 10, 2 );
		add_filter( 'render_block_core/buttons', array( $this, 'remove_empty_buttons_group' ) );
	}

	/**
	 * Register the option. On init, not admin_init, so REST sees it.
	 *
	 * @return void
	 */
	public function register_setting(): void {
		register_setting(
			'general',
			self::OPTION,
			array(
				'type'              => 'integer',
				'description'       => __( 'Attachment ID of the resume PDF.', 'dsg-core' ),
				'sanitize_callback' => array( self::class, 'sanitize' ),
				'show_in_rest'      => true,
				'default'           => 0,
			)
		);
	}

	/**
	 * Register the block bindings source.
	 *
	 * @return void
	 */
	public function register_binding_source(): void {
		register_block_bindings_source(
			self::SOURCE,
			array(
				'label'              => __( 'Resume PDF', 'dsg-core' ),
				'get_value_callback' => array( self::class, 'url' ),
			)
		);
	}

	/**
	 * Add the field to Settings > General.
	 *
	 * @return void
	 */
	public function add_settings_field(): void {
		add_settings_field(
			self::OPTION,
			__( 'Resume', 'dsg-core' ),
			array( $this, 'render_field' ),
			'general',
			'default',
			array( 'label_for' => self::OPTION )
		);
	}

	/**
	 * A dropdown of the PDFs in the Media Library.
	 *
	 * @return void
	 */
	public function render_field(): void {
		$pdfs    = get_posts(
			array(
				'post_type'      => 'attachment',
				'post_mime_type' => 'application/pdf',
				'post_status'    => 'inherit',
				'posts_per_page' => 100,
				'orderby'        => 'date',
				'order'          => 'DESC',
			)
		);
		$current = (int) get_option( self::OPTION, 0 );

		printf( '<select id="%1$s" name="%1$s">', esc_attr( self::OPTION ) );
		printf( '<option value="0">%s</option>', esc_html__( '— None (hide the Resume button) —', 'dsg-core' ) );
		foreach ( $pdfs as $pdf ) {
			printf(
				'<option value="%d"%s>%s</option>',
				(int) $pdf->ID,
				selected( $current, $pdf->ID, false ),
				esc_html( sprintf( '%s (%s)', get_the_title( $pdf ), get_the_date( '', $pdf ) ) )
			);
		}
		echo '</select>';

		printf(
			'<p class="description">%s <a href="%s">%s</a></p>',
			esc_html__( 'The PDF the header’s Resume button opens. To use a new version,', 'dsg-core' ),
			esc_url( admin_url( 'media-new.php' ) ),
			esc_html__( 'upload it to the Media Library first.', 'dsg-core' )
		);

		printf(
			'<p class="description">%s <code>%s</code></p>',
			esc_html__( 'Permanent link, always the selected PDF:', 'dsg-core' ),
			esc_html( home_url( '/' . self::PATH ) )
		);
	}

	/**
	 * Keep the option only when it points at a PDF attachment.
	 *
	 * @param mixed $value Submitted value.
	 * @return int
	 */
	public static function sanitize( $value ): int {
		$id = absint( $value );

		return ( $id && 'application/pdf' === get_post_mime_type( $id ) ) ? $id : 0;
	}

	/**
	 * The /cv.pdf URL, or null when there's no resume.
	 *
	 * Also the bindings callback: null (not "") keeps the block's own value.
	 *
	 * @return string|null
	 */
	public static function url(): ?string {
		return self::attachment_url() ? home_url( '/' . self::PATH ) : null;
	}

	/**
	 * The current PDF's real Media Library URL, or null.
	 *
	 * @return string|null
	 */
	public static function attachment_url(): ?string {
		$id = (int) get_option( self::OPTION, 0 );
		if ( ! $id ) {
			return null;
		}

		$url = wp_get_attachment_url( $id );

		return $url ? $url : null;
	}

	/**
	 * Serve /cv.pdf. Hooked on parse_request, so no rewrite rule to flush.
	 *
	 * @param \WP $wp The current request.
	 * @return void
	 */
	public function serve( \WP $wp ): void {
		if ( self::PATH !== $wp->request || ! self::attachment_url() ) {
			return;
		}

		$file = get_attached_file( (int) get_option( self::OPTION ) );

		// Offloaded media: 302 so /cv.pdf stays the canonical address.
		if ( ! $file || ! is_readable( $file ) ) {
			wp_redirect( self::attachment_url(), 302 ); // phpcs:ignore WordPress.Security.SafeRedirect.wp_redirect_wp_redirect -- our own upload URL.
			exit;
		}

		$modified = (int) filemtime( $file );

		header( 'Content-Type: application/pdf' );
		header( sprintf( 'Content-Disposition: inline; filename="%s"', basename( $file ) ) );
		header( sprintf( 'Link: <%s>; rel="canonical"', self::url() ) );
		header( 'Cache-Control: public, max-age=' . self::MAX_AGE );
		header( 'Last-Modified: ' . gmdate( 'D, d M Y H:i:s', $modified ) . ' GMT' );

		$since = isset( $_SERVER['HTTP_IF_MODIFIED_SINCE'] ) ? strtotime( sanitize_text_field( wp_unslash( $_SERVER['HTTP_IF_MODIFIED_SINCE'] ) ) ) : false;
		if ( $since && $since >= $modified ) {
			status_header( 304 );
			exit;
		}

		status_header( 200 );
		header( 'Content-Length: ' . filesize( $file ) );

		$method = isset( $_SERVER['REQUEST_METHOD'] ) ? sanitize_key( wp_unslash( $_SERVER['REQUEST_METHOD'] ) ) : 'get';
		if ( 'head' !== $method ) {
			readfile( $file ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_readfile -- streaming a PDF.
		}
		exit;
	}

	/**
	 * Hide a resume-bound button when no resume is set.
	 *
	 * @param string $block_content The Button block's HTML.
	 * @param array  $block         The block's data.
	 * @return string
	 */
	public function hide_when_empty( string $block_content, array $block ): string {
		$source = $block['attrs']['metadata']['bindings']['url']['source'] ?? '';

		if ( self::SOURCE === $source && null === self::url() ) {
			return '';
		}

		return $block_content;
	}

	/**
	 * Drop a Buttons group left empty, so it doesn't leave a gap.
	 *
	 * @param string $block_content The Buttons block's HTML.
	 * @return string
	 */
	public function remove_empty_buttons_group( string $block_content ): string {
		return str_contains( $block_content, 'wp-block-button__link' ) ? $block_content : '';
	}
}
