<?php
/**
 * Stat block.
 *
 * The pre-title is always printed, even empty, as the anchor for the CSS counter.
 *
 * @package DSG\Core
 */

$pretitle    = $attributes['pretitle'] ?? '';
$stat_title  = $attributes['title'] ?? '';
$description = $attributes['description'] ?? '';

$wrapper_attributes = get_block_wrapper_attributes();
?>
<div <?php echo wp_kses_data( $wrapper_attributes ); ?>>
	<p class="wp-block-dsg-stat__pretitle"><?php echo wp_kses_post( $pretitle ); ?></p>
	<h3 class="wp-block-dsg-stat__title"><?php echo wp_kses_post( $stat_title ); ?></h3>
	<?php if ( $description ) : ?>
		<p class="wp-block-dsg-stat__description"><?php echo wp_kses_post( $description ); ?></p>
	<?php endif; ?>
</div>
