import { httpClient, HttpMethod } from '@activepieces/pieces-common';

export const DEFAULT_BASE_URL = 'https://whats360.live/api/v1';
export const REQUEST_TIMEOUT_MS = 20000;

export type Whats360Credentials = {
  token: string;
  instanceId: string;
  baseUrl?: string;
};

/**
 * Every way a Whats360 call can end. The kind is a value, not a sentence, so the same
 * failure always produces the same message and the same retry decision.
 */
export enum FailureKind {
  MissingCredentials = 'missing_credentials',
  RejectedCredentials = 'rejected_credentials',
  DeviceNotFound = 'device_not_found',
  DeviceNotConnected = 'device_not_connected',
  InvalidInput = 'invalid_input',
  Unreachable = 'unreachable',
  Timeout = 'timeout',
  RateLimited = 'rate_limited',
  ServerError = 'server_error',
  UnexpectedResponse = 'unexpected_response',
  ApiRejected = 'api_rejected',
}

export const FAILURE_MESSAGES: Record<FailureKind, string> = {
  [FailureKind.MissingCredentials]:
    'The Whats360 connection is missing its API token or device ID. Open the connection and fill both fields.',
  [FailureKind.RejectedCredentials]:
    'Whats360 rejected the API token. Copy the token again from the Whats360 dashboard and save the connection.',
  [FailureKind.DeviceNotFound]:
    'Whats360 does not know this device ID. Check the device ID on the Whats360 dashboard.',
  [FailureKind.DeviceNotConnected]:
    'The Whats360 device is not connected to WhatsApp. Scan its QR code on the Whats360 dashboard, then run the step again.',
  [FailureKind.InvalidInput]:
    'Whats360 rejected the values sent to it. Check the phone number and the message, then run the step again.',
  [FailureKind.Unreachable]:
    'The Whats360 API could not be reached. Check the API base URL and this flow network access.',
  [FailureKind.Timeout]:
    'Whats360 did not answer in time. A malformed phone number makes the API hang, so check the number first, then run the step again.',
  [FailureKind.RateLimited]:
    'Whats360 is rate limiting this account. Wait a minute and run the step again.',
  [FailureKind.ServerError]:
    'The Whats360 API returned a server error. Run the step again; if it keeps failing, contact Whats360 support.',
  [FailureKind.UnexpectedResponse]:
    'The address answered with something that is not the Whats360 API. Check the API base URL.',
  [FailureKind.ApiRejected]: 'Whats360 refused the request.',
};

export class Whats360Failure extends Error {
  readonly kind: FailureKind;
  readonly httpStatus: number;
  readonly apiMessage: string;

  constructor(kind: FailureKind, params?: { httpStatus?: number; apiMessage?: string }) {
    const apiMessage = (params?.apiMessage ?? '').trim();
    const httpStatus = params?.httpStatus ?? 0;
    const detail = [apiMessage, httpStatus > 0 ? `HTTP ${httpStatus}` : '']
      .filter((part) => part.length > 0)
      .join(' - ');
    super(detail.length > 0 ? `${FAILURE_MESSAGES[kind]} (${detail})` : FAILURE_MESSAGES[kind]);
    this.name = 'Whats360Failure';
    this.kind = kind;
    this.httpStatus = httpStatus;
    this.apiMessage = apiMessage;
  }
}

export function resolveBaseUrl(credentials: Whats360Credentials): string {
  const raw = (credentials.baseUrl ?? '').trim();
  const base = raw.length > 0 ? raw : DEFAULT_BASE_URL;
  return base.replace(/\/+$/, '');
}

export function assertCredentials(credentials: Whats360Credentials): void {
  const token = (credentials.token ?? '').trim();
  const instanceId = (credentials.instanceId ?? '').trim();
  if (token.length === 0 || instanceId.length === 0) {
    throw new Whats360Failure(FailureKind.MissingCredentials);
  }
}

/**
 * Maps the text Whats360 puts in its `error` field to a failure kind. The live API answers
 * 400 for a bad token, a missing parameter and an unknown device alike, so the text is the
 * only thing that separates them.
 */
export function classifyApiMessage(apiMessage: string): FailureKind {
  const text = apiMessage.toLowerCase();
  if (text.includes('invalid token') || text.includes('token is required') || text.includes('unauthorized')) {
    return FailureKind.RejectedCredentials;
  }
  if (text.includes('not connected') || text.includes('disconnected')) {
    return FailureKind.DeviceNotConnected;
  }
  if (text.includes('instance') && (text.includes('not found') || text.includes('unknown'))) {
    return FailureKind.DeviceNotFound;
  }
  if (text.includes('required') || text.includes('invalid jid') || text.includes('invalid phone')) {
    return FailureKind.InvalidInput;
  }
  return FailureKind.ApiRejected;
}

function classifyTransportError(error: unknown): Whats360Failure {
  // Two shapes reach this point: an axios error, and the HttpError that pieces-common wraps it
  // in. Both are read here so the caller never depends on which one it got.
  const candidate = error as {
    code?: string;
    message?: string;
    status?: number;
    responseBody?: unknown;
    response?: { status?: number; data?: unknown };
  };
  const status = candidate.response?.status ?? candidate.status ?? 0;
  const data = candidate.response?.data ?? candidate.responseBody;
  if (typeof data === 'object' && data !== null && (data as { success?: boolean }).success === false) {
    const apiMessage = String((data as { error?: unknown }).error ?? '');
    return new Whats360Failure(classifyApiMessage(apiMessage), { httpStatus: status, apiMessage });
  }
  if (status === 401 || status === 403) {
    return new Whats360Failure(FailureKind.RejectedCredentials, { httpStatus: status });
  }
  if (status === 404) {
    return new Whats360Failure(FailureKind.UnexpectedResponse, { httpStatus: status });
  }
  if (status === 429) {
    return new Whats360Failure(FailureKind.RateLimited, { httpStatus: status });
  }
  if (status >= 500) {
    return new Whats360Failure(FailureKind.ServerError, { httpStatus: status });
  }
  if (status >= 400) {
    return new Whats360Failure(FailureKind.ApiRejected, { httpStatus: status });
  }
  const message = (candidate.message ?? '').toLowerCase();
  const code = (candidate.code ?? '').toUpperCase();
  if (code === 'ECONNABORTED' || code === 'ETIMEDOUT' || code === 'ESOCKETTIMEDOUT' || message.includes('timeout')) {
    return new Whats360Failure(FailureKind.Timeout);
  }
  if (code === 'ENOTFOUND' || code === 'EAI_AGAIN' || code === 'ECONNREFUSED' || code === 'ECONNRESET') {
    return new Whats360Failure(FailureKind.Unreachable);
  }
  return new Whats360Failure(FailureKind.Unreachable, { httpStatus: status });
}

/**
 * One GET against the Whats360 API. Success, an error body and a transport failure all leave
 * this function as either a parsed body or a Whats360Failure, so callers never see a raw axios
 * error and never have to read a status code themselves.
 */
export async function whats360Get<T>(
  credentials: Whats360Credentials,
  path: string,
  queryParams: Record<string, string>,
): Promise<T> {
  assertCredentials(credentials);
  const url = `${resolveBaseUrl(credentials)}${path}`;
  let response: { status: number; body: unknown };
  try {
    response = await httpClient.sendRequest<unknown>({
      method: HttpMethod.GET,
      url,
      queryParams: { ...queryParams, token: credentials.token.trim() },
      timeout: REQUEST_TIMEOUT_MS,
      // No automatic retry. A GET that resends a WhatsApp message is not idempotent from the
      // customer's side: a timeout here may already have delivered the message.
      retries: 0,
    });
  } catch (error) {
    throw classifyTransportError(error);
  }

  const body = response.body;
  if (typeof body === 'object' && body !== null && (body as { success?: boolean }).success === false) {
    const apiMessage = String((body as { error?: unknown }).error ?? '');
    throw new Whats360Failure(classifyApiMessage(apiMessage), {
      httpStatus: response.status,
      apiMessage,
    });
  }
  if (typeof body !== 'object' || body === null) {
    throw new Whats360Failure(FailureKind.UnexpectedResponse, { httpStatus: response.status });
  }
  return body as T;
}
