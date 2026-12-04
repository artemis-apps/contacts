import type { Contact } from '@ismou-workspace/contacts-contracts';

export function contactDisplayName({
  firstName,
  lastName,
}: Pick<Contact, 'firstName' | 'lastName'>): string {
  return `${firstName} ${lastName}`.trim();
}
