/**
 * Exact match for "/", prefix match otherwise.
 * Mirrors ClientNavigation::is_current_path().
 *
 * @param {string} linkPath
 * @param {string} pagePath
 * @return {boolean} Whether the link is current.
 */
export function isCurrentPath( linkPath, pagePath ) {
	const withSlash = ( path ) =>
		path.endsWith( '/' ) ? path : `${ path }/`;
	const link = withSlash( linkPath );
	const page = withSlash( pagePath );

	if ( link === '/' ) {
		return page === '/';
	}

	return page.startsWith( link );
}

/**
 * @param {Object}                 event
 * @param {HTMLAnchorElement|null} link
 * @param {Location}               [location]
 * @return {boolean} Whether the router should handle the click.
 */
export function shouldHandleClick( event, link, location = window.location ) {
	if (
		event.defaultPrevented ||
		event.button !== 0 ||
		event.metaKey ||
		event.ctrlKey ||
		event.shiftKey ||
		event.altKey
	) {
		return false;
	}

	return isRoutableLink( link, location );
}

/**
 * @param {HTMLAnchorElement|null} link
 * @param {Location}               [location]
 * @return {boolean} Whether the link is an internal page the router can show.
 */
export function isRoutableLink( link, location = window.location ) {
	if ( ! link || ! link.href ) {
		return false;
	}

	const href = link.getAttribute( 'href' ) || '';
	const url = new URL( link.href, location.href );

	return (
		( ! link.target || link.target === '_self' ) &&
		! link.hasAttribute( 'download' ) &&
		url.origin === location.origin &&
		! url.pathname.startsWith( '/wp-admin' ) &&
		! url.pathname.startsWith( '/wp-login.php' ) &&
		! url.pathname.startsWith( '/cdn-cgi/' ) &&
		! url.searchParams.has( '_wpnonce' ) &&
		! href.startsWith( '#' ) &&
		! isSamePageAnchor( url, location ) &&
		! /\.(pdf|zip|jpe?g|png|gif|webp|avif|svg|mp4|mp3|docx?|xlsx?)$/i.test(
			url.pathname
		)
	);
}

function isSamePageAnchor( url, location ) {
	return (
		url.hash !== '' &&
		url.pathname === location.pathname &&
		url.search === location.search
	);
}

/**
 * Decode a Cloudflare Email Obfuscation code: the first byte is an XOR key
 * for the remaining UTF-8 bytes.
 *
 * @param {string} hex data-cfemail value, or the link's #hash.
 * @return {string} The address, or '' if invalid.
 */
export function decodeCloudflareEmail( hex ) {
	if ( ! /^(?:[0-9a-f]{2}){2,}$/i.test( hex ) ) {
		return '';
	}

	const key = parseInt( hex.slice( 0, 2 ), 16 );
	let encoded = '';
	for ( let i = 2; i < hex.length; i += 2 ) {
		// eslint-disable-next-line no-bitwise
		const byte = parseInt( hex.slice( i, i + 2 ), 16 ) ^ key;
		encoded += `%${ byte.toString( 16 ).padStart( 2, '0' ) }`;
	}

	try {
		// Throws on invalid UTF-8.
		return decodeURIComponent( encoded );
	} catch {
		return '';
	}
}
