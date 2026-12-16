# List Devices

## What it is

Lists the WhatsApp devices on the account. Use it when the device ID on the connection is not the
one you meant to use.

## Fields

None.

## What comes back

`count`, and `devices[]` with `id`, `label`, `channel`, `status` and `auto_connect`. The `id` is the
value the connection needs. Phone numbers are left out on purpose.
