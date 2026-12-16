// Runs the actions and the trigger of the built bundle against the live Whats360 API, with the
// same code the platform executes. The token is read from a 0600 file named by W360_TOKEN_FILE
// and is never printed. Phone numbers are printed as their last four digits only.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';

const require = createRequire(import.meta.url);
const piece = require('../src/index.js').whats360;

const tokenFile = process.env.W360_TOKEN_FILE;
const instanceId = process.env.W360_INSTANCE_ID;
const recipient = process.env.W360_RECIPIENT;
if (!tokenFile || !instanceId || !recipient) {
  console.error('set W360_TOKEN_FILE, W360_INSTANCE_ID and W360_RECIPIENT');
  process.exit(2);
}
const token = readFileSync(tokenFile, 'utf8').trim();
const auth = { type: 'CUSTOM_AUTH', props: { token, instanceId, baseUrl: 'https://whats360.live/api/v1' } };
const context = (propsValue) => ({ auth, propsValue });

const mask = (value) => (value ? `****${String(value).slice(-4)}` : '(empty)');
const runTag = process.env.W360_RUN_TAG ?? new Date().toISOString().slice(11, 19);
// A store that behaves like the flow store: a key survives between two runs of the same flow.
const memoryStore = () => {
  const data = new Map();
  return {
    get: async (key) => (data.has(key) ? data.get(key) : null),
    put: async (key, value) => {
      data.set(key, value);
      return value;
    },
    delete: async (key) => {
      data.delete(key);
    },
  };
};
const results = [];
const record = (name, ok, detail) => {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${detail}`);
};

try {
  const out = await piece.actions()['get_device_status'].run(context({}));
  record('get_device_status', out.connected === true, `connected=${out.connected} status=${out.status} name=${out.display_name} device=${out.device_id}`);
} catch (error) {
  record('get_device_status', false, `${error.kind ?? 'error'}: ${error.message}`);
}

try {
  const out = await piece.actions()['send_order_alert'].run(
    context({
      to: recipient,
      customerName: 'Whats360 Business',
      orderId: 'TEST-1001',
      orderTotal: '250.00',
      currency: 'EGP',
      storeName: 'Whats360',
      template: `Whats360 Order Alerts - Activepieces 0.1.0 - run ${runTag} - order {order_id} total {order_total} {currency}`,
    }),
  );
  record('send_order_alert', out.sent === true && out.message_id.length > 0, `message_id=${out.message_id} to=${mask(recipient)} sent_at=${out.sent_at}`);
} catch (error) {
  record('send_order_alert', false, `${error.kind ?? 'error'}: ${error.message}`);
}

try {
  const out = await piece.actions()['send_text'].run(
    context({ to: recipient, message: `Whats360 Order Alerts - Activepieces 0.1.0 - run ${runTag} - send_text action` }),
  );
  record('send_text', out.sent === true && out.message_id.length > 0, `message_id=${out.message_id} to=${mask(recipient)}`);
} catch (error) {
  record('send_text', false, `${error.kind ?? 'error'}: ${error.message}`);
}

try {
  const out = await piece.actions()['list_devices'].run(context({}));
  const fields = Object.keys(out.devices[0] ?? {}).join('|');
  record('list_devices', out.count >= 1 && !fields.includes('phone'), `count=${out.count} fields=${fields}`);
} catch (error) {
  record('list_devices', false, `${error.kind ?? 'error'}: ${error.message}`);
}

try {
  await piece.actions()['get_device_status'].run({
    auth: { type: 'CUSTOM_AUTH', props: { token: 'invalid-token-for-test', instanceId, baseUrl: 'https://whats360.live/api/v1' } },
    propsValue: {},
  });
  record('rejected token', false, 'the call did not fail');
} catch (error) {
  record('rejected token', error.kind === 'rejected_credentials', `kind=${error.kind}`);
}

try {
  await piece.actions()['send_text'].run(context({ to: '12345', message: 'never sent' }));
  record('bad phone number', false, 'the call did not fail');
} catch (error) {
  record('bad phone number', error.kind === 'invalid_input', `kind=${error.kind}`);
}

try {
  await piece.actions()['get_device_status'].run({
    auth: { type: 'CUSTOM_AUTH', props: { token, instanceId, baseUrl: 'https://example.com/api/v1' } },
    propsValue: {},
  });
  record('wrong base URL', false, 'the call did not fail');
} catch (error) {
  record('wrong base URL', error.kind === 'unexpected_response' || error.kind === 'unreachable', `kind=${error.kind}`);
}

const trigger = piece.triggers()['new_order'];
const order = (await trigger.run({
  auth: undefined,
  propsValue: { sharedSecret: '' },
  payload: {
    body: {
      order_number: 'TEST-3001',
      total_price: '99.50',
      currency: 'EGP',
      customer: { first_name: 'Test', last_name: 'Buyer', phone: '201000000009' },
      line_items: [{ title: 'Test item', quantity: 2, price: '49.75' }],
    },
    headers: {},
    queryParams: {},
    method: 'POST',
  },
}))[0];
record(
  'new_order trigger',
  order.order_id === 'TEST-3001' && order.customer_phone === '201000000009' && order.items === '2 x Test item (49.75)',
  `order_id=${order.order_id} total=${order.total} currency=${order.currency}`,
);

const store = memoryStore();
const firstDelivery = await trigger.run({
  auth: undefined,
  propsValue: { sharedSecret: '', ignoreRepeatedOrders: true },
  payload: {
    body: { order_number: 'TEST-4001', total_price: '10.00', customer: { phone: '201000000009' } },
    headers: {},
    queryParams: {},
    method: 'POST',
  },
  store,
});
const repeatDelivery = await trigger.run({
  auth: undefined,
  propsValue: { sharedSecret: '', ignoreRepeatedOrders: true },
  payload: {
    body: { order_number: 'TEST-4001', total_price: '10.00', customer: { phone: '201000000009' } },
    headers: {},
    queryParams: {},
    method: 'POST',
  },
  store,
});
record(
  'repeated order is dropped',
  firstDelivery.length === 1 && repeatDelivery.length === 0,
  `first=${firstDelivery.length} repeat=${repeatDelivery.length}`,
);

const dropped = await trigger.run({
  auth: undefined,
  propsValue: { sharedSecret: 'test-secret' },
  payload: { body: { order_number: 'TEST-3002' }, headers: {}, queryParams: {}, method: 'POST' },
});
const kept = await trigger.run({
  auth: undefined,
  propsValue: { sharedSecret: 'test-secret' },
  payload: { body: { order_number: 'TEST-3003' }, headers: {}, queryParams: { secret: 'test-secret' }, method: 'POST' },
});
record('shared secret', dropped.length === 0 && kept.length === 1, `without=${dropped.length} with=${kept.length}`);

const failed = results.filter((result) => !result.ok).length;
console.log(`\n${results.length - failed}/${results.length} live checks passed`);
process.exit(failed === 0 ? 0 : 1);
