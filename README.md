# Whats360 Order Alerts for Activepieces

A WhatsApp order alert to your customer, from your own Whats360 account, the moment an order
arrives in your store. Built for Activepieces, published on npm, installed from **Settings > My
Pieces > Install Piece**.

- Package: `@whats360/piece-whats360`
- Version: 0.1.0
- Platform: Activepieces 0.82 and later
- Licence: MIT

## What you need

1. A Whats360 account (https://whats360.live) with a device connected to WhatsApp.
2. The **API token** from the developer area of the account.
3. The **device ID** of the sending device, from the devices page. It is a short name such as
   `whats360user`, not a phone number.

## Install

1. In Activepieces: **Settings > My Pieces > Install Piece**.
2. Paste `@whats360/piece-whats360` and install.
3. Create a connection: **Connections > New > Whats360**, fill the API token and the device ID, and
   save. Saving checks the token and the device against the API, so a wrong value is caught there
   instead of inside a flow.

## What is in the piece

| Step | Type | What it does |
| --- | --- | --- |
| **New Order** | Trigger (webhook) | Starts the flow when a store posts an order. Reads the field names of Shopify, WooCommerce and Salla, and returns the same seven fields for all of them. |
| **Send Order Alert** | Action | Sends the order message from a template with `{customer_name}`, `{order_id}`, `{order_total}`, `{currency}`, `{store_name}`, `{items}`. |
| **Send Text Message** | Action | Sends a plain WhatsApp text. |
| **Send Media** | Action | Sends an image, video, audio file or document from a public link. |
| **Get Device Status** | Action | Reads whether the device is online, so a flow can stop instead of failing message by message. |
| **List Devices** | Action | Lists the devices on the account with their state. |

## The usual flow

1. **New Order** as the first step, and copy its webhook URL into the store's order webhook.
2. **Send Order Alert** second, with `customer_phone`, `order_id`, `total`, `currency`, `store_name`
   and `items` mapped from the trigger.
3. Run it once with a test order. The customer receives the message, and the step returns the
   Whats360 `message_id`.

## What leaves the flow

One host: the Whats360 API. The token, the device ID, the recipient chat id and the message text.
Nothing else. The device phone number is never part of a step output. Details in
[SECURITY.md](SECURITY.md).

## When something fails

Every failure arrives as one of eleven named classes, each with a message that says what to fix, and
the step never retries by itself: a resend after a timeout could deliver a second message. The list
is in [docs/en/errors.md](docs/en/errors.md).

## Documentation

One page per screen, in English and Arabic: [docs/README.md](docs/README.md).

## Development

```sh
npm ci
npm run typecheck      # TypeScript, no emit
npm test               # unit tests against the same source the bundle is built from
npm run build          # bundles src/ into the single published src/index.js
node scripts/export-entity.mjs   # writes dist/whats360-activepieces-piece.json from the bundle
npm run guard          # PII and secret gate over the tree, the bundle and the tarball
npm run pack           # the tarball that npm publishes
```

The live test runs the built piece's own actions and trigger against the real Whats360 API:

```sh
W360_TOKEN_FILE=/path/to/token-file W360_INSTANCE_ID=<device-id> W360_RECIPIENT=<phone> \
  node test/live.mjs
```

The token file is read inside the test and is never printed; phone numbers are printed as their last
four digits.

## Support

info@whats360.live - include the piece version, the step that failed and the failure message. Never
send an API token or a customer phone number.
