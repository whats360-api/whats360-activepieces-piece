# Changelog

## 0.1.0 - 16 December 2026

First release.

- Connection: API token, device ID, optional API base URL. Saving it calls `GET /instances/status`
  so a wrong token or an offline device is reported in the connection, not in a flow.
- Actions: **Send Order Alert**, **Send Text Message**, **Send Media**, **Get Device Status**,
  **List Devices**.
- Trigger: **New Order** (webhook) with an optional shared secret and a repeated-order guard.
- Failures arrive as one of eleven named classes, each with a message that says what to fix.
- No automatic retry on any call, so a timeout cannot resend a message.
