import { createAction, Property } from '@activepieces/pieces-framework';
import { credentialsFromAuth, whats360Auth } from '../auth';
import { whats360Get } from '../common/client';
import { toJid } from '../common/phone';

type SendTextResponse = {
  success?: boolean;
  message?: string;
  response?: {
    id?: string;
    chat_jid?: string;
    sender_name?: string;
    timestamp?: string;
  };
};

export const sendTextAction = createAction({
  name: 'send_text',
  displayName: 'Send Text Message',
  description: [
    'Sends a WhatsApp text message from your own Whats360 device.',
    '',
    '**Phone number**: the recipient in international form, for example `+20 100 000 0000`.',
    'Spaces, dashes and brackets are removed; a leading `00` is treated as `+`.',
    '',
    'The step fails with a message that says what to fix when the token, the device or the',
    'phone number is wrong. It never retries on its own.',
  ].join('\n'),
  auth: whats360Auth,
  props: {
    to: Property.ShortText({
      displayName: 'To (phone number)',
      description: 'The recipient in international form, for example +20 100 000 0000.',
      required: true,
    }),
    message: Property.LongText({
      displayName: 'Message',
      description: 'The text to send. Line breaks are kept.',
      required: true,
    }),
  },
  async run(context) {
    const credentials = credentialsFromAuth(context.auth);
    const jid = toJid(context.propsValue.to);
    const body = await whats360Get<SendTextResponse>(credentials, '/send-text', {
      instance_id: credentials.instanceId.trim(),
      jid,
      msg: context.propsValue.message,
    });
    return {
      sent: true,
      message_id: body.response?.id ?? '',
      chat_jid: body.response?.chat_jid ?? jid,
      sender_name: body.response?.sender_name ?? '',
      sent_at: body.response?.timestamp ?? '',
      device_id: credentials.instanceId.trim(),
    };
  },
});
