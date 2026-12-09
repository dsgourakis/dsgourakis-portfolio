<?php
/**
 * Project Grid block.
 *
 * With showFilter, technology chips link to ?tech=<slug>, so filtering
 * works without JS; client navigation swaps results in place when it can.
 *
 * @package DSG\Core
 */

use DSG\Core\PostTypes\Project;

$show_filter     = ! empty( $attributes['showFilter'] );
$number_of_items = max( 1, min( 12, (int) ( $attributes['numberOfItems'] ?? 3 ) ) );
$technology      = (int) ( $attributes['technology'] ?? 0 );

$filter_terms = array();
$active_term  = null;

if ( $show_filter ) {
	$filter_terms = get_terms(
		array(
			'taxonomy'   => Project::TAXONOMY,
			'hide_empty' => true,
			'orderby'    => 'name',
		)
	);
	$filter_terms = is_wp_error( $filter_terms ) ? array() : $filter_terms;

	// phpcs:ignore WordPress.Security.NonceVerification.Recommended
	$requested = isset( $_GET['tech'] ) ? sanitize_title( wp_unslash( $_GET['tech'] ) ) : '';
	foreach ( $filter_terms as $tech_term ) {
		if ( $tech_term->slug === $requested ) {
			$active_term = $tech_term;
			$technology  = $tech_term->term_id;
		}
	}
}

$query_args = array(
	'post_type'           => Project::POST_TYPE,
	'post_status'         => 'publish',
	'posts_per_page'      => $show_filter ? 100 : $number_of_items,
	'orderby'             => Project::ORDERBY,
	'ignore_sticky_posts' => true,
	'no_found_rows'       => true,
);

if ( $technology ) {
	// phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_tax_query -- Small, filtered list of Projects.
	$query_args['tax_query'] = array(
		array(
			'taxonomy' => Project::TAXONOMY,
			'field'    => 'term_id',
			'terms'    => $technology,
		),
	);
}

$projects = get_posts( $query_args );

if ( ! $projects ) {
	return;
}

$cards = '';

foreach ( $projects as $index => $project ) {
	// The first card is usually the LCP element.
	$cards .= Project::render_card( $project, null, 0 === $index );
}

if ( ! $show_filter ) {
	$wrapper_attributes = get_block_wrapper_attributes();
	?>
	<div <?php echo wp_kses_data( $wrapper_attributes ); ?>>
		<?php
		echo $cards; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
		?>
	</div>
	<?php
	return;
}

$base_url = remove_query_arg( 'tech' );

$chips = array(
	array(
		'label'   => __( 'All', 'dsg-core' ),
		'url'     => $base_url,
		'current' => null === $active_term,
	),
);

foreach ( $filter_terms as $tech_term ) {
	$chips[] = array(
		'label'   => $tech_term->name,
		'url'     => add_query_arg( 'tech', $tech_term->slug, $base_url ),
		'current' => $active_term && $active_term->term_id === $tech_term->term_id,
	);
}

$count       = count( $projects );
$status_text = $active_term
	? sprintf(
		/* translators: 1: number of projects, 2: technology name. */
		_n( '%1$d project built with %2$s', '%1$d projects built with %2$s', $count, 'dsg-core' ),
		$count,
		$active_term->name
	)
	: sprintf(
		/* translators: %d: number of projects. */
		_n( '%d project', '%d projects', $count, 'dsg-core' ),
		$count
	);

$wrapper_attributes = get_block_wrapper_attributes( array( 'class' => 'has-filter' ) );
?>
<div <?php echo wp_kses_data( $wrapper_attributes ); ?>>
	<div class="wp-block-dsg-project-grid__toolbar">
		<nav class="wp-block-dsg-project-grid__filter" aria-label="<?php esc_attr_e( 'Filter projects by technology', 'dsg-core' ); ?>" data-wp-interactive="dsg/project-grid">
			<ul data-wp-init="callbacks.initFilter" data-wp-on--scroll="callbacks.onScroll">
				<?php foreach ( $chips as $chip ) : ?>
					<li>
						<a href="<?php echo esc_url( $chip['url'] ); ?>" data-dsg-filter<?php echo $chip['current'] ? ' aria-current="true"' : ''; ?>><?php echo esc_html( $chip['label'] ); ?></a>
					</li>
				<?php endforeach; ?>
			</ul>
			<?php
			/*
			 * Mouse-only scroll arrows. <div>s, not buttons: a click focuses a
			 * button even with tabindex="-1", and focus inside aria-hidden is invalid.
			 */
			$arrows = array(
				'prev' => 'm15 18-6-6 6-6',
				'next' => 'm9 18 6-6-6-6',
			);
			foreach ( $arrows as $direction => $chevron ) :
				?>
				<div class="wp-block-dsg-project-grid__arrow is-<?php echo esc_attr( $direction ); ?>" aria-hidden="true" data-wp-on--click="actions.scroll<?php echo esc_attr( ucfirst( $direction ) ); ?>">
					<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path d="<?php echo esc_attr( $chevron ); ?>"/></svg>
				</div>
			<?php endforeach; ?>
		</nav>
		<p class="wp-block-dsg-project-grid__status" role="status">// <?php echo esc_html( $status_text ); ?></p>
	</div>

	<div class="wp-block-dsg-project-grid__items">
		<?php
		echo $cards; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
		?>
	</div>
</div>
