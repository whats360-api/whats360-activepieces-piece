export const DEFAULT_ORDER_TEMPLATE = [
  'Hello {customer_name},',
  '',
  'We received your order {order_id} from {store_name}.',
  'Total: {order_total} {currency}',
  '',
  'We will message you again when it is on its way.',
].join('\n');

export type OrderAlertValues = {
  customerName?: string;
  orderId?: string;
  orderTotal?: string;
  currency?: string;
  storeName?: string;
  items?: string;
};

/**
 * Replaces the placeholders a merchant put in the template. A placeholder with no value is
 * replaced by an empty string, never left visible in a customer's message.
 */
export function renderOrderMessage(template: string | undefined, values: OrderAlertValues): string {
  const source = (template ?? '').trim().length > 0 ? (template as string) : DEFAULT_ORDER_TEMPLATE;
  const replacements: Record<string, string> = {
    '{customer_name}': (values.customerName ?? '').trim(),
    '{order_id}': (values.orderId ?? '').trim(),
    '{order_total}': (values.orderTotal ?? '').trim(),
    '{currency}': (values.currency ?? '').trim(),
    '{store_name}': (values.storeName ?? '').trim(),
    '{items}': (values.items ?? '').trim(),
  };
  let message = source;
  for (const [placeholder, value] of Object.entries(replacements)) {
    message = message.split(placeholder).join(value);
  }
  // A placeholder with no value can leave a double space or a trailing space behind.
  return message
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .trim();
}
