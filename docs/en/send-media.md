# Send Media

## What it is

Sends one image, video, audio file or document from a public link.

## Fields

| Field | Notes |
| --- | --- |
| Media type | Image, video, audio or document. Each one calls its own endpoint: `/send-image`, `/send-video`, `/send-audio`, `/send-doc`. |
| To (phone number) | International form. |
| Media URL | A public link. Whats360 downloads the file itself, so a link that needs a sign-in fails on the Whats360 side. |

## What comes back

`sent`, `media_type`, `message_id`, `chat_jid`, `sent_at`.

## Captions

WhatsApp shows a caption only when it arrives with the media, and this API takes the file and the
text separately. Add **Send Text Message** straight after this step when a caption is needed.
