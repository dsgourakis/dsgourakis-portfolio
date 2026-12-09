/**
 * Parse comma-separated text into unique, trimmed names.
 *
 * @param {string} value
 * @return {string[]} Technology names.
 */
export function parseTechnologies( value ) {
	const names = value
		.split( ',' )
		.map( ( name ) => name.trim() )
		.filter( ( name ) => name.length > 0 );

	return [ ...new Set( names ) ];
}

/**
 * @param {string[]} technologies
 * @return {string} Comma-separated text.
 */
export function formatTechnologies( technologies ) {
	return technologies.join( ', ' );
}
