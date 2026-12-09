export const FIELDS = [ 'name', 'email', 'message' ];

// Loose check, like is_email().
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Client-side mirror of ContactForm::validate(); the server has the final say.
 *
 * @param {Object<string, string>} values
 * @param {Object<string, string>} messages From ContactForm::messages().
 * @return {Object<string, string>} Errors keyed by field.
 */
export function validate( values, messages ) {
	const errors = {};
	const value = ( key ) => ( values[ key ] ?? '' ).trim();

	if ( ! value( 'name' ) ) {
		errors.name = messages.nameRequired;
	}

	if ( ! value( 'email' ) ) {
		errors.email = messages.emailRequired;
	} else if ( ! EMAIL.test( value( 'email' ) ) ) {
		errors.email = messages.emailInvalid;
	}

	if ( ! value( 'message' ) ) {
		errors.message = messages.messageRequired;
	}

	return errors;
}

/**
 * @param {Object<string, string>} errors
 * @return {Object<string, string>} One entry per field, '' when valid.
 */
export function allFields( errors = {} ) {
	return Object.fromEntries(
		FIELDS.map( ( key ) => [ key, errors[ key ] ?? '' ] )
	);
}

/**
 * @param {Object<string, string>} errors
 * @return {string|undefined} First invalid field in form order.
 */
export function firstInvalid( errors ) {
	return FIELDS.find( ( key ) => errors[ key ] );
}
