import { createPiece } from '@activepieces/pieces-framework';
import { PieceCategory } from '@activepieces/shared';
import { whats360Auth } from './lib/auth';
import { sendTextAction } from './lib/actions/send-text';
import { sendOrderAlertAction } from './lib/actions/send-order-alert';
import { sendMediaAction } from './lib/actions/send-media';
import { getDeviceStatusAction } from './lib/actions/get-device-status';
import { listDevicesAction } from './lib/actions/list-devices';
import { newOrderTrigger } from './lib/triggers/new-order';

export const whats360 = createPiece({
  displayName: 'Whats360',
  description:
    'WhatsApp order alerts through your own Whats360 account: send a text or media message, read the device status, and start a flow from a store order webhook.',
  logoUrl:
    'https://raw.githubusercontent.com/whats360-api/whats360-activepieces-piece/main/assets/whats360-logo.png',
  auth: whats360Auth,
  minimumSupportedRelease: '0.30.0',
  categories: [PieceCategory.COMMUNICATION, PieceCategory.SALES_AND_CRM],
  authors: ['whats360'],
  actions: [
    sendOrderAlertAction,
    sendTextAction,
    sendMediaAction,
    getDeviceStatusAction,
    listDevicesAction,
  ],
  triggers: [newOrderTrigger],
});
