import { AvatarSchema, defineEntityType } from '@ismou-workspace/contracts';
import { z } from 'zod';

/*
 * `contacts.contact`: a person, whoever provides it (the contacts app, a Google bridge). Every
 * provider serves these fields; pictures (`photo`, `avatar`) are operations a provider may
 * leave out.
 */

export const CONTACT_TYPE_ID = 'contacts.contact';

/** Optional free text: trimmed, and empty form values become `null`. */
const optionalText = (maxLength: number) =>
  z
    .string()
    .trim()
    .max(maxLength)
    .nullish()
    .transform((value) => (value ? value : null));

const optionalEmail = z
  .string()
  .trim()
  .pipe(z.union([z.literal(''), z.email().max(254)]))
  .nullish()
  .transform((value) => (value ? value : null));

/** Who created a contact, and through which app (its manifest id): kept for the contact's life. */
export const ContactProvenanceSchema = z.object({
  accountId: z.string(),
  appId: z.string().min(1),
});

export type ContactProvenance = z.infer<typeof ContactProvenanceSchema>;

/** A contact's data (its id, owner and dates are the envelope's). */
export const ContactSchema = z.object({
  firstName: z.string(),
  lastName: z.string(),
  email: z.email().nullable(),
  phone: z.string().nullable(),
  company: z.string().nullable(),
  /** `YYYY-MM-DD`; the year may be a guess, the month and day are what count. */
  birthday: z.iso.date().nullable(),
  avatar: AvatarSchema,
  createdBy: ContactProvenanceSchema,
});

export type Contact = z.infer<typeof ContactSchema>;

/** Creating or changing a contact, at any provider (the body of `create` and `update`). */
export const ContactInputSchema = z.object({
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().max(100).default(''),
  email: optionalEmail,
  phone: optionalText(40),
  company: optionalText(120),
  /** A calendar date (`YYYY-MM-DD`); empty form values become `null`. */
  birthday: z
    .union([z.literal(''), z.iso.date()])
    .nullish()
    .transform((value) => (value ? value : null)),
});

/** What a client sends, before parsing. */
export type ContactInput = z.input<typeof ContactInputSchema>;
/** What a provider stores, after parsing. */
export type ContactFields = z.output<typeof ContactInputSchema>;

/** A contact's fields, as the input that recreates it elsewhere (moving it to another provider). */
export function contactInputOf(contact: Contact): ContactFields {
  return {
    firstName: contact.firstName,
    lastName: contact.lastName,
    email: contact.email,
    phone: contact.phone,
    company: contact.company,
    birthday: contact.birthday,
  };
}

/** `search`: matches first name, last name, email or company, case-insensitively. */
export const ContactListParamsSchema = z.object({
  search: z.string().trim().max(100).optional(),
});

export type ContactListParams = z.input<typeof ContactListParamsSchema>;

/** The contact's own operations, and what they take and answer. */
export const CONTACT_OPERATIONS = {
  /** PUT multipart (`file`: an accepted image): the photo becomes the avatar → 204. */
  photo: 'photo',
  /** POST `AvatarRegeneration`: the generated face of that seed, any photo deleted → 204. */
  avatar: 'avatar',
} as const;

export const contactType = defineEntityType({
  id: CONTACT_TYPE_ID,
  version: 1,
  parent: null,
  titleFields: ['firstName', 'lastName'],
  data: ContactSchema,
  permissions: { read: null, write: 'read', share: 'read' },
  operations: {
    list: 'read',
    read: 'read',
    create: 'write',
    update: 'write',
    delete: 'write',
    [CONTACT_OPERATIONS.photo]: 'write',
    [CONTACT_OPERATIONS.avatar]: 'write',
  },
  messages: {
    en: {
      name: 'Contact',
      plural: 'Contacts',
      permissions: {
        read: { label: 'View contacts', description: 'See contacts and their details.' },
        write: {
          label: 'Edit contacts',
          description: 'Create, change and delete contacts, and their pictures.',
        },
        share: { label: 'Share contacts', description: 'Share contacts with other people.' },
      },
      operations: {
        list: 'List contacts',
        read: 'View a contact',
        create: 'Create contacts',
        update: 'Edit contacts',
        delete: 'Delete contacts',
        photo: 'Upload a photo',
        avatar: 'Change the face',
      },
    },
    fr: {
      name: 'Contact',
      plural: 'Contacts',
      permissions: {
        read: { label: 'Voir les contacts', description: 'Voir les contacts et leurs détails.' },
        write: {
          label: 'Modifier les contacts',
          description: 'Créer, modifier et supprimer des contacts, et leurs images.',
        },
        share: {
          label: 'Partager les contacts',
          description: "Partager des contacts avec d'autres personnes.",
        },
      },
      operations: {
        list: 'Lister les contacts',
        read: 'Voir un contact',
        create: 'Créer des contacts',
        update: 'Modifier des contacts',
        delete: 'Supprimer des contacts',
        photo: 'Envoyer une photo',
        avatar: 'Changer le visage',
      },
    },
  },
});
