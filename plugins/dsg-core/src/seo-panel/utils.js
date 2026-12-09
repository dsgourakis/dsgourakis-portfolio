/** Matches Seo\Fields. */
export const KEYS = {
	title: 'dsg_seo_title',
	description: 'dsg_seo_description',
	image: 'dsg_seo_image',
	noindex: 'dsg_seo_noindex',
};

export const LIMITS = { title: 60, description: 155 };

export const POST_TYPES = [ 'page', 'dsg_project' ];

/**
 * @param {string} text
 * @return {string} Plain text on one line.
 */
export function plainText( text ) {
	return String( text ?? '' )
		.replace( /<[^>]*>/g, ' ' )
		.replace( /\s+/g, ' ' )
		.trim();
}

/**
 * First non-empty candidate; same order as Seo\Context.
 *
 * @param {...string} candidates
 * @return {string} The fallback, or "".
 */
export function fallback( ...candidates ) {
	return candidates.map( plainText ).find( ( text ) => text !== '' ) ?? '';
}

/**
 * @param {string} text
 * @param {number} limit
 * @return {{count: number, tooLong: boolean}} Count and verdict.
 */
export function lengthStatus( text, limit ) {
	const count = [ ...plainText( text ) ].length;

	return { count, tooLong: count > limit };
}
