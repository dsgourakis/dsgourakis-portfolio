import { __ } from '@wordpress/i18n';
import { MediaUpload, MediaUploadCheck } from '@wordpress/block-editor';
import { Button } from '@wordpress/components';

import { EMPTY_IMAGE, imageAttributesFromMedia } from './image';

/**
 * @param {Object}   props
 * @param {string}   props.className
 * @param {Object}   props.attributes    imageId, imageUrl, imageAlt.
 * @param {Function} props.setAttributes
 */
export default function ImagePicker( {
	className,
	attributes,
	setAttributes,
} ) {
	const { imageId, imageUrl, imageAlt } = attributes;

	return (
		<MediaUploadCheck>
			<MediaUpload
				onSelect={ ( media ) =>
					setAttributes( imageAttributesFromMedia( media ) )
				}
				allowedTypes={ [ 'image' ] }
				value={ imageId }
				render={ ( { open } ) => (
					<div className={ className }>
						{ imageUrl ? (
							<>
								<img src={ imageUrl } alt={ imageAlt } />
								<div className={ `${ className }-actions` }>
									<Button
										variant="secondary"
										onClick={ open }
									>
										{ __( 'Replace image', 'dsg-core' ) }
									</Button>
									<Button
										variant="tertiary"
										isDestructive
										onClick={ () =>
											setAttributes( EMPTY_IMAGE )
										}
									>
										{ __( 'Remove', 'dsg-core' ) }
									</Button>
								</div>
							</>
						) : (
							<Button variant="secondary" onClick={ open }>
								{ __( 'Add image', 'dsg-core' ) }
							</Button>
						) }
					</div>
				) }
			/>
		</MediaUploadCheck>
	);
}
