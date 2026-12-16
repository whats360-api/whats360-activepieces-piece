import { createTrigger, Property, TriggerStrategy } from '@activepieces/pieces-framework';

export const SAMPLE_ORDER = {
  order_id: 'TEST-1001',
  customer_name: 'Test Customer',
  customer_phone: '201000000000',
  total: '250.00',
  currency: 'EGP',
  store_name: 'Test Store',
  items: '1 x Test product',
  received_at: '2026-01-01T10:00:00.000Z',
  raw: {
    order_number: 'TEST-1001',
    total_price: '250.00',
    currency: 'EGP',
    customer: { first_name: 'Test', last_name: 'Customer', phone: '201000000000' },
    line_items: [{ title: 'Test product', quantity: 1 }],
  },
};

type AnyRecord = Record<string, unknown>;

/** Reads the first path that has a value, so one payload shape covers several stores. */
function pick(source: unknown, paths: string[]): string {
  for (const path of paths) {
    const value = path.split('.').reduce<unknown>((accumulator, key) => {
      if (accumulator === null || accumulator === undefined || typeof accumulator !== 'object') {
        return undefined;
      }
      return (accumulator as AnyRecord)[key];
    }, source);
    if (value !== undefined && value !== null && String(value).trim().length > 0) {
      return String(value).trim();
    }
  }
  return '';
}

function pickItems(source: unknown): string {
  const candidate = pick(source, ['line_items', 'items', 'data.line_items', 'data.items']);
  if (candidate.length > 0 && candidate !== '[object Object]') {
    return candidate;
  }
  const list = (source as AnyRecord)?.line_items ?? (source as AnyRecord)?.items;
  if (!Array.isArray(list)) {
    return '';
  }
  return list
    .map((item) => {
      const title = pick(item, ['title', 'name', 'product_name']);
      const quantity = pick(item, ['quantity', 'qty']);
      const price = pick(item, ['price', 'total', 'amount']);
      return [quantity.length > 0 ? `${quantity} x` : '', title, price.length > 0 ? `(${price})` : '']
        .filter((part) => part.length > 0)
        .join(' ')
        .trim();
    })
    .filter((line) => line.length > 0)
    .join('\n');
}

/**
 * Turns a store order webhook into the same seven fields, whatever the store calls them.
 * The untouched payload is kept under `raw` so a field this mapping misses is still reachable.
 */
export function normalizeOrderPayload(body: unknown): Record<string, unknown> {
  const source = (body ?? {}) as AnyRecord;
  const firstName = pick(source, ['customer.first_name', 'billing.first_name', 'data.customer.first_name']);
  const lastName = pick(source, ['customer.last_name', 'billing.last_name', 'data.customer.last_name']);
  const fullName = [firstName, lastName].filter((part) => part.length > 0).join(' ');
  return {
    order_id: pick(source, ['order_number', 'number', 'order_id', 'id', 'data.order_number', 'data.id']),
    customer_name:
      fullName.length > 0
        ? fullName
        : pick(source, ['customer_name', 'customer.name', 'billing.name', 'shipping.name', 'data.customer.name']),
    customer_phone: pick(source, [
      'customer.phone',
      'billing.phone',
      'shipping.phone',
      'customer_phone',
      'phone',
      'data.customer.mobile',
      'data.customer.phone',
    ]),
    total: pick(source, ['total_price', 'total', 'amount', 'data.total', 'data.amount']),
    currency: pick(source, ['currency', 'presentment_currency', 'data.currency']),
    store_name: pick(source, ['store_name', 'shop_name', 'shop.name', 'data.store.name']),
    items: pickItems(source),
    received_at: new Date().toISOString(),
    raw: source,
  };
}

/** Compares two strings without letting the time taken reveal how much of the secret matched. */
export function secretsMatch(expected: string, provided: string): boolean {
  if (expected.length === 0 || provided.length === 0) {
    return false;
  }
  const length = Math.max(expected.length, provided.length);
  let difference = expected.length === provided.length ? 0 : 1;
  for (let index = 0; index < length; index += 1) {
    difference |= (expected.charCodeAt(index) || 0) ^ (provided.charCodeAt(index) || 0);
  }
  return difference === 0;
}

export const newOrderTrigger = createTrigger({
  name: 'new_order',
  displayName: 'New Order',
  description: [
    'Starts the flow when a store posts an order to this trigger webhook URL.',
    '',
    'Copy the webhook URL from this step and add it as an order webhook in your store',
    '(Shopify, WooCommerce, Salla or any platform that can post JSON).',
    '',
    'The trigger understands the common field names of those platforms and always returns the same',
    'fields: `order_id`, `customer_name`, `customer_phone`, `total`, `currency`, `store_name` and',
    '`items`. The untouched payload is under `raw`.',
    '',
    '**Shared secret**: fill it to require `?secret=...` (or the `x-whats360-secret` header) on every',
    'call. Leave it empty to accept the webhook URL alone; the URL itself is unguessable.',
  ].join('\n'),
  type: TriggerStrategy.WEBHOOK,
  props: {
    sharedSecret: Property.ShortText({
      displayName: 'Shared secret (optional)',
      description: 'When set, a call without the same secret is ignored.',
      required: false,
    }),
    ignoreRepeatedOrders: Property.Checkbox({
      displayName: 'Ignore a repeated order',
      description:
        'On: an order ID that already started this flow is dropped, so a webhook the store sends twice does not send two messages. Off: every call starts the flow.',
      required: false,
      defaultValue: true,
    }),
  },
  sampleData: SAMPLE_ORDER,
  async onEnable() {
    // Nothing to register on the Whats360 side: the store calls this flow's own webhook URL.
  },
  async onDisable() {
    // Nothing to remove on the Whats360 side.
  },
  async test() {
    return [SAMPLE_ORDER];
  },
  async run(context) {
    const expected = String(context.propsValue.sharedSecret ?? '').trim();
    if (expected.length > 0) {
      const query = (context.payload.queryParams ?? {}) as AnyRecord;
      const headers = (context.payload.headers ?? {}) as AnyRecord;
      const provided = String(query['secret'] ?? headers['x-whats360-secret'] ?? '').trim();
      if (!secretsMatch(expected, provided)) {
        return [];
      }
    }
    const order = normalizeOrderPayload(context.payload.body);
    if (context.propsValue.ignoreRepeatedOrders !== false) {
      const orderId = String(order.order_id ?? '').trim();
      if (orderId.length > 0) {
        const store = context.store as
          | { get<T>(key: string): Promise<T | null>; put<T>(key: string, value: T): Promise<T> }
          | undefined;
        if (store !== undefined) {
          const seenKey = `whats360_order_${orderId}`;
          const seen = await store.get<number>(seenKey);
          if (seen !== null && seen !== undefined) {
            return [];
          }
          await store.put<number>(seenKey, Date.now());
        }
      }
    }
    return [order];
  },
});
