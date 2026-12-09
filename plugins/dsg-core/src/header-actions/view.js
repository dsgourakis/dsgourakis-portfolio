/**
 * Mobile menu dialog: fallback for browsers without invoker commands, and
 * auto-close when the viewport grows past the breakpoint.
 */

const menu = document.getElementById( 'site-menu' );

if ( menu ) {
	if ( ! ( 'command' in window.HTMLButtonElement.prototype ) ) {
		document
			.querySelectorAll( '[commandfor="site-menu"]' )
			.forEach( ( button ) => {
				button.addEventListener( 'click', () => {
					if ( button.getAttribute( 'command' ) === 'close' ) {
						menu.close();
					} else {
						menu.showModal();
					}
				} );
			} );
	}

	const wide = window.matchMedia( '(min-width: 782px)' );
	wide.addEventListener( 'change', () => {
		if ( wide.matches && menu.open ) {
			menu.close();
		}
	} );
}
