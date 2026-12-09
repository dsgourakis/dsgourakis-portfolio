<?php
/**
 * Section Header block.
 *
 * @package DSG\Core
 */

$section_heading = $attributes['heading'] ?? '';
$aside           = $attributes['aside'] ?? '';

if ( '' === $section_heading && '' === $aside ) {
	return;
}

$wrapper_attributes = get_block_wrapper_attributes();
?>
<div <?php echo wp_kses_data( $wrapper_attributes ); ?>>
	<?php if ( $section_heading ) : ?>
		<h2 class="wp-block-dsg-section-header__heading"><?php echo wp_kses_post( $section_heading ); ?></h2>
	<?php endif; ?>
	<?php if ( $aside ) : ?>
		<p class="wp-block-dsg-section-header__aside"><?php echo wp_kses_post( $aside ); ?></p>
	<?php endif; ?>
</div>
