/**
 * Light/dark toggle. Follows the system setting until the visitor picks one,
 * which is saved in localStorage. The initial scheme is set by an inline
 * <head> script in functions.php.
 */

// Must match DSG_THEME_SCHEME_KEY in functions.php.
const KEY = 'dsg-color-scheme';
const BUTTONS = '.color-scheme-toggle';
const root = document.documentElement;
const systemLight = window.matchMedia( '(prefers-color-scheme: light)' );

/**
 * @return {'light'|'dark'} The current scheme.
 */
function current() {
	return root.dataset.theme === 'light' ? 'light' : 'dark';
}

/**
 * @param {'light'|'dark'} scheme
 */
function apply( scheme ) {
	root.dataset.theme = scheme;
	document.querySelectorAll( BUTTONS ).forEach( ( button ) => {
		button.setAttribute( 'aria-pressed', String( scheme === 'dark' ) );
	} );
}

/**
 * @return {string|null} 'light', 'dark' or null.
 */
function saved() {
	try {
		return window.localStorage.getItem( KEY );
	} catch {
		return null;
	}
}

/**
 * @param {'light'|'dark'} scheme
 */
function save( scheme ) {
	try {
		window.localStorage.setItem( KEY, scheme );
	} catch {}
}

document.querySelectorAll( BUTTONS ).forEach( ( button ) => {
	button.hidden = false;
	button.addEventListener( 'click', () => {
		const next = current() === 'dark' ? 'light' : 'dark';
		apply( next );
		save( next );
	} );
} );

apply( current() );

systemLight.addEventListener( 'change', () => {
	if ( ! saved() ) {
		apply( systemLight.matches ? 'light' : 'dark' );
	}
} );

// Sync other tabs.
window.addEventListener( 'storage', ( event ) => {
	if ( event.key === KEY ) {
		apply( event.newValue === 'light' ? 'light' : 'dark' );
	}
} );
