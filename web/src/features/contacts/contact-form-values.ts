import {
  type Contact,
  type ContactInput,
  ContactInputSchema,
} from '@ismou-workspace/contacts-contracts';
import { type FieldErrors, parseForm } from '@ismou-workspace/web-kit';

/** What the form edits: every field as text, empty when unknown. */
export type ContactFormValues = Record<keyof ContactInput, string>;

export function contactFormValues(contact?: Contact): ContactFormValues {
  return {
    firstName: contact?.firstName ?? '',
    lastName: contact?.lastName ?? '',
    email: contact?.email ?? '',
    phone: contact?.phone ?? '',
    company: contact?.company ?? '',
    birthday: contact?.birthday ?? '',
  };
}

/** What each invalid field says (`t.contacts.validation`). */
export type ContactFieldMessages = Required<FieldErrors<typeof ContactInputSchema>>;

export function validateContactForm(values: ContactFormValues, messages: ContactFieldMessages) {
  return parseForm(ContactInputSchema, values, messages);
}
