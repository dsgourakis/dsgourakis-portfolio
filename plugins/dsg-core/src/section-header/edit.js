import { __ } from '@wordpress/i18n';
import { useBlockProps, RichText } from '@wordpress/block-editor';

export default function Edit( { attributes, setAttributes } ) {
	const { heading, aside } = attributes;

	const blockProps = useBlockProps();

	return (
		<div { ...blockProps }>
			<RichText
				tagName="h2"
				className="wp-block-dsg-section-header__heading"
				value={ heading }
				onChange={ ( value ) => setAttributes( { heading: value } ) }
				placeholder={ __( 'Section heading…', 'dsg-core' ) }
				allowedFormats={ [] }
			/>
			<RichText
				tagName="p"
				className="wp-block-dsg-section-header__aside"
				value={ aside }
				onChange={ ( value ) => setAttributes( { aside: value } ) }
				placeholder={ __(
					'// meta label, or a short intro paragraph…',
					'dsg-core'
				) }
				allowedFormats={ [ 'core/bold', 'core/italic', 'core/link' ] }
			/>
		</div>
	);
}
