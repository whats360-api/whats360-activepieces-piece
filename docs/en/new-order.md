# New Order (trigger)

## What it is

A webhook trigger: the store posts an order, the flow starts.

## How to connect it

1. Add **New Order** as the first step.
2. Copy the webhook URL the step shows.
3. In the store, add that URL as an order webhook (Shopify: Settings > Notifications > Webhooks,
   event `orders/create`; WooCommerce: Settings > Advanced > Webhooks; Salla: the webhooks page).
4. Run the step once with a test order to confirm the fields arrive.

## Fields

| Field | Notes |
| --- | --- |
| Shared secret | Optional. When set, a call must carry the same value as `?secret=...` or in the `x-whats360-secret` header, or it is ignored. Leave it empty to accept the webhook URL alone; the URL is unguessable. |
| Ignore a repeated order | On by default. An order ID that already started this flow is dropped, so a store that delivers the same webhook twice does not send two messages. Turn it off if the store sends status updates as new events for the same order. |

## What comes back

`order_id`, `customer_name`, `customer_phone`, `total`, `currency`, `store_name`, `items`,
`received_at`, and the untouched payload under `raw`.

The same field names are read from Shopify (`order_number`, `customer.first_name`, `line_items`),
WooCommerce (`id`, `billing.first_name`) and Salla (`data.*`), so one flow works with all three.
