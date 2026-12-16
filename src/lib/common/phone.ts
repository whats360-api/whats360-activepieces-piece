import { FailureKind, Whats360Failure } from './client';

/**
 * Returns the number as digits only, or an empty string when it cannot be a phone number.
 * "+20 100 000 0000", "0020-100-000-0000" and "(020) 1000 0000" all reduce to digits.
 */
export function normalizePhone(input: unknown): string {
  if (input === null || input === undefined) {
    return '';
  }
  let digits = String(input).replace(/[^0-9]/g, '');
  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  }
  if (digits.length < 8 || digits.length > 15) {
    return '';
  }
  return digits;
}

/** The chat id Whats360 expects: the digits followed by the WhatsApp server suffix. */
export function toJid(input: unknown): string {
  const digits = normalizePhone(input);
  if (digits.length === 0) {
    throw new Whats360Failure(FailureKind.InvalidInput, {
      apiMessage: 'the phone number has no usable digits',
    });
  }
  return `${digits}@s.whatsapp.net`;
}
