import type { Contact } from '@ismou-workspace/contacts-contracts';

/** How lists name a contact: first and last name. */
export function contactDisplayName({
  firstName,
  lastName,
}: Pick<Contact, 'firstName' | 'lastName'>): string {
  return `${firstName} ${lastName}`.trim();
}

/** Every part of the name, as its page titles it ("Dr Grace Brewster Hopper"). */
export function contactFullName({
  prefix,
  firstName,
  middleName,
  lastName,
  suffix,
}: Pick<Contact, 'prefix' | 'firstName' | 'middleName' | 'lastName' | 'suffix'>): string {
  return [prefix, firstName, middleName, lastName, suffix].filter(Boolean).join(' ');
}
