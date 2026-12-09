/**
 * Client-side navigation and the sliding menu pill, on top of the
 * Interactivity API router. Falls back to a full load on any error.
 */
import {
	decodeCloudflareEmail,
	isCurrentPath,
	isRoutableLink,
	shouldHandleClick,
} from './utils.js';

// "nav." because the Navigation block copies its class onto the inner <ul> too.
const PILL_NAV = 'nav.dsg-pill-nav';
const REGION = 'main[data-wp-router-region]';

// Lets a slow, superseded navigation be ignored when it finishes.
let latestHref = '';

async function router() {
	const { actions } = await import( '@wordpress/interactivity-router' );
	return actions;
}

function markCurrentLinks( pagePath ) {
	document
		.querySelectorAll(
			'.wp-block-navigation-item > a[href], .site-menu__item > a[href]'
		)
		.forEach( ( link ) => {
			const url = new URL( link.href, window.location.href );
			const current =
				url.origin === window.location.origin &&
				isCurrentPath( url.pathname, pagePath );

			link.parentElement.classList.toggle( 'current-menu-item', current );
			if ( current ) {
				link.setAttribute( 'aria-current', 'page' );
			} else {
				link.removeAttribute( 'aria-current' );
			}
		} );
}

/**
 * Move a menu's pill under a link, or hide it.
 *
 * @param {HTMLElement}      nav
 * @param {HTMLElement|null} link
 * @param {boolean}          animate False to jump without sliding.
 */
function movePill( nav, link, animate = true ) {
	const pill = nav.querySelector( '.dsg-nav-pill' );
	if ( ! pill ) {
		return;
	}

	if ( ! link ) {
		pill.classList.remove( 'is-visible' );
		return;
	}

	// Positioned inside the bar's border, so offset by clientLeft/Top.
	const bar = pill.parentElement;
	const box = bar.getBoundingClientRect();
	const target = link.getBoundingClientRect();
	const x = target.left - box.left - bar.clientLeft;
	const y = target.top - box.top - bar.clientTop;

	pill.classList.toggle( 'is-animated', animate );
	pill.style.setProperty( '--pill-x', `${ x }px` );
	pill.style.setProperty( '--pill-y', `${ y }px` );
	pill.style.setProperty( '--pill-w', `${ target.width }px` );
	pill.style.setProperty( '--pill-h', `${ target.height }px` );
	pill.classList.add( 'is-visible' );
}

function placePills( animate ) {
	document.querySelectorAll( PILL_NAV ).forEach( ( nav ) => {
		movePill( nav, nav.querySelector( 'a[aria-current="page"]' ), animate );
	} );
}

const PROTECTED_EMAIL_LINK = 'a[href^="/cdn-cgi/l/email-protection#"]';

/**
 * Decode Cloudflare-obfuscated emails, which its script only does on load.
 * Changes text and attributes only: the router loses track of new elements.
 *
 * @param {HTMLElement} root
 */
function restoreEmails( root ) {
	root.querySelectorAll( '[data-cfemail]' ).forEach( ( element ) => {
		const email = decodeCloudflareEmail(
			element.getAttribute( 'data-cfemail' )
		);
		const text = [ ...element.childNodes ].find(
			( node ) => node.nodeType === window.Node.TEXT_NODE
		);
		if ( email && text ) {
			text.data = email;
			element.removeAttribute( 'data-cfemail' );
		}
	} );

	root.querySelectorAll( PROTECTED_EMAIL_LINK ).forEach( ( link ) => {
		const email = decodeCloudflareEmail(
			link.getAttribute( 'href' ).split( '#' )[ 1 ]
		);
		if ( email ) {
			link.setAttribute( 'href', `mailto:${ email }` );
		}
	} );
}

/**
 * Update per-page admin bar links (see ClientNavigation::admin_bar_links()).
 *
 * @param {HTMLElement} main
 */
function syncAdminBar( main ) {
	const root = document.getElementById( 'wp-admin-bar-root-default' );
	const json = main.getAttribute( 'data-dsg-admin-bar' );
	if ( ! root || ! json ) {
		return;
	}

	let links;
	try {
		links = JSON.parse( json );
	} catch {
		return;
	}

	Object.entries( links ).forEach( ( [ id, link ] ) => {
		let item = document.getElementById( `wp-admin-bar-${ id }` );

		if ( ! item && link ) {
			item = document.createElement( 'li' );
			item.id = `wp-admin-bar-${ id }`;
			item.innerHTML = '<a class="ab-item"></a>';
			root.append( item );
		}
		if ( ! item ) {
			return;
		}

		item.hidden = ! link;
		const anchor = item.querySelector( ':scope > a' );
		if ( link && anchor ) {
			anchor.href = link.href;
			anchor.textContent = link.title;
		}
	} );
}

function afterSwap( main ) {
	restoreEmails( main );
	syncAdminBar( main );
}

function closeMobileMenu() {
	document.querySelector( 'dialog.site-menu[open]' )?.close();
}

function focusNewContent( main ) {
	const target = main.querySelector( 'h1' ) || main;

	if ( ! target.hasAttribute( 'tabindex' ) ) {
		target.setAttribute( 'tabindex', '-1' );
		target.addEventListener(
			'blur',
			() => target.removeAttribute( 'tabindex' ),
			{ once: true }
		);
	}

	target.focus( { preventScroll: true } );
}

/**
 * Refocus the chosen filter chip, which was replaced along with <main>.
 *
 * @param {HTMLElement} main
 * @param {string}      href The chip's href attribute.
 * @return {boolean} Whether the chip was found.
 */
function focusFilter( main, href ) {
	const chip = [ ...main.querySelectorAll( 'a[data-dsg-filter]' ) ].find(
		( link ) => link.getAttribute( 'href' ) === href
	);

	chip?.focus( { preventScroll: true } );
	return Boolean( chip );
}

function playEntrance( element ) {
	if ( ! element ) {
		return;
	}
	element.classList.remove( 'is-entering' );
	// Force a reflow so the animation restarts.
	void element.offsetWidth; // eslint-disable-line no-void
	element.classList.add( 'is-entering' );
}

/**
 * @param {string} href
 * @param {string} [filterHref] For filter chips: the chip's href attribute.
 */
async function navigate( href, filterHref = '' ) {
	const main = document.querySelector( REGION );
	if ( ! main ) {
		window.location.assign( href );
		return;
	}

	latestHref = href;
	main.setAttribute( 'aria-busy', 'true' );

	try {
		await ( await router() ).navigate( href );
	} catch {
		window.location.assign( href );
		return;
	} finally {
		main.removeAttribute( 'aria-busy' );
	}

	if ( latestHref !== href ) {
		return;
	}

	afterSwap( main );
	markCurrentLinks( window.location.pathname );
	placePills( true );
	closeMobileMenu();

	// Filtering keeps scroll position and only animates the cards.
	if ( filterHref && focusFilter( main, filterHref ) ) {
		playEntrance(
			main.querySelector( '.wp-block-dsg-project-grid__items' )
		);
		return;
	}

	// The router handles #hash scrolling itself.
	if ( ! new URL( href, window.location.href ).hash ) {
		window.scrollTo( { top: 0, behavior: 'instant' } );
	}

	focusNewContent( main );
	playEntrance( main );
}

document.addEventListener( 'click', ( event ) => {
	const link = event.target.closest?.( 'a' );
	if ( ! shouldHandleClick( event, link ) ) {
		return;
	}

	event.preventDefault();

	if ( link.closest( '.site-menu' ) ) {
		closeMobileMenu();
	}

	// Slide the pill immediately, not after the fetch.
	const nav = link.closest( PILL_NAV );
	if ( nav ) {
		movePill( nav, link, true );
	}

	navigate(
		link.href,
		link.hasAttribute( 'data-dsg-filter' )
			? link.getAttribute( 'href' )
			: ''
	);
} );

const prefetch = async ( event ) => {
	const link = event.target.closest?.( 'a' );
	if ( isRoutableLink( link ) ) {
		( await router() ).prefetch( link.href );
	}
};
document.addEventListener( 'pointerover', prefetch );
document.addEventListener( 'focusin', prefetch );

window.addEventListener( 'popstate', () => {
	markCurrentLinks( window.location.pathname );
	placePills( true );
} );

// Back/forward swaps happen on the router's schedule, so observe <main>.
const region = document.querySelector( REGION );
if ( region ) {
	let pending = false;
	new window.MutationObserver( () => {
		if ( pending ) {
			return;
		}
		pending = true;
		window.requestAnimationFrame( () => {
			pending = false;
			afterSwap( region );
		} );
	} ).observe( region, {
		childList: true,
		subtree: true,
		attributes: true,
		attributeFilter: [ 'data-dsg-admin-bar' ],
	} );
}

// Re-measure once webfonts change link widths, and on resize.
placePills( false );
document.fonts?.ready.then( () => placePills( false ) );
const resizeObserver = new window.ResizeObserver( () => placePills( false ) );
document
	.querySelectorAll( `${ PILL_NAV } .wp-block-navigation__container` )
	.forEach( ( list ) => resizeObserver.observe( list ) );
