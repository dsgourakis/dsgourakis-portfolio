<?php
/**
 * Next Project block. Always rendered as a featured card.
 *
 * @package DSG\Core
 */

use DSG\Core\PostTypes\Project;

$current_id = (int) ( $block->context['postId'] ?? get_the_ID() );
$next_id    = $current_id ? Project::next_after( $current_id ) : 0;
$next       = $next_id ? get_post( $next_id ) : null;

if ( ! $next ) {
	return;
}

$wrapper_attributes = get_block_wrapper_attributes(
	array( 'aria-label' => __( 'Next project', 'dsg-core' ) )
);
?>
<nav <?php echo wp_kses_data( $wrapper_attributes ); ?>>
	<?php
	echo Project::render_card( $next, true ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	?>
</nav>
