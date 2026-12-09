/**
 * Filter bar: edge fades, arrow scrolling, and keeping the scroll position
 * across client-side navigation (which replaces the whole bar).
 */
import { store, getElement } from '@wordpress/interactivity';

import { hiddenEdges, scrollToReveal, arrowStep } from './utils.js';

// Carried over to the next page's bar.
let lastScrollLeft = 0;

/**
 * @param {HTMLElement} list
 */
function updateFades( list ) {
	const edges = hiddenEdges(
		list.scrollLeft,
		list.clientWidth,
		list.scrollWidth
	);
	list.classList.toggle( 'has-more-start', edges.start );
	list.classList.toggle( 'has-more-end', edges.end );
}

/**
 * Fade width, from the bar's scroll-padding.
 *
 * @param {HTMLElement} list
 * @return {number} Pixels.
 */
function fadeWidth( list ) {
	return parseFloat( window.getComputedStyle( list ).scrollPaddingLeft ) || 0;
}

/**
 * @param {number} direction -1 or 1.
 */
function scrollByArrow( direction ) {
	const { ref: arrow } = getElement();
	const list = arrow.parentElement.querySelector( 'ul' );
	const reduceMotion = window.matchMedia(
		'(prefers-reduced-motion: reduce)'
	).matches;

	list.scrollBy( {
		left: direction * arrowStep( list.clientWidth, fadeWidth( list ) ),
		behavior: reduceMotion ? 'auto' : 'smooth',
	} );
}

store( 'dsg/project-grid', {
	actions: {
		scrollPrev() {
			scrollByArrow( -1 );
		},

		scrollNext() {
			scrollByArrow( 1 );
		},
	},

	callbacks: {
		/**
		 * @return {Function} Cleanup.
		 */
		initFilter() {
			const { ref: list } = getElement();
			const fade = fadeWidth( list );
			const current = list.querySelector( '[aria-current="true"]' );

			list.scrollLeft = lastScrollLeft;
			if ( current ) {
				list.scrollLeft = scrollToReveal(
					list,
					{ left: current.offsetLeft, width: current.offsetWidth },
					fade
				);
			}
			lastScrollLeft = list.scrollLeft;
			updateFades( list );

			const observer = new window.ResizeObserver( () =>
				updateFades( list )
			);
			observer.observe( list );
			[ ...list.children ].forEach( ( chip ) =>
				observer.observe( chip )
			);

			return () => observer.disconnect();
		},

		onScroll() {
			const { ref: list } = getElement();
			lastScrollLeft = list.scrollLeft;
			updateFades( list );
		},
	},
} );
