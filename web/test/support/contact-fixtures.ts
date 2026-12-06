import { CONTACT_TYPE_ID, type Contact, ContactSchema } from '@ismou-workspace/contacts-contracts';
import type { ProviderSummary } from '@ismou-workspace/contracts';
import type { ContactEntity } from '../../src/features/contacts/contact-entity';

/** The signed-in account of the tests. */
export const ME = '1f0c6a52-8a39-4c43-9d55-0f6c1b0e2a11';
export const SOMEONE_ELSE = '5b9e1f37-2c4d-4e6f-8a1b-3c5d7e9f0a2b';

const ALL_PERMISSIONS = ['read', 'write', 'share'];

/**
 * A contact's data: Grace Hopper unless told otherwise. What is left out takes its default; an
 * `email` or `phone` alone becomes the list, as a provider of version 1 serves it.
 */
export function contactData(overrides: Partial<Contact> = {}): Contact {
  return ContactSchema.parse({
    firstName: 'Grace',
    lastName: 'Hopper',
    email: null,
    phone: null,
    company: null,
    birthday: null,
    avatar: { kind: 'generated', seed: crypto.randomUUID() },
    createdBy: { accountId: ME, appId: 'contacts' },
    ...overrides,
  });
}

/** A contact of the contacts app, owned by the signed-in account, unless told otherwise. */
export function contactEntity(
  data: Partial<Contact> = {},
  envelope: Partial<Omit<ContactEntity, 'data'>> = {},
): ContactEntity {
  return {
    type: CONTACT_TYPE_ID,
    providerId: 'contacts',
    ownerId: ME,
    id: crypto.randomUUID(),
    parent: null,
    url: null,
    createdAt: '2026-08-01T10:00:00.000Z',
    updatedAt: '2026-08-01T10:00:00.000Z',
    access: { permissions: ALL_PERMISSIONS, via: null },
    ...envelope,
    data: contactData(data),
  };
}

const ALL_OPERATIONS = ['list', 'read', 'create', 'update', 'delete', 'photo', 'avatar'];

/** A provider of contacts, as the core summarizes it. */
export function providerSummary(
  id: string,
  name: string,
  overrides: Partial<ProviderSummary> = {},
): ProviderSummary {
  return {
    id,
    name,
    url: `http://${id}.test/`,
    iconUrl: `http://${id}.test/icon.svg`,
    operations: ALL_OPERATIONS,
    available: true,
    consented: true,
    ...overrides,
  };
}
