export const EMPTY_IMAGE = { imageId: undefined, imageUrl: '', imageAlt: '' };

/**
 * Media Library selection → block attributes, preferring the "large" size.
 *
 * @param {Object} media
 * @return {Object} imageId, imageUrl and imageAlt.
 */
export function imageAttributesFromMedia( media ) {
	return {
		imageId: media.id,
		imageUrl: media.sizes?.large?.url ?? media.url,
		imageAlt: media.alt ?? '',
	};
}
