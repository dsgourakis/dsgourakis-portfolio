<?php
/**
 * Tests for the Resume link setting and its block binding.
 *
 * @package DSG\Core
 */

use DSG\Core\Settings\ResumeLink;

/** Resume setting and block binding. */
class Test_Resume_Link extends WP_UnitTestCase {

	private const MARKUP = '<!-- wp:buttons --><div class="wp-block-buttons"><!-- wp:button {"metadata":{"bindings":{"url":{"source":"dsg-core/resume"}}}} --><div class="wp-block-button"><a class="wp-block-button__link wp-element-button" target="_blank" rel="noreferrer noopener">Resume</a></div><!-- /wp:button --></div><!-- /wp:buttons -->';

	/**
	 * Create an attachment.
	 *
	 * @param string $mime_type MIME type.
	 * @param string $file      File name.
	 * @return int Attachment ID.
	 */
	private function attachment( string $mime_type, string $file ): int {
		return self::factory()->attachment->create(
			array(
				'post_mime_type' => $mime_type,
				'file'           => $file,
			)
		);
	}

	public function test_sanitize_only_keeps_pdfs() {
		$pdf   = $this->attachment( 'application/pdf', 'resume.pdf' );
		$image = $this->attachment( 'image/jpeg', 'photo.jpg' );

		$this->assertSame( $pdf, ResumeLink::sanitize( (string) $pdf ) );
		$this->assertSame( 0, ResumeLink::sanitize( $image ) );
		$this->assertSame( 0, ResumeLink::sanitize( 'nonsense' ) );
	}

	public function test_bound_button_links_to_the_resume() {
		$pdf = $this->attachment( 'application/pdf', 'resume.pdf' );
		update_option( ResumeLink::OPTION, $pdf );

		$html = do_blocks( self::MARKUP );

		// The permanent URL, not the per-upload one.
		$this->assertStringContainsString( 'href="' . home_url( '/cv.pdf' ) . '"', $html );
		$this->assertStringNotContainsString( wp_get_attachment_url( $pdf ), $html );
	}

	public function test_url_is_null_without_a_resume() {
		delete_option( ResumeLink::OPTION );

		$this->assertNull( ResumeLink::url() );
	}

	/** Serving the PDF calls exit, so only the pass-through cases are testable. */
	public function test_serve_ignores_other_paths() {
		$pdf = $this->attachment( 'application/pdf', 'resume.pdf' );
		update_option( ResumeLink::OPTION, $pdf );

		$wp          = new WP();
		$wp->request = 'about';
		( new ResumeLink() )->serve( $wp );

		$this->assertSame( 'about', $wp->request );
	}

	public function test_serve_falls_through_to_404_without_a_resume() {
		delete_option( ResumeLink::OPTION );

		$wp          = new WP();
		$wp->request = ResumeLink::PATH;
		( new ResumeLink() )->serve( $wp );

		$this->assertSame( ResumeLink::PATH, $wp->request );
	}

	public function test_bound_button_is_hidden_without_a_resume() {
		delete_option( ResumeLink::OPTION );

		$this->assertSame( '', trim( do_blocks( self::MARKUP ) ) );
	}

	public function test_unbound_buttons_are_left_alone() {
		delete_option( ResumeLink::OPTION );

		$html = do_blocks( '<!-- wp:buttons --><div class="wp-block-buttons"><!-- wp:button --><div class="wp-block-button"><a class="wp-block-button__link wp-element-button" href="/contact/">Contact</a></div><!-- /wp:button --></div><!-- /wp:buttons -->' );

		$this->assertStringContainsString( 'href="/contact/"', $html );
	}
}
