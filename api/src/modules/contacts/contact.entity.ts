import { randomUUID } from 'node:crypto';
import type {
  ContactAddress,
  ContactDate,
  ContactEmail,
  ContactPhone,
  ContactRelation,
  ContactWebsite,
} from '@ismou-workspace/contacts-contracts';
import type { AvatarReference } from '@ismou-workspace/contracts';
import { sql } from 'drizzle-orm';
import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

/** A list of values, as JSON: empty by default. */
const list = <Item>() => text({ mode: 'json' }).$type<Item[]>().notNull().default(sql`'[]'`);

/** The contacts the contacts app provides (`contacts.contact`), each its owner's. */
export const contacts = sqliteTable(
  'contacts',
  {
    id: text()
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    /** Account id (OIDC `sub`) of the owner: the only account the provider answers for. */
    ownerId: text().notNull(),
    prefix: text(),
    firstName: text().notNull(),
    middleName: text(),
    lastName: text().notNull(),
    suffix: text(),
    nickname: text(),
    phoneticFirstName: text(),
    phoneticMiddleName: text(),
    phoneticLastName: text(),
    /** The first of `emails`, kept for searching and sorting. */
    email: text(),
    emails: list<ContactEmail>(),
    /** The first of `phones`. */
    phone: text(),
    phones: list<ContactPhone>(),
    addresses: list<ContactAddress>(),
    company: text(),
    department: text(),
    jobTitle: text(),
    /** `YYYY-MM-DD`, if known. */
    birthday: text(),
    dates: list<ContactDate>(),
    websites: list<ContactWebsite>(),
    relations: list<ContactRelation>(),
    note: text(),
    favorite: integer({ mode: 'boolean' }).notNull().default(false),
    /** A fresh random seed at creation (never the contact id), or an uploaded photo. */
    avatar: text()
      .$type<AvatarReference>()
      .notNull()
      .$defaultFn(() => `generated:${randomUUID()}`),
    /** Account id of who created the contact (the owner, or someone it is shared with). */
    createdByAccountId: text().notNull(),
    /** Manifest id of the app the contact was created through. */
    createdByAppId: text().notNull(),
    createdAt: integer({ mode: 'timestamp_ms' }).notNull(),
    updatedAt: integer({ mode: 'timestamp_ms' }).notNull(),
  },
  (table) => [index('contacts_owner_id_index').on(table.ownerId)],
);
