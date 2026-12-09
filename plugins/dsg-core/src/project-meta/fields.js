/** Display order. Keys match Project::META. */
import { __ } from '@wordpress/i18n';

export const FIELDS = [
	{ key: 'dsg_agency', label: __( 'Agency', 'dsg-core' ) },
	{ key: 'dsg_year', label: __( 'Year', 'dsg-core' ) },
	{ key: 'dsg_role', label: __( 'Role', 'dsg-core' ) },
	{
		key: 'dsg_live_url',
		label: __( 'Live site', 'dsg-core' ),
		type: 'url',
	},
];

/**
 * @param {Object} meta
 * @return {Array<Object>} Non-empty fields with their value.
 */
export function filledFields( meta = {} ) {
	return FIELDS.map( ( field ) => ( {
		...field,
		value: String( meta?.[ field.key ] ?? '' ).trim(),
	} ) ).filter( ( field ) => field.value !== '' );
}

/**
 * "https://www.example.com/" → "example.com". Mirrors render.php.
 *
 * @param {string} url
 * @return {string} Short address.
 */
export function displayUrl( url ) {
	return String( url )
		.replace( /^https?:\/\//i, '' )
		.replace( /^www\./i, '' )
		.replace( /\/$/, '' );
}
