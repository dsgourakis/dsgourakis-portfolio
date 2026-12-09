/**
 * Sort like Project::ORDERBY (menu_order, then newest); REST can only
 * sort by one field.
 *
 * @param {Object[]} projects
 * @param {number}   limit
 * @return {Object[]} A new, sorted and trimmed array.
 */
export function sortProjects( projects, limit ) {
	return [ ...projects ]
		.sort(
			( a, b ) =>
				( a.menu_order ?? 0 ) - ( b.menu_order ?? 0 ) ||
				new Date( b.date ) - new Date( a.date )
		)
		.slice( 0, limit );
}

/**
 * @param {number[]} termIds
 * @param {Object[]} terms   All Technology terms ({ id, name }).
 * @return {string[]} Names; unknown IDs are skipped.
 */
export function technologyNames( termIds = [], terms = [] ) {
	return termIds
		.map( ( id ) => terms.find( ( term ) => term.id === id )?.name )
		.filter( Boolean );
}

/**
 * Which edges of the filter bar have hidden chips. The 1px tolerance
 * absorbs fractional scroll positions when zoomed.
 *
 * @param {number} scrollLeft
 * @param {number} clientWidth
 * @param {number} scrollWidth
 * @return {{start: boolean, end: boolean}} Edges with more to see.
 */
export function hiddenEdges( scrollLeft, clientWidth, scrollWidth ) {
	return {
		start: scrollLeft > 1,
		end: scrollLeft + clientWidth < scrollWidth - 1,
	};
}

/**
 * scrollLeft that brings a chip fully into view, clear of the faded edges.
 *
 * @param {Object} bar
 * @param {number} bar.scrollLeft
 * @param {number} bar.clientWidth
 * @param {Object} chip
 * @param {number} chip.left       offsetLeft.
 * @param {number} chip.width
 * @param {number} fade            Width of each faded edge, in px.
 * @return {number} The scrollLeft to use.
 */
export function scrollToReveal( bar, chip, fade ) {
	const start = bar.scrollLeft + fade;
	const end = bar.scrollLeft + bar.clientWidth - fade;

	if ( chip.left < start ) {
		return Math.max( 0, chip.left - fade );
	}
	if ( chip.left + chip.width > end ) {
		return chip.left + chip.width + fade - bar.clientWidth;
	}
	return bar.scrollLeft;
}

/**
 * Arrow scroll step: the visible width minus both fades, so a half-hidden
 * chip lands fully in view. At least half the bar.
 *
 * @param {number} clientWidth
 * @param {number} fade
 * @return {number} Distance in px.
 */
export function arrowStep( clientWidth, fade ) {
	return Math.max( clientWidth - 2 * fade, clientWidth / 2 );
}
