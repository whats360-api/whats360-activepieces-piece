import assert from 'node:assert/strict';
import test from 'node:test';
import {
  FailureKind,
  classifyApiMessage,
  normalizeOrderPayload,
  normalizePhone,
  renderOrderMessage,
  resolveBaseUrl,
  secretsMatch,
  toJid,
} from './lib.bundle.js';

test('a phone number in any common shape becomes the same chat id', () => {
  const shapes = ['+20 100 000 0000', '0020-100-000-0000', '201000000000', '+201000000000'];
  for (const shape of shapes) {
    assert.equal(normalizePhone(shape), '201000000000', `shape ${shape}`);
  }
  assert.equal(toJid('+20 100 000 0000'), '201000000000@s.whatsapp.net');
});

test('a local number keeps its trunk zero, so the international form is what the docs ask for', () => {
  // No country can be inferred from the number alone, so nothing is invented here.
  assert.equal(normalizePhone('(020) 1000 0000'), '02010000000');
});

test('a number that cannot be a phone number is rejected, not guessed at', () => {
  for (const bad of ['', '   ', '12345', 'not a number', null, undefined, '1234567890123456']) {
    assert.equal(normalizePhone(bad), '', `input ${String(bad)}`);
  }
  assert.throws(() => toJid('12345'), /rejected the values|phone number/i);
});

test('every placeholder in the default template is replaced', () => {
  const message = renderOrderMessage(undefined, {
    customerName: 'Test Customer',
    orderId: 'TEST-1001',
    orderTotal: '250.00',
    currency: 'EGP',
    storeName: 'Test Store',
  });
  assert.match(message, /Hello Test Customer/);
  assert.match(message, /TEST-1001/);
  assert.match(message, /250\.00 EGP/);
  assert.doesNotMatch(message, /\{[a-z_]+\}/);
});

test('a missing value leaves nothing visible in the message', () => {
  const message = renderOrderMessage('Hi {customer_name}, total {order_total} {currency}.', {
    customerName: 'Test Customer',
  });
  assert.equal(message, 'Hi Test Customer, total.');
});

test('an empty field never leaves a broken sentence or a stray line', () => {
  const message = renderOrderMessage(
    'We received your order {order_id} from {store_name}.\nTotal: {order_total} {currency}\n\n{items}',
    { orderId: 'TEST-1001' },
  );
  assert.equal(message, 'We received your order TEST-1001.\nTotal:');
  assert.doesNotMatch(message, /\s[.,]/);
});

test('an Arabic template keeps its direction and its placeholders', () => {
  const message = renderOrderMessage(
    'أهلاً {customer_name}،\n\nوصلك طلب رقم {order_id} من {store_name}.\nالإجمالي: {order_total} {currency}',
    { customerName: 'عميل تجريبي', orderId: 'TEST-1001', orderTotal: '250.00', currency: 'EGP', storeName: 'متجر تجريبي' },
  );
  assert.match(message, /^أهلاً عميل تجريبي،/);
  assert.match(message, /TEST-1001/);
  assert.doesNotMatch(message, /\{[a-z_]+\}/);
});

test('the same failure always produces the same message', () => {
  const failure = classifyApiMessage('invalid token');
  assert.equal(failure, FailureKind.RejectedCredentials);
  assert.equal(classifyApiMessage('jid and msg are required'), FailureKind.InvalidInput);
  assert.equal(classifyApiMessage('instance not found'), FailureKind.DeviceNotFound);
  assert.equal(classifyApiMessage('something new from the vendor'), FailureKind.ApiRejected);
});

test('the base URL keeps its default and loses trailing slashes', () => {
  assert.equal(resolveBaseUrl({ token: 't', instanceId: 'd' }), 'https://whats360.live/api/v1');
  assert.equal(
    resolveBaseUrl({ token: 't', instanceId: 'd', baseUrl: 'https://example.com/api/v1//' }),
    'https://example.com/api/v1',
  );
});

test('a Shopify, WooCommerce and Salla order all become the same fields', () => {
  const shopify = normalizeOrderPayload({
    order_number: 'TEST-2001',
    total_price: '99.50',
    currency: 'EGP',
    customer: { first_name: 'Test', last_name: 'Buyer', phone: '201000000001' },
    line_items: [{ title: 'Test item', quantity: 2, price: '49.75' }],
  });
  assert.equal(shopify.order_id, 'TEST-2001');
  assert.equal(shopify.customer_name, 'Test Buyer');
  assert.equal(shopify.customer_phone, '201000000001');
  assert.equal(shopify.total, '99.50');
  assert.equal(shopify.items, '2 x Test item (49.75)');

  const woo = normalizeOrderPayload({
    id: 'TEST-2002',
    total: '10.00',
    billing: { first_name: 'Test', last_name: 'Buyer', phone: '201000000002' },
  });
  assert.equal(woo.order_id, 'TEST-2002');
  assert.equal(woo.customer_phone, '201000000002');

  const salla = normalizeOrderPayload({
    data: { id: 'TEST-2003', total: '15.00', currency: 'SAR', customer: { name: 'Test Buyer', mobile: '201000000003' } },
  });
  assert.equal(salla.order_id, 'TEST-2003');
  assert.equal(salla.currency, 'SAR');
  assert.equal(salla.customer_phone, '201000000003');
});

test('an order with no recognisable fields still returns the raw payload', () => {
  const result = normalizeOrderPayload({ something: 'else' });
  assert.equal(result.order_id, '');
  assert.deepEqual(result.raw, { something: 'else' });
});

test('the shared secret comparison accepts only an exact match', () => {
  assert.equal(secretsMatch('abc123', 'abc123'), true);
  assert.equal(secretsMatch('abc123', 'abc124'), false);
  assert.equal(secretsMatch('abc123', 'abc1234'), false);
  assert.equal(secretsMatch('', ''), false);
  assert.equal(secretsMatch('abc123', ''), false);
});
