import type {
  Contact,
  ContactFields,
  ContactProvenance,
} from '@ismou-workspace/contacts-contracts';
import { type AvatarReference, parseAvatarReference } from '@ismou-workspace/contracts';
import { and, asc, eq, or, type SQL, sql } from 'drizzle-orm';
import type { ContactsDatabase } from '../../database/contacts-database';
import { contacts } from './contact.entity';

/** Turns a file id of the core storage into its public URL. */
export type FileUrlResolver = (fileId: string) => string;

/** A stored contact: its data, with what the envelope carries around it. */
export interface ContactRecord {
  id: string;
  ownerId: string;
  data: Contact;
  createdAt: string;
  updatedAt: string;
}

/** Every read is scoped to one owner: a contact of another owner is indistinguishable from none. */
export function createContactRepository(
  database: ContactsDatabase,
  resolveFileUrl: FileUrlResolver,
) {
  const toRecord = ({
    id,
    ownerId,
    avatar,
    createdByAccountId,
    createdByAppId,
    createdAt,
    updatedAt,
    ...fields
  }: typeof contacts.$inferSelect): ContactRecord => ({
    id,
    ownerId,
    data: {
      ...fields,
      avatar: parseAvatarReference(avatar, resolveFileUrl),
      createdBy: { accountId: createdByAccountId, appId: createdByAppId },
    },
    createdAt: createdAt.toISOString(),
    updatedAt: updatedAt.toISOString(),
  });

  const ofOwner = (ownerId: string, where?: SQL) => and(eq(contacts.ownerId, ownerId), where);

  /** Plain substring match (`instr`): `%` and `_` typed by the account are not wildcards. */
  const matching = (search: string) => {
    const needle = search.toLowerCase();
    return or(
      ...[
        contacts.firstName,
        contacts.middleName,
        contacts.lastName,
        contacts.nickname,
        contacts.company,
      ].map((column) => sql`instr(lower(${column}), ${needle}) > 0`),
      sql`exists (select 1 from json_each(${contacts.emails}) where instr(lower(json_extract(value, '$.address')), ${needle}) > 0)`,
    );
  };

  return {
    /** `search` matches names, nickname, emails and company, case-insensitively. */
    listByOwner(ownerId: string, search?: string): ContactRecord[] {
      return database
        .select()
        .from(contacts)
        .where(ofOwner(ownerId, search ? matching(search) : undefined))
        .orderBy(asc(contacts.lastName), asc(contacts.firstName))
        .all()
        .map(toRecord);
    },

    find(ownerId: string, contactId: string): ContactRecord | undefined {
      const row = database
        .select()
        .from(contacts)
        .where(ofOwner(ownerId, eq(contacts.id, contactId)))
        .get();
      return row && toRecord(row);
    },

    create(ownerId: string, createdBy: ContactProvenance, fields: ContactFields): ContactRecord {
      const now = new Date();
      const row = database
        .insert(contacts)
        .values({
          ...fields,
          ownerId,
          createdByAccountId: createdBy.accountId,
          createdByAppId: createdBy.appId,
          createdAt: now,
          updatedAt: now,
        })
        .returning()
        .get();
      return toRecord(row);
    },

    /** Returns the updated contact, or `undefined` when the owner has no such contact. */
    update(ownerId: string, contactId: string, fields: ContactFields): ContactRecord | undefined {
      const row = database
        .update(contacts)
        .set({ ...fields, updatedAt: new Date() })
        .where(ofOwner(ownerId, eq(contacts.id, contactId)))
        .returning()
        .get();
      return row && toRecord(row);
    },

    updateAvatar(
      ownerId: string,
      contactId: string,
      avatar: AvatarReference,
    ): ContactRecord | undefined {
      const row = database
        .update(contacts)
        .set({ avatar, updatedAt: new Date() })
        .where(ofOwner(ownerId, eq(contacts.id, contactId)))
        .returning()
        .get();
      return row && toRecord(row);
    },

    /** Returns the deleted contact, or `undefined` when the owner had no such contact. */
    delete(ownerId: string, contactId: string): ContactRecord | undefined {
      const row = database
        .delete(contacts)
        .where(ofOwner(ownerId, eq(contacts.id, contactId)))
        .returning()
        .get();
      return row && toRecord(row);
    },

    /** Returns what was deleted, to drop the photos with them. */
    deleteByOwner(ownerId: string): ContactRecord[] {
      return database
        .delete(contacts)
        .where(eq(contacts.ownerId, ownerId))
        .returning()
        .all()
        .map(toRecord);
    },
  };
}

export type ContactRepository = ReturnType<typeof createContactRepository>;
