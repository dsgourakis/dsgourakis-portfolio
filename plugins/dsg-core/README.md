# DSG Core

The site plugin for [dsgourakis.com](https://dsgourakis.com). It holds everything the site does: the `project` post type, the custom blocks, the contact form, SEO and a few smaller features. The theme (`themes/dsg-theme`) only handles how things look.

That split is deliberate. If the theme is ever replaced, the content and features stay.

## Requirements

- WordPress 6.8+
- PHP 8.2+
- Composer, to generate the autoloader (`composer install`)

Without `vendor/autoload.php`, the plugin shows an admin notice and does nothing, rather than causing a fatal error.

## How it's organised

```
dsg-core/
├── dsg-core.php        Plugin header, constants, loads the autoloader, boots Plugin
├── includes/           PHP, namespace DSG\Core\ (PSR-4, autoloaded by Composer)
│   ├── Plugin.php      Creates each feature and calls its register_hooks()
│   ├── PostTypes/      The project post type and its technology taxonomy
│   ├── Blocks/         Block registration and block bindings sources
│   ├── Contact/        Contact form: REST endpoint, no-JS fallback, storage, mail
│   ├── Seo/            Meta tags, schema, robots, sitemap, editor fields
│   ├── Navigation/     Client-side navigation (Interactivity API router)
│   ├── Media/          WebP image sizes
│   ├── Settings/       The resume PDF setting and /cv.pdf
│   └── Analytics/      Cloudflare Web Analytics beacon
├── src/                Blocks (one folder per block) and editor scripts, in React
├── assets/             Frontend scripts that aren't blocks
└── tests/              PHPUnit tests
```

### One class per feature

Each feature is one class with a `register_hooks()` method. `Plugin::init()` creates them and calls that method, and that's the only place features get connected to WordPress. To see what the plugin does, read `Plugin.php`. To turn a feature off, remove one line.

Classes don't hook themselves in their constructors, so they can be created in tests without side effects.

### Blocks register themselves

`Blocks.php` registers every folder in `build/` that has a `block.json`. Adding a block means adding a folder to `src/`; no PHP changes are needed.

Every block has a `render.php`, so its markup is built on the server and always reflects the current content. The editor side (`edit.js`) is React.

All blocks are in the `dsg/` namespace:

| Block | What it does |
|---|---|
| `hero` | Homepage intro: heading, tagline, buttons |
| `section-header` | Section title row: heading on the left, label or intro on the right |
| `project-card` | One project: image, title, summary and link |
| `project-grid` | Lists Projects automatically as cards, with an optional technology filter |
| `project-meta` | A Project's agency, year, role and live-site link, edited in the sidebar |
| `next-project` | Card for the next Project, so visitors can keep browsing |
| `tech-stack` | Technology chips, set by hand or taken from the Project |
| `stats` / `stat` | A grid of stat cards; the first is shown as a big number |
| `contact-form` | The contact form (see [docs/contact-form.md](docs/contact-form.md)) |
| `header-actions` | Menu, Resume button and light/dark toggle |

### Block bindings

Some small pieces of dynamic text use block bindings instead of a whole block. A core Paragraph or Button is bound to a source, and the plugin fills in the value:

- `dsg-core/copyright`: "© <year> <name>" in the footer
- `dsg-core/page-label`: the "// page-name" label in page headers
- `dsg-core/resume`: links a Button to `/cv.pdf`

The theme's templates stay plain HTML, and nothing has to be edited each year.

### SEO without an SEO plugin

The `Seo` classes print meta tags, Open Graph tags, JSON-LD schema, robots rules and sitemap changes. They all read from one class, `Seo\Context`, so the title in search results, the link preview and the structured data always match.

If Yoast SEO or Rank Math is active, none of the `Seo` classes load, so tags are never printed twice.

Outside production (`WP_ENVIRONMENT_TYPE`), every page is `noindex`, so staging never shows up in search results.

## Configuration

Settings that differ between servers, or that are secret, live in each server's `wp-config.php`, never in the repo or the database:

```php
define( 'DSG_CONTACT_TO', 'you@example.com' );
define( 'DSG_MAIL_FROM', 'noreply@example.com' );
define( 'DSG_SMTP_HOST', 'smtp.example.com' );
// …see docs/contact-form.md for the full list
```

## Hooks

| Filter | Default | Use it to |
|---|---|---|
| `dsg_core_contact_client_ip` | `REMOTE_ADDR` | Change which IP the contact form's rate limit uses (e.g. behind a proxy) |
| `dsg_core_seo_noindex_site` | `true` outside production | Force the whole site to be indexed or not |

## Development

From the repo root:

```bash
npm run start      # rebuild blocks as you edit
npm run lint       # PHPCS (WordPress Coding Standards), ESLint, Stylelint
npm run test:js    # Jest
npm run test:php   # PHPUnit, inside wp-env
```

PHP tests are in `tests/`, one file per feature. JavaScript logic that can be tested on its own lives in a `utils.js` next to the block, with its tests in a `test/` folder beside it.

CI runs all of the above on every push and pull request.
