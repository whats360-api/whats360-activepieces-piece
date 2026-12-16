# Get Device Status

## What it is

Reads whether the connected device is online, so a flow can stop instead of failing message by
message.

## Fields

None. The device comes from the connection.

## What comes back

`connected`, `logged_in`, `status`, `device_id`, `display_name`.

The device phone number is deliberately not returned: a run log should not carry an account number.

## When it fails

A rejected token, an unknown device or an unreachable API, as one of the [classes](errors.md).
