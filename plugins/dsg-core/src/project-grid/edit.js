import { __ } from '@wordpress/i18n';
import { useSelect } from '@wordpress/data';
import { store as coreStore } from '@wordpress/core-data';
import { decodeEntities } from '@wordpress/html-entities';
import { useBlockProps, InspectorControls } from '@wordpress/block-editor';
import {
	PanelBody,
	RangeControl,
	SelectControl,
	Placeholder,
	Spinner,
	Flex,
	ToggleControl,
} from '@wordpress/components';

import { sortProjects, technologyNames } from './utils';

const POST_TYPE = 'dsg_project';
const TAXONOMY = 'dsg_technology';

// REST can't sort by menu_order then date; sortProjects() does.
const MAX_PROJECTS = 100;

/**
 * @param {string} html
 * @return {string} Text only.
 */
function toText( html ) {
	const doc = new window.DOMParser().parseFromString( html, 'text/html' );
	return ( doc.body.textContent || '' ).trim();
}

/**
 * Mirrors project-card/render.php.
 *
 * @param {Object}   props
 * @param {Object}   props.project
 * @param {Object}   props.image
 * @param {string[]} props.technologies
 */
function CardPreview( { project, image, technologies } ) {
	const imageUrl =
		image?.media_details?.sizes?.large?.source_url ?? image?.source_url;

	return (
		<article
			className={
				project.meta?.dsg_featured
					? 'wp-block-dsg-project-card is-featured'
					: 'wp-block-dsg-project-card'
			}
		>
			{ imageUrl && (
				<div className="wp-block-dsg-project-card__media">
					<img src={ imageUrl } alt={ image.alt_text ?? '' } />
				</div>
			) }
			<div className="wp-block-dsg-project-card__body">
				<h3 className="wp-block-dsg-project-card__title">
					{ /* A real link, but clicking it in the editor does nothing. */ }
					<a
						href={ project.link }
						onClick={ ( event ) => event.preventDefault() }
					>
						{ decodeEntities( project.title.rendered ) ||
							__( '(no title)', 'dsg-core' ) }
					</a>
				</h3>
				{ project.excerpt?.rendered && (
					<p className="wp-block-dsg-project-card__summary">
						{ toText( project.excerpt.rendered ) }
					</p>
				) }
				{ technologies.length > 0 && (
					<ul className="wp-block-dsg-project-card__tags">
						{ technologies.map( ( name ) => (
							<li key={ name }>{ name }</li>
						) ) }
					</ul>
				) }
				<span
					className="wp-block-dsg-project-card__cta"
					aria-hidden="true"
				>
					{ __( 'Read case study', 'dsg-core' ) } →
				</span>
			</div>
		</article>
	);
}

export default function Edit( { attributes, setAttributes } ) {
	const { numberOfItems, technology, showFilter } = attributes;

	// The filtered grid shows every Project.
	const limit = showFilter ? MAX_PROJECTS : numberOfItems;
	const termFilter = showFilter ? 0 : technology;

	const blockProps = useBlockProps( {
		className: showFilter ? 'has-filter' : undefined,
	} );

	const { projects, terms, images, isLoading } = useSelect(
		( select ) => {
			const { getEntityRecords, getMedia, hasFinishedResolution } =
				select( coreStore );

			const query = {
				per_page: MAX_PROJECTS,
				status: 'publish',
				...( termFilter ? { [ TAXONOMY ]: termFilter } : {} ),
			};
			const termsQuery = { per_page: -1, hide_empty: false };

			const records = getEntityRecords( 'postType', POST_TYPE, query );
			const sorted = sortProjects( records ?? [], limit );

			const media = {};
			sorted.forEach( ( project ) => {
				if ( project.featured_media ) {
					media[ project.id ] = getMedia( project.featured_media );
				}
			} );

			return {
				projects: sorted,
				terms: getEntityRecords( 'taxonomy', TAXONOMY, termsQuery ),
				images: media,
				isLoading: ! hasFinishedResolution( 'getEntityRecords', [
					'postType',
					POST_TYPE,
					query,
				] ),
			};
		},
		[ limit, termFilter ]
	);

	const technologyOptions = [
		{ label: __( 'All technologies', 'dsg-core' ), value: '0' },
		...( terms ?? [] ).map( ( term ) => ( {
			label: decodeEntities( term.name ),
			value: String( term.id ),
		} ) ),
	];

	let preview;

	if ( isLoading ) {
		preview = (
			<Placeholder label={ __( 'Project Grid', 'dsg-core' ) }>
				<Spinner />
			</Placeholder>
		);
	} else if ( projects.length === 0 ) {
		preview = (
			<Placeholder
				icon="screenoptions"
				label={ __( 'Project Grid', 'dsg-core' ) }
				instructions={ __(
					'No published Projects match these settings yet. Add some under Projects in the admin menu.',
					'dsg-core'
				) }
			/>
		);
	} else {
		preview = projects.map( ( project ) => (
			<CardPreview
				key={ project.id }
				project={ project }
				image={ images[ project.id ] }
				technologies={ technologyNames( project[ TAXONOMY ], terms ) }
			/>
		) );
	}

	const usedTerms = ( terms ?? [] ).filter( ( term ) => term.count > 0 );
	const filterPreview = showFilter && (
		<div className="wp-block-dsg-project-grid__toolbar">
			<div className="wp-block-dsg-project-grid__filter">
				<ul>
					<li>
						<a
							href="#all"
							aria-current="true"
							onClick={ ( event ) => event.preventDefault() }
						>
							{ __( 'All', 'dsg-core' ) }
						</a>
					</li>
					{ usedTerms.map( ( term ) => (
						<li key={ term.id }>
							<a
								href={ `#${ term.slug }` }
								onClick={ ( event ) => event.preventDefault() }
							>
								{ decodeEntities( term.name ) }
							</a>
						</li>
					) ) }
				</ul>
			</div>
			<p className="wp-block-dsg-project-grid__status">
				{ `// ${ projects.length } projects` }
			</p>
		</div>
	);

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Projects', 'dsg-core' ) }>
					<Flex direction="column" gap={ 4 }>
						<ToggleControl
							__nextHasNoMarginBottom
							label={ __( 'Technology filter', 'dsg-core' ) }
							help={ __(
								'For the Portfolio page: shows every Project, with technology chips above to filter them.',
								'dsg-core'
							) }
							checked={ showFilter }
							onChange={ ( value ) =>
								setAttributes( { showFilter: value } )
							}
						/>
						{ ! showFilter && (
							<>
								<RangeControl
									__nextHasNoMarginBottom
									__next40pxDefaultSize
									label={ __(
										'Number of projects',
										'dsg-core'
									) }
									value={ numberOfItems }
									onChange={ ( value ) =>
										setAttributes( {
											numberOfItems: value ?? 3,
										} )
									}
									min={ 1 }
									max={ 12 }
								/>
								<SelectControl
									__nextHasNoMarginBottom
									__next40pxDefaultSize
									label={ __( 'Technology', 'dsg-core' ) }
									help={ __(
										'Only show Projects tagged with this technology.',
										'dsg-core'
									) }
									value={ String( technology ) }
									options={ technologyOptions }
									onChange={ ( value ) =>
										setAttributes( {
											technology: Number( value ),
										} )
									}
								/>
							</>
						) }
					</Flex>
				</PanelBody>
			</InspectorControls>

			{ showFilter ? (
				<div { ...blockProps }>
					{ filterPreview }
					<div className="wp-block-dsg-project-grid__items">
						{ preview }
					</div>
				</div>
			) : (
				<div { ...blockProps }>{ preview }</div>
			) }
		</>
	);
}
