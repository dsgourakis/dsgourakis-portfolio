/** Immutable list helpers: setAttributes needs a new array to notice a change. */

/**
 * @param {string[]} items
 * @param {string}   value
 * @return {string[]} Unchanged if empty or already present.
 */
export function addItem( items, value ) {
	const item = value.trim();

	if ( ! item || items.includes( item ) ) {
		return items;
	}

	return [ ...items, item ];
}

/**
 * @param {string[]} items
 * @param {number}   index
 * @param {string}   value
 * @return {string[]} New list.
 */
export function updateItem( items, index, value ) {
	return items.map( ( item, i ) => ( i === index ? value : item ) );
}

/**
 * @param {string[]} items
 * @param {number}   index
 * @return {string[]} New list.
 */
export function removeItem( items, index ) {
	return items.filter( ( _, i ) => i !== index );
}

/**
 * @param {string[]} items
 * @param {number}   from
 * @param {number}   to
 * @return {string[]} Unchanged if out of range.
 */
export function moveItem( items, from, to ) {
	if ( from < 0 || to < 0 || from >= items.length || to >= items.length ) {
		return items;
	}

	const next = [ ...items ];
	const [ item ] = next.splice( from, 1 );
	next.splice( to, 0, item );

	return next;
}

/**
 * @param {string[]} items
 * @return {string[]} Trimmed, non-empty items.
 */
export function cleanItems( items ) {
	return items.map( ( item ) => item.trim() ).filter( Boolean );
}
