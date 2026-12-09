/** Adds non-block entries (the SEO editor panel) to the default config. */
const path = require( 'path' );
const defaultConfig = require( '@wordpress/scripts/config/webpack.config' );

// With --experimental-modules the default is [ scripts, modules ].
const configs = Array.isArray( defaultConfig )
	? defaultConfig
	: [ defaultConfig ];
const [ scriptConfig, ...rest ] = configs;

const extraEntries = {
	'seo-panel/index': path.resolve(
		__dirname,
		'plugins/dsg-core/src/seo-panel/index.js'
	),
};

module.exports = [
	{
		...scriptConfig,
		entry: () => {
			const entry =
				typeof scriptConfig.entry === 'function'
					? scriptConfig.entry()
					: scriptConfig.entry;
			return { ...entry, ...extraEntries };
		},
	},
	...rest,
];
