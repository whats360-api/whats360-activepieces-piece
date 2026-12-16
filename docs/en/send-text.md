# Send Text Message

## What it is

A plain WhatsApp text message from the merchant's device to one number.

## Fields

| Field | Notes |
| --- | --- |
| To (phone number) | International form. The same number rules as **Send Order Alert**. |
| Message | The text. Line breaks are kept. |

## What comes back

`sent`, `message_id`, `chat_jid`, `sender_name`, `sent_at`, `device_id`.

## When it fails

A number with fewer than eight digits fails before any request is made, so a typo never reaches
Whats360. Every other failure is one of the [classes](errors.md).
