# Failure classes

Every call ends as one of these. The message names what to fix; the class is what decides whether a
retry can help.

| Class | What it means | Can a retry help |
| --- | --- | --- |
| `missing_credentials` | The connection has no token or no device ID | No, fill the connection |
| `rejected_credentials` | Whats360 rejected the token | No, copy the token again |
| `device_not_found` | The device ID is not on the account | No, fix the device ID |
| `device_not_connected` | The phone is not connected to WhatsApp | After the device is reconnected |
| `invalid_input` | A value was rejected, usually the phone number or a missing field | No, fix the value |
| `unreachable` | The API could not be reached | Yes, later |
| `timeout` | No answer in 20 seconds. A malformed phone number makes the API hang | Check the number first |
| `rate_limited` | The account is sending too fast | Yes, after a wait |
| `server_error` | Whats360 returned 5xx | Yes, later |
| `unexpected_response` | The address answered with something that is not the API | No, check the base URL |
| `api_rejected` | Whats360 refused the request for another reason | Depends on the message |

The step never retries by itself, because a resend after a timeout can deliver a second message.
Turn on Activepieces' own retry only for the classes marked as retryable.
