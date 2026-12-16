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
  // A placeholder with no value leaves a gap behind. Without this cleanup a customer reads
  // "We received your order TEST-1001 from ." - the words are right, the sentence is broken.
  const lines = message.split('\n').map((line) => {
    const tightened = line
      .replace(/[ \t]{2,}/g, ' ')
      .replace(/[ \t]+([.,;:!?])/g, '$1')
      // "your order TEST-1001 from." reads as broken English once the store name is gone.
      .replace(/\s+(from|on|at|by|for|in)\s*([.,;:!?])/gi, '$2')
      .trim();
    // A line that is now only punctuation carries no meaning for the customer.
    return /^[.,;:!?\-\s]*$/.test(tightened) ? '' : tightened;
  });
  return lines
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
