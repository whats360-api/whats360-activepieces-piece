import { createAction, Property } from '@activepieces/pieces-framework';
import { credentialsFromAuth, whats360Auth } from '../auth';
import { whats360Get } from '../common/client';
import { toJid } from '../common/phone';
import { DEFAULT_ORDER_TEMPLATE, renderOrderMessage } from '../common/order';

type SendTextResponse = {
  response?: { id?: string; chat_jid?: string; timestamp?: string };
};

export const sendOrderAlertAction = createAction({
  name: 'send_order_alert',
  displayName: 'Send Order Alert',
  description: [
    'Sends a WhatsApp order alert to the customer from your own Whats360 device.',
    '',
    'The message is built from the template and the order fields. Placeholders:',
    '`{customer_name}`, `{order_id}`, `{order_total}`, `{currency}`, `{store_name}`, `{items}`.',
    'A placeholder with no value is replaced by nothing, never left visible to the customer.',
    '',
    'This is the step to use after **New Order**: map the trigger fields into these fields.',
  ].join('\n'),
  auth: whats360Auth,
  props: {
    to: Property.ShortText({
      displayName: 'Customer phone number',
      description: 'The customer in international form, for example +20 100 000 0000.',
      required: true,
    }),
    customerName: Property.ShortText({
      displayName: 'Customer name',
      required: false,
    }),
    orderId: Property.ShortText({
      displayName: 'Order ID',
      required: false,
    }),
    orderTotal: Property.ShortText({
      displayName: 'Order total',
      description: 'The number only, for example 250.00.',
      required: false,
    }),
    currency: Property.ShortText({
      displayName: 'Currency',
      description: 'For example EGP or SAR.',
      required: false,
    }),
    storeName: Property.ShortText({
      displayName: 'Store name',
      required: false,
    }),
    items: Property.LongText({
      displayName: 'Items',
      description: 'One line per item. Leave empty to leave the items out of the message.',
      required: false,
    }),
    template: Property.LongText({
      displayName: 'Message template',
      description: 'Leave the default, or write your own with the placeholders above.',
      required: false,
      defaultValue: DEFAULT_ORDER_TEMPLATE,
    }),
  },
  async run(context) {
    const credentials = credentialsFromAuth(context.auth);
    const jid = toJid(context.propsValue.to);
    const message = renderOrderMessage(context.propsValue.template, {
      customerName: context.propsValue.customerName,
      orderId: context.propsValue.orderId,
      orderTotal: context.propsValue.orderTotal,
      currency: context.propsValue.currency,
      storeName: context.propsValue.storeName,
      items: context.propsValue.items,
    });
    const body = await whats360Get<SendTextResponse>(credentials, '/send-text', {
      instance_id: credentials.instanceId.trim(),
      jid,
      msg: message,
    });
    return {
      sent: true,
      message_id: body.response?.id ?? '',
      chat_jid: body.response?.chat_jid ?? jid,
      sent_at: body.response?.timestamp ?? '',
      message,
      order_id: (context.propsValue.orderId ?? '').trim(),
    };
  },
});
