<?php
/**
 * Tech Stack block.
 *
 * @package DSG\Core
 */

use DSG\Core\PostTypes\Project;

$stack_label = $attributes['label'] ?? '';
$items       = (array) ( $attributes['items'] ?? array() );

// Pull from the Project's Technology terms.
if ( ! empty( $attributes['fromProject'] ) ) {
	$project_id = (int) ( $block->context['postId'] ?? get_the_ID() );
	$terms      = $project_id ? wp_get_post_terms( $project_id, Project::TAXONOMY, array( 'fields' => 'names' ) ) : array();
	$items      = is_wp_error( $terms ) ? array() : $terms;
}

$items = array_filter( array_map( 'trim', $items ) );

if ( ! $items ) {
	return;
}

// Unique per instance.
$label_id = wp_unique_id( 'dsg-tech-stack-' );

$wrapper_attributes = get_block_wrapper_attributes();
?>
<div <?php echo wp_kses_data( $wrapper_attributes ); ?>>
	<?php if ( $stack_label ) : ?>
		<p class="wp-block-dsg-tech-stack__label" id="<?php echo esc_attr( $label_id ); ?>"><?php echo wp_kses_post( $stack_label ); ?></p>
		<ul class="wp-block-dsg-tech-stack__list" aria-labelledby="<?php echo esc_attr( $label_id ); ?>">
	<?php else : ?>
		<ul class="wp-block-dsg-tech-stack__list">
	<?php endif; ?>
		<?php foreach ( $items as $item ) : ?>
			<li><?php echo esc_html( $item ); ?></li>
		<?php endforeach; ?>
	</ul>
</div>
