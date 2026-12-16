# The connection

## What it is

The one place a Whats360 account is connected to Activepieces: **Connections > Whats360 account**.

## What it does

| Field | What goes in it | Where it comes from |
| --- | --- | --- |
| API token | The account token, a 64-character string | The developer area of the Whats360 dashboard |
| Device ID | The short name of the sending device, for example `whats360user` | The devices page of the Whats360 dashboard |
| API base URL | `https://whats360.live/api/v1` unless support says otherwise | Keep the default |

The device ID is a name, not a phone number. A phone number typed into this field fails with
"instance_id is required", because Whats360 does not accept a number here.

## What happens when it is saved

The connection calls `GET /instances/status` once. A wrong token is reported as "Whats360 rejected
the API token", an unknown device as "Whats360 does not know this device ID", and an offline phone
as a warning that the connection was saved but nothing can be sent until the device is connected.

## What it does not do

Saving the connection sends no WhatsApp message.
