import { contactType } from '@ismou-workspace/contacts-contracts';
import { CONTACTS_API_PATHS } from '@ismou-workspace/contacts-contracts/api';
import { APP_PROTOCOL_PATHS } from '@ismou-workspace/contracts';
import { appFaviconSvg } from '@ismou-workspace/ui/brand';
import { describe, expect, it } from 'vitest';
import { contactsManifest } from '../src/contacts.manifest';
import { ADA, createContactsTest, PUBLIC_URL } from './support/contacts-test-app';

describe('contacts app', () => {
  it('serves its manifest: it provides contacts with their pictures, and signs with its own key', async () => {
    const { app } = createContactsTest();
    const response = await app.request(APP_PROTOCOL_PATHS.manifest);
    expect(await response.json()).toEqual({
      ...contactsManifest,
      types: [contactType],
      url: PUBLIC_URL,
      provides: {
        'contacts.contact': {
          operations: ['list', 'read', 'create', 'update', 'delete', 'photo', 'avatar'],
        },
      },
      jwks: { keys: [expect.objectContaining({ kty: 'EC', alg: 'ES256' })] },
    });
  });

  it('serves its icon, the contact brand mark', async () => {
    const { app } = createContactsTest();
    const response = await app.request(APP_PROTOCOL_PATHS.icon);
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toBe('image/svg+xml; charset=utf-8');
    expect(await response.text()).toBe(appFaviconSvg('contacts'));
  });

  it('rejects cross-site form submissions', async () => {
    const test = createContactsTest();
    const response = await test.app.request(CONTACTS_API_PATHS.labels, {
      method: 'POST',
      headers: { ...test.signIn(ADA), origin: 'http://evil.example', 'content-type': 'text/plain' },
      body: JSON.stringify({ name: 'Work', color: 'blue' }),
    });
    expect(response.status).toBe(403);
  });
});
