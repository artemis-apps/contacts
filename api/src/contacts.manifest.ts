import { contactType } from '@ismou-workspace/contacts-contracts';
import type { AppManifestDeclaration } from '@ismou-workspace/contracts';

export const contactsManifest: AppManifestDeclaration = {
  id: 'contacts',
  name: 'Contacts',
  description: 'Keep track of the people you work with, wherever their contacts live.',
  // It provides contacts and shows those of every provider; it offers no sharing.
  permissions: ['account:read', 'contacts.contact:read', 'contacts.contact:write'],
  types: [contactType],
};
