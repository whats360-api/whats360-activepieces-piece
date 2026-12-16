// Test entry: re-exports the internals so the tests run against the same source the bundle is
// built from, without shipping the test harness in the package.
export { normalizePhone, toJid } from '../src/lib/common/phone';
export { renderOrderMessage, DEFAULT_ORDER_TEMPLATE } from '../src/lib/common/order';
export {
  FailureKind,
  FAILURE_MESSAGES,
  Whats360Failure,
  classifyApiMessage,
  resolveBaseUrl,
} from '../src/lib/common/client';
export { normalizeOrderPayload, secretsMatch, SAMPLE_ORDER } from '../src/lib/triggers/new-order';
