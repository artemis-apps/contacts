import {
  type Contact,
  type ContactInput,
  ContactInputSchema,
  contactInputOf,
} from '@ismou-workspace/contacts-contracts';
import { type FieldErrors, parseForm } from '@ismou-workspace/web-kit';

/** The contact's fields holding one text each, edited as such. */
export type ContactTextField =
  | 'prefix'
  | 'firstName'
  | 'middleName'
  | 'lastName'
  | 'suffix'
  | 'nickname'
  | 'phoneticFirstName'
  | 'phoneticMiddleName'
  | 'phoneticLastName'
  | 'company'
  | 'department'
  | 'jobTitle'
  | 'birthday'
  | 'note';

/** A text field's value, empty when unknown. */
export function contactText(contact: Contact, name: ContactTextField): string {
  return contact[name] ?? '';
}

/** The whole input of a contact (an update replaces every field), changed by `change`. */
export function changedInput(
  contact: Contact,
  change: (input: ContactInput) => ContactInput,
): ContactInput {
  return change(contactInputOf(contact));
}

/** What each invalid field says (`t.contacts.validation`). */
export type ContactFieldMessages = Required<FieldErrors<typeof ContactInputSchema>>;

export function validateContactInput(input: ContactInput, messages: ContactFieldMessages) {
  return parseForm(ContactInputSchema, input, messages);
}
