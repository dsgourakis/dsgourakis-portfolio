/** Registers the Project Details block and the sidebar panel. */
import { registerBlockType } from '@wordpress/blocks';
import { registerPlugin } from '@wordpress/plugins';

import './style.scss';

import Edit from './edit';
import ProjectDetailsPanel from './panel';
import metadata from './block.json';

registerBlockType( metadata.name, {
	edit: Edit,
	save: () => null,
} );

registerPlugin( 'dsg-project-details', {
	render: ProjectDetailsPanel,
	icon: 'portfolio',
} );
