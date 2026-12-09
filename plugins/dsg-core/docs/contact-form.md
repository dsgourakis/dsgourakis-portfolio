# Contact form

How the contact form works, and why it's built this way.

## Requirements

The form had to:

1. **Never lose a message**, even when email is broken.
2. **Work without JavaScript.**
3. **Keep spam out without a CAPTCHA**, which annoys real people and hurts accessibility.
4. **Work on cached pages.** The site sits behind Cloudflare, so the same HTML is served to everyone.
5. **Keep personal data out of URLs and logs.**

## How a message travels

```
Visitor submits the form
        │
        ├── JS on  → POST /wp-json/dsg/v1/contact   (ContactEndpoint)
        └── JS off → POST /wp-admin/admin-post.php  (FallbackHandler)
                        │
              ContactForm::handle()
        honeypot → timing → rate limit → validation
                        │
          Messages::save()   saved as a private post first
                        │
       Mail::send_notification()   then emailed
```

Both entry points call the same `ContactForm::handle()`, so they run the same checks and give the same results. The entry points only translate between HTTP and that method: the endpoint returns JSON, and the fallback redirects back to the page.

## Classes

| Class | Job |
|---|---|
| `ContactForm` | Checks, saves and emails one submission. All the rules live here. |
| `ContactEndpoint` | The REST route the block's script posts to. |
| `FallbackHandler` | Receives the plain form post when JavaScript is off, then redirects back to `#contact`. |
| `Messages` | A private `Message` post type: every submission, readable in wp-admin. |
| `Mail` | Sends the notification email and routes site mail through SMTP when it's configured. |

## Decisions

### Save first, then email

The message is saved as a private post before the email is sent. If the email fails, the message is still in wp-admin under **Messages**, marked "The email notification for this message failed to send."

The visitor sees "sent" either way. They did nothing wrong, and asking them to try again would only create duplicates.

### Spam checks, cheapest first

1. **Honeypot.** A field people can't see, named `website` so bots want to fill it. If it's filled, the form pretends the message was sent, so the bot learns nothing.
2. **Signed timestamp.** The form carries the time it was rendered, signed with the site's salts (`wp_hash()`, compared with `hash_equals()`). A form sent back within 2 seconds was filled in by a script. A token that's been tampered with makes the form "expire".
3. **Rate limit.** 5 messages per visitor per hour, counted in a transient. The transient name is a hash of the IP, so IP addresses are never stored.

Each check is cheaper than the next, so most spam stops before the database is touched.

### No nonce on the REST endpoint

WordPress nonces protect logged-in users from forged requests. Visitors to a contact form aren't logged in, so there's no account to protect. A nonce printed into a cached page also goes stale, and would block real messages. The checks above do the protecting instead.

### All errors at once

The REST route declares its fields but doesn't mark them required. `ContactForm::validate()` checks every field and returns all the problems together, so the visitor fixes everything in one go instead of one error at a time.

The error texts come from one method, `ContactForm::messages()`, which is also passed to the block's script. Checks in the browser and on the server show exactly the same (translatable) wording.

### No personal data in URLs

When JavaScript is off and the form has errors, the fallback has to send the visitor back with their errors and what they typed. Putting that in the URL would leak it into server logs and browser history. Instead, it's stored in a short-lived transient, and the URL only carries its random key: `?dsg_contact=<key>#contact`.

### Real visitor IPs behind a proxy

The rate limit uses `REMOTE_ADDR`. Behind Cloudflare, that's only the visitor's address if the server restores it (for example with `mod_remoteip`). Otherwise every visitor would share a handful of Cloudflare addresses, and one person's messages would use up everyone's limit.

The plugin doesn't read `CF-Connecting-IP` directly, because anyone can send that header and get round the limit. The `dsg_core_contact_client_ip` filter lets each server decide:

```php
// In a must-use plugin on a server where the host can't restore visitor IPs.
add_filter( 'dsg_core_contact_client_ip', function ( $ip ) {
	// Only trust the header when the request really came from Cloudflare.
	if ( ! my_site_is_cloudflare_ip( $ip ) || empty( $_SERVER['HTTP_CF_CONNECTING_IP'] ) ) {
		return $ip;
	}

	$visitor = sanitize_text_field( wp_unslash( $_SERVER['HTTP_CF_CONNECTING_IP'] ) );

	return filter_var( $visitor, FILTER_VALIDATE_IP ) ? $visitor : $ip;
} );
```

## Configuration

Mail settings are constants in each server's `wp-config.php`, never in the repo or the database. Changing mail provider means changing these, not the code.

```php
define( 'DSG_CONTACT_TO', 'you@example.com' );        // Default: the admin email.
define( 'DSG_MAIL_FROM', 'noreply@example.com' );     // An address on your own domain.
define( 'DSG_MAIL_FROM_NAME', 'example.com' );

// Optional. Without these, WordPress uses PHP mail().
define( 'DSG_SMTP_HOST', 'smtp.example.com' );
define( 'DSG_SMTP_PORT', 587 );
define( 'DSG_SMTP_SECURE', 'tls' );                   // 'tls' (587) or 'ssl' (465).
define( 'DSG_SMTP_USER', '...' );
define( 'DSG_SMTP_PASS', '...' );
```

The email is sent **from** your own domain, with the visitor as **Reply-To**. Sending from the visitor's address would fail SPF and DKIM and land in spam.

## Testing

- `tests/test-contact-form.php`: validation, honeypot, token, rate limit
- `tests/test-contact-endpoint.php`: the REST route's responses, and the no-JS fallback's redirects
- `tests/test-contact-block.php`: the block's server-side render (labels, error slots, fallback states)
- `src/contact-form/test/utils.test.js`: the browser-side checks

Before going live, check on staging that:

- the form works with JavaScript on and off,
- both messages appear under **Messages** with no "failed to send" note,
- the email arrives in the inbox, and SPF, DKIM and DMARC pass,
- **Reply** goes to the visitor,
- the 6th message within an hour is refused.

## Possible Features

- Cloudflare Turnstile, if spam gets past the honeypot and timing check.
- Automatic cleanup of old messages, and registering them with WordPress's personal data exporter and eraser.
