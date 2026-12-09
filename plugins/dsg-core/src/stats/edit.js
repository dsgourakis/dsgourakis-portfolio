import { __ } from '@wordpress/i18n';
import { useBlockProps, useInnerBlocksProps } from '@wordpress/block-editor';

const ALLOWED_BLOCKS = [ 'dsg/stat' ];

const TEMPLATE = [
	[
		'dsg/stat',
		{
			title: '4+',
			description: __( 'years of experience', 'dsg-core' ),
		},
	],
	[ 'dsg/stat' ],
	[ 'dsg/stat' ],
	[ 'dsg/stat' ],
];

export default function Edit() {
	const blockProps = useBlockProps();

	const innerBlocksProps = useInnerBlocksProps( blockProps, {
		allowedBlocks: ALLOWED_BLOCKS,
		template: TEMPLATE,
		orientation: 'horizontal',
	} );

	return <div { ...innerBlocksProps } />;
}
