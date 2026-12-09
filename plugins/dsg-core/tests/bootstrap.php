<?php
/**
 * PHPUnit bootstrap. Runs inside the wp-env tests-cli container.
 *
 * @package DSG\Core
 */

$dsg_core_tests_dir = getenv( 'WP_TESTS_DIR' );
if ( ! $dsg_core_tests_dir ) {
	$dsg_core_tests_dir = '/wordpress-phpunit';
}

if ( ! file_exists( $dsg_core_tests_dir . '/includes/functions.php' ) ) {
	echo "WordPress test library not found in {$dsg_core_tests_dir}. Run the tests with: npm run test:php" . PHP_EOL; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- CLI output.
	exit( 1 );
}

define( 'WP_TESTS_PHPUNIT_POLYFILLS_PATH', dirname( __DIR__, 3 ) . '/vendor/yoast/phpunit-polyfills' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedConstantFound -- Name required by the WP test library.

require_once $dsg_core_tests_dir . '/includes/functions.php';

tests_add_filter(
	'muplugins_loaded',
	static function () {
		require dirname( __DIR__ ) . '/dsg-core.php';
	}
);

require $dsg_core_tests_dir . '/includes/bootstrap.php';
