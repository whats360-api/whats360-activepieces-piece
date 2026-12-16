# Security

## What this piece sends, and where

The piece talks to one host: the Whats360 API (`https://whats360.live/api/v1` by default, or the
base URL you set on the connection). Nothing else leaves the flow.

| Call | What is sent | When |
| --- | --- | --- |
| `GET /instances/status` | API token, device ID | When you save the connection, and when a flow runs **Get Device Status** |
| `GET /instances` | API token | When a flow runs **List Devices** |
| `GET /send-text` | API token, device ID, recipient chat id, message text | When a flow runs **Send Text Message** or **Send Order Alert** |
| `GET /send-image`, `/send-video`, `/send-audio`, `/send-doc` | API token, device ID, recipient chat id, media URL | When a flow runs **Send Media** |

The API token is stored by Activepieces as a connection, in the connection's own storage. It is
never written into a flow, a log line, or a step output by this piece.

## What the piece does not return

The device phone number is never part of a step output: **List Devices** and **Get Device Status**
return the device ID, the connection state and the display name only, so a run log never carries an
account number.

## Reporting a problem

Email info@whats360.live with the piece version, the step that failed, and the failure message. Do
not send an API token or a customer phone number in the report.
