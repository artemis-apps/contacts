import { randomUUID } from 'node:crypto';
import type { AvatarReference } from '@ismou-workspace/contracts';
import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

/** The contacts the contacts app provides (`contacts.contact`), each its owner's. */
export const contacts = sqliteTable(
  'contacts',
  {
    id: text()
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    /** Account id (OIDC `sub`) of the owner: the only account the provider answers for. */
    ownerId: text().notNull(),
    firstName: text().notNull(),
    lastName: text().notNull(),
    email: text(),
    phone: text(),
    company: text(),
    /** `YYYY-MM-DD`, if known. */
    birthday: text(),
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
