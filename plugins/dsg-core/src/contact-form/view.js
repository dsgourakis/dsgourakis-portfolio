/**
 * Progressive enhancement for the contact form: client-side validation and
 * REST submission. Without it, the form still posts to admin-post.php.
 */
import {
	store,
	getContext,
	getElement,
	withSyncEvent,
} from '@wordpress/interactivity';

import { validate, allFields, firstInvalid, FIELDS } from './utils.js';

const { state } = store( 'dsg/contact-form', {
	actions: {
		/**
		 * A generator so the Interactivity API keeps context across `yield`;
		 * withSyncEvent so preventDefault() runs before native submission.
		 *
		 * @param {SubmitEvent} event
		 */
		submit: withSyncEvent( function* ( event ) {
			event.preventDefault();

			const context = getContext();
			const form = event.currentTarget;

			if ( context.isSending ) {
				return;
			}

			const data = Object.fromEntries( new FormData( form ) );

			const errors = validate( data, state.messages );
			if ( firstInvalid( errors ) ) {
				showErrors( context, form, errors, state.messages.checkFields );
				return;
			}

			setStatus( context, state.messages.sending );
			context.isSending = true;

			try {
				const response = yield fetch( state.endpoint, {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify( data ),
				} );
				const body = yield response.json().catch( () => ( {} ) );

				if ( response.ok ) {
					form.reset();
					showErrors( context, form, {} );
					setStatus( context, context.successMessage, 'sent' );
				} else if ( body.data?.fields ) {
					showErrors( context, form, body.data.fields, body.message );
				} else {
					setStatus(
						context,
						body.message || state.messages.failed,
						'error'
					);
				}
			} catch {
				setStatus( context, state.messages.failed, 'error' );
			} finally {
				context.isSending = false;
			}
		} ),

		/**
		 * @param {InputEvent} event
		 */
		clearError( event ) {
			const context = getContext();
			const key = event.target.name;

			if ( FIELDS.includes( key ) && context.errors[ key ] ) {
				context.errors[ key ] = '';
				context.invalid[ key ] = false;
			}
		},
	},

	callbacks: {
		/** Native validation bubbles don't reach every screen reader; use ours. */
		init() {
			getElement().ref.noValidate = true;
		},
	},
} );

/**
 * @param {Object}                 context
 * @param {HTMLFormElement}        form
 * @param {Object<string, string>} errors
 * @param {string}                 [text]  Status line text.
 */
function showErrors( context, form, errors, text = '' ) {
	const all = allFields( errors );
	context.errors = all;
	context.invalid = Object.fromEntries(
		Object.entries( all ).map( ( [ key, value ] ) => [ key, !! value ] )
	);

	const first = firstInvalid( all );
	setStatus( context, text, first ? 'error' : undefined );

	if ( first ) {
		form.elements.namedItem( first )?.focus();
	}
}

/**
 * @param {Object} context
 * @param {string} text
 * @param {string} [kind]  'sent', 'error', or neutral.
 */
function setStatus( context, text, kind ) {
	context.statusText = text;
	context.isSent = 'sent' === kind;
	context.isError = 'error' === kind;
}
