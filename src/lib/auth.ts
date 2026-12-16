import {
  PieceAuth,
  Property,
  PropertyType,
  SecretTextProperty,
} from '@activepieces/pieces-framework';
import {
  DEFAULT_BASE_URL,
  FailureKind,
  Whats360Credentials,
  Whats360Failure,
  whats360Get,
} from './common/client';

type CustomAuthValue = {
  props?: {
    token?: string;
    instanceId?: string;
    baseUrl?: string;
  };
};

/** Reads the three connection fields out of the value Activepieces stores for a connection. */
export function credentialsFromAuth(auth: unknown): Whats360Credentials {
  const props = (auth as CustomAuthValue)?.props ?? {};
  return {
    token: props.token ?? '',
    instanceId: props.instanceId ?? '',
    baseUrl: props.baseUrl ?? '',
  };
}

export const whats360Auth = PieceAuth.CustomAuth({
  displayName: 'Whats360 account',
  description: [
    '### Where the two values come from',
    '',
    '1. Open https://whats360.live and sign in.',
    '2. **API token**: open the developer area of your account and copy the token.',
    '3. **Device ID**: open the devices page. The device ID is the short name of the device that',
    '   sends the messages, not its phone number.',
    '',
    'Saving the connection calls `GET /instances/status` once, so a wrong token or a device that is',
    'not connected to WhatsApp is reported here instead of failing later inside a flow.',
  ].join('\n'),
  required: true,
  props: {
    // The framework has no builder for a secret field inside a custom connection, only the
    // property type itself, so the field is written in the shape the connection schema expects.
    token: {
      type: PropertyType.SECRET_TEXT,
      displayName: 'API token',
      description: 'The token from the developer area of your Whats360 account.',
      required: true,
    } as unknown as SecretTextProperty<true>,
    instanceId: Property.ShortText({
      displayName: 'Device ID',
      description:
        'The device that sends the messages, as shown on the Whats360 devices page. It is a short name such as whats360user, not a phone number.',
      required: true,
    }),
    baseUrl: Property.ShortText({
      displayName: 'API base URL',
      description: 'Keep the default unless Whats360 support asks you to change it.',
      required: false,
      defaultValue: DEFAULT_BASE_URL,
    }),
  },
  validate: async ({ auth }) => {
    try {
      await whats360Get(
        { token: auth.token, instanceId: auth.instanceId, baseUrl: auth.baseUrl },
        '/instances/status',
        { instance_id: (auth.instanceId ?? '').trim() },
      );
      return { valid: true };
    } catch (error) {
      if (error instanceof Whats360Failure) {
        if (error.kind === FailureKind.DeviceNotConnected) {
          return {
            valid: false,
            error: `${error.message} The connection was saved, but no message can be sent until the device is connected.`,
          };
        }
        return { valid: false, error: error.message };
      }
      return { valid: false, error: 'The connection could not be checked against the Whats360 API.' };
    }
  },
});
