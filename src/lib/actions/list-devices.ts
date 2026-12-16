import { createAction } from '@activepieces/pieces-framework';
import { credentialsFromAuth, whats360Auth } from '../auth';
import { whats360Get } from '../common/client';

type InstancesResponse = {
  success?: boolean;
  count?: number;
  instances?: Array<{
    id?: string;
    name?: string;
    channel?: string;
    status?: string;
    auto_connect?: boolean;
  }>;
};

export const listDevicesAction = createAction({
  name: 'list_devices',
  displayName: 'List Devices',
  description: [
    'Lists the WhatsApp devices on the account with their connection state.',
    '',
    'Useful when you do not remember the device ID: the `id` field is the value the connection',
    'needs. Phone numbers are left out of the result on purpose, so a run log never carries an',
    'account number.',
  ].join('\n'),
  auth: whats360Auth,
  props: {},
  async run(context) {
    const credentials = credentialsFromAuth(context.auth);
    const body = await whats360Get<InstancesResponse>(credentials, '/instances', {});
    const devices = (body.instances ?? []).map((device) => ({
      id: String(device.id ?? ''),
      label: String(device.name ?? ''),
      channel: String(device.channel ?? ''),
      status: String(device.status ?? ''),
      auto_connect: device.auto_connect === true,
    }));
    return {
      count: body.count ?? devices.length,
      devices,
    };
  },
});
