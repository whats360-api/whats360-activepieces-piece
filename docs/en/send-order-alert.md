# Send Order Alert

## What it is

The action this piece exists for: one WhatsApp order message to the customer, from the merchant's
own Whats360 device.

## What it does

It builds the message from the template and the order fields, then calls
`GET /send-text` once.

| Field | Notes |
| --- | --- |
| Customer phone number | International form, for example `+20 100 000 0000`. Spaces, dashes and brackets are removed; a leading `00` is treated as `+`. A local number keeps its leading zero and will not reach the customer, so always include the country code. |
| Customer name, Order ID, Order total, Currency, Store name, Items | Optional. Each one fills its placeholder. |
| Message template | Defaults to a five-line order message. Placeholders: `{customer_name}`, `{order_id}`, `{order_total}`, `{currency}`, `{store_name}`, `{items}`. |

A placeholder with no value is replaced by nothing, never left visible to the customer.

## What comes back

`sent`, `message_id`, `chat_jid`, `sent_at`, the final `message` text and `order_id`.

## When it fails

The step fails with one of the [failure classes](errors.md) and sends nothing more. There is no
automatic retry: a resend after a timeout could deliver a second message.

## The usual flow

**New Order** (trigger) → **Send Order Alert** → done. Map the trigger's `customer_phone`,
`order_id`, `total`, `currency`, `store_name` and `items` into the matching fields.

## A ready Arabic template

Paste this into **Message template** when the customer writes in Arabic:

```
أهلاً {customer_name}،

وصلك طلب رقم {order_id} من {store_name}.
الإجمالي: {order_total} {currency}

هنبلغك أول ما الطلب يتحرك.
```

WhatsApp handles the text direction itself; nothing has to be added for right-to-left.
