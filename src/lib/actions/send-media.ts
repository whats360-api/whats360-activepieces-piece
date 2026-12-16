import { createAction, Property } from '@activepieces/pieces-framework';
import { credentialsFromAuth, whats360Auth } from '../auth';
import { whats360Get } from '../common/client';
import { toJid } from '../common/phone';

const MEDIA_ENDPOINTS: Record<string, { path: string; parameter: string }> = {
  image: { path: '/send-image', parameter: 'imageurl' },
  video: { path: '/send-video', parameter: 'videourl' },
  audio: { path: '/send-audio', parameter: 'audiourl' },
  document: { path: '/send-doc', parameter: 'docurl' },
};

export const sendMediaAction = createAction({
  name: 'send_media',
  displayName: 'Send Image, Video, Audio or Document',
  description: [
    'Sends one media file from a public link through your own Whats360 device.',
    '',
    'The link must be reachable from the internet without a sign-in: Whats360 downloads the file',
    'itself, so a private link fails on the Whats360 side.',
    '',
    'WhatsApp shows a text caption only if it is sent as a separate text message. Use',
    '**Send Text Message** straight after this step when you need a caption.',
  ].join('\n'),
  auth: whats360Auth,
  props: {
    mediaType: Property.StaticDropdown({
      displayName: 'Media type',
      required: true,
      defaultValue: 'image',
      options: {
        disabled: false,
        options: [
          { label: 'Image', value: 'image' },
          { label: 'Video', value: 'video' },
          { label: 'Audio', value: 'audio' },
          { label: 'Document', value: 'document' },
        ],
      },
    }),
    to: Property.ShortText({
      displayName: 'To (phone number)',
      description: 'The recipient in international form, for example +20 100 000 0000.',
      required: true,
    }),
    mediaUrl: Property.ShortText({
      displayName: 'Media URL',
      description: 'A public https link to the file.',
      required: true,
    }),
  },
  async run(context) {
    const credentials = credentialsFromAuth(context.auth);
    const mediaType = String(context.propsValue.mediaType ?? 'image');
    const endpoint = MEDIA_ENDPOINTS[mediaType];
    if (endpoint === undefined) {
      throw new Error(`Unsupported media type: ${mediaType}`);
    }
    const jid = toJid(context.propsValue.to);
    const body = await whats360Get<{ response?: { id?: string; timestamp?: string } }>(
      credentials,
      endpoint.path,
      {
        instance_id: credentials.instanceId.trim(),
        jid,
        [endpoint.parameter]: context.propsValue.mediaUrl,
      },
    );
    return {
      sent: true,
      media_type: mediaType,
      message_id: body.response?.id ?? '',
      chat_jid: jid,
      sent_at: body.response?.timestamp ?? '',
    };
  },
});
