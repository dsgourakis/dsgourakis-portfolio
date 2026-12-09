import { __, sprintf } from '@wordpress/i18n';
import { useState } from '@wordpress/element';
import { useSelect } from '@wordpress/data';
import { store as coreStore } from '@wordpress/core-data';
import {
	useBlockProps,
	RichText,
	InspectorControls,
} from '@wordpress/block-editor';
import {
	PanelBody,
	TextControl,
	Button,
	Flex,
	FlexBlock,
	ToggleControl,
} from '@wordpress/components';

import { addItem, updateItem, removeItem, moveItem, cleanItems } from './utils';

// Site Editor template preview.
const SAMPLE_TERMS = [ 'WordPress', 'PHP', 'JavaScript' ];

/**
 * @param {number|undefined} postId
 * @param {boolean}          enabled
 * @return {string[]} Term names.
 */
function useProjectTerms( postId, enabled ) {
	return useSelect(
		( select ) => {
			if ( ! enabled ) {
				return [];
			}
			if ( ! postId ) {
				return SAMPLE_TERMS;
			}
			const terms = select( coreStore ).getEntityRecords(
				'taxonomy',
				'dsg_technology',
				{ post: postId, per_page: -1, _fields: 'id,name' }
			);
			return ( terms ?? [] ).map( ( term ) => term.name );
		},
		[ postId, enabled ]
	);
}

export default function Edit( { attributes, setAttributes, context } ) {
	const { label, items, fromProject } = attributes;
	const projectTerms = useProjectTerms( context?.postId, fromProject );
	const shownItems = fromProject ? projectTerms : items;

	const [ newItem, setNewItem ] = useState( '' );

	const blockProps = useBlockProps();

	const setItems = ( next ) => setAttributes( { items: next } );

	const add = () => {
		setItems( addItem( items, newItem ) );
		setNewItem( '' );
	};

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Technologies', 'dsg-core' ) }>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __(
							"Use the Project's technologies",
							'dsg-core'
						) }
						help={ __(
							'Lists the Technologies ticked on the Project being shown. For the Project page template.',
							'dsg-core'
						) }
						checked={ fromProject }
						onChange={ ( value ) =>
							setAttributes( { fromProject: value } )
						}
					/>
				</PanelBody>
				{ ! fromProject && (
					<PanelBody title={ __( 'Chips', 'dsg-core' ) }>
						<Flex direction="column" gap={ 2 }>
							{ items.map( ( item, index ) => (
								// Index keys are fine: the fields are fully controlled.
								<Flex key={ index } gap={ 1 } align="center">
									<FlexBlock>
										<TextControl
											__nextHasNoMarginBottom
											__next40pxDefaultSize
											hideLabelFromVision
											label={ sprintf(
												/* translators: %d: position of the chip in the list. */
												__(
													'Technology %d',
													'dsg-core'
												),
												index + 1
											) }
											value={ item }
											onChange={ ( value ) =>
												setItems(
													updateItem(
														items,
														index,
														value
													)
												)
											}
											// Emptied chips are removed on blur.
											onBlur={ () =>
												setItems( cleanItems( items ) )
											}
										/>
									</FlexBlock>
									<Button
										icon="arrow-up-alt2"
										label={ __( 'Move up', 'dsg-core' ) }
										size="small"
										disabled={ index === 0 }
										accessibleWhenDisabled
										onClick={ () =>
											setItems(
												moveItem(
													items,
													index,
													index - 1
												)
											)
										}
									/>
									<Button
										icon="arrow-down-alt2"
										label={ __( 'Move down', 'dsg-core' ) }
										size="small"
										disabled={ index === items.length - 1 }
										accessibleWhenDisabled
										onClick={ () =>
											setItems(
												moveItem(
													items,
													index,
													index + 1
												)
											)
										}
									/>
									<Button
										icon="no-alt"
										label={ __( 'Remove', 'dsg-core' ) }
										size="small"
										isDestructive
										onClick={ () =>
											setItems(
												removeItem( items, index )
											)
										}
									/>
								</Flex>
							) ) }

							<Flex gap={ 2 } align="flex-end">
								<FlexBlock>
									<TextControl
										__nextHasNoMarginBottom
										__next40pxDefaultSize
										label={ __(
											'Add a technology',
											'dsg-core'
										) }
										value={ newItem }
										onChange={ setNewItem }
										onKeyDown={ ( event ) => {
											if ( event.key === 'Enter' ) {
												event.preventDefault();
												add();
											}
										} }
									/>
								</FlexBlock>
								<Button
									variant="secondary"
									__next40pxDefaultSize
									onClick={ add }
									disabled={ ! newItem.trim() }
									accessibleWhenDisabled
								>
									{ __( 'Add', 'dsg-core' ) }
								</Button>
							</Flex>
						</Flex>
					</PanelBody>
				) }
			</InspectorControls>

			<div { ...blockProps }>
				<RichText
					tagName="p"
					className="wp-block-dsg-tech-stack__label"
					value={ label }
					onChange={ ( value ) => setAttributes( { label: value } ) }
					placeholder={ __( 'Label, e.g. Stack', 'dsg-core' ) }
					allowedFormats={ [] }
				/>
				{ shownItems.length > 0 ? (
					<ul className="wp-block-dsg-tech-stack__list">
						{ shownItems.map( ( item, index ) => (
							<li key={ index }>{ item }</li>
						) ) }
					</ul>
				) : (
					<p className="wp-block-dsg-tech-stack__empty">
						{ fromProject
							? __(
									'Tick Technologies on this Project to show them here.',
									'dsg-core'
							  )
							: __(
									'Add technologies in the block settings sidebar.',
									'dsg-core'
							  ) }
					</p>
				) }
			</div>
		</>
	);
}
