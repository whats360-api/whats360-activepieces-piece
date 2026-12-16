import { createAction } from '@activepieces/pieces-framework';
import { credentialsFromAuth, whats360Auth } from '../auth';
import { whats360Get } from '../common/client';

type StatusResponse = {
  success?: boolean;
  id?: string;
  status?: string;
  connected?: boolean;
  logged_in?: boolean;
  push_name?: string;
};

export const getDeviceStatusAction = createAction({
  name: 'get_device_status',
  displayName: 'Get Device Status',
  description: [
    'Reads whether the connected Whats360 device is online.',
    '',
    'Use it before a batch of messages, or on a schedule, to stop a flow instead of letting every',
    'send fail while the phone is offline.',
    '',
    'The step returns the device ID, the connection state and the WhatsApp display name. It does',
    'not return the device phone number, so a run log never carries an account number.',
  ].join('\n'),
  auth: whats360Auth,
  props: {},
  async run(context) {
    const credentials = credentialsFromAuth(context.auth);
    const body = await whats360Get<StatusResponse>(credentials, '/instances/status', {
      instance_id: credentials.instanceId.trim(),
    });
    const status = String(body.status ?? '');
    return {
      connected: body.connected === true || status === 'connected',
      logged_in: body.logged_in === true,
      status,
      device_id: String(body.id ?? credentials.instanceId.trim()),
      display_name: String(body.push_name ?? ''),
    };
  },
});
