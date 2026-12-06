import type { CoreActivityClient, CoreStorageClient } from '@ismou-workspace/app-server';
import {
  type ContactProvenance,
  contactFieldsOf,
  type ParsedContactInput,
} from '@ismou-workspace/contacts-contracts';
import type { Avatar } from '@ismou-workspace/contracts';
import { normalizeImage } from '@ismou-workspace/server-kit/images';
import { HTTPException } from 'hono/http-exception';
import type { ContactRecord, ContactRepository } from './contact.repository';

const notFound = () => new HTTPException(404, { message: 'Contact not found.' });

export interface ContactServiceOptions {
  contacts: ContactRepository;
  /** Contact photos are public files of this app on the core storage. */
  storage: Pick<CoreStorageClient, 'upload' | 'delete'>;
  /** Reports to the core's activity log (fire and forget). */
  activity?: Pick<CoreActivityClient, 'record'>;
}

/**
 * The contacts of each owner. Whoever acts (the owner, or someone a contact is shared with) was
 * let through by the core: the service only keeps every contact to its owner.
 */
export function createContactService({ contacts, storage, activity }: ContactServiceOptions) {
  /**
   * Drops a photo no contact shows any more. The contact is already saved: a core that fails to
   * delete only leaves an unreferenced file behind, which must not fail the request.
   */
  async function discardPhoto(avatar: Avatar): Promise<void> {
    if (avatar.kind === 'file') await storage.delete(avatar.fileId).catch(() => undefined);
  }

  function getContact(ownerId: string, contactId: string): ContactRecord {
    const contact = contacts.find(ownerId, contactId);
    if (!contact) throw notFound();
    return contact;
  }

  return {
    getContact,

    list(ownerId: string, search?: string): ContactRecord[] {
      return contacts.listByOwner(ownerId, search);
    },

    /** `createdBy`: who created it, through which app, kept for the contact's life. */
    create(
      ownerId: string,
      createdBy: ContactProvenance,
      input: ParsedContactInput,
    ): ContactRecord {
      const contact = contacts.create(ownerId, createdBy, contactFieldsOf(input));
      void activity?.record({
        level: 'info',
        action: 'contacts:contact-created',
        accountId: createdBy.accountId,
        details: { contactId: contact.id },
      });
      return contact;
    },

    /** What the input leaves out (a client of version 1) stays as stored. */
    update(ownerId: string, contactId: string, input: ParsedContactInput): ContactRecord {
      const {
        avatar: _avatar,
        createdBy: _createdBy,
        ...stored
      } = getContact(ownerId, contactId).data;
      const updated = contacts.update(ownerId, contactId, contactFieldsOf(input, stored));
      if (!updated) throw notFound();
      return updated;
    },

    /**
     * Stores the photo, normalised (a WebP of at most 512 px, without metadata), as a public file:
     * anyone holding its URL may display it.
     */
    async uploadPhoto(ownerId: string, contactId: string, photo: Blob): Promise<ContactRecord> {
      getContact(ownerId, contactId);
      const file = await normalizeImage(photo);
      const stored = await storage.upload({ file, visibility: 'public' });
      // Read again after the upload: the contact may be gone, or its photo replaced, meanwhile.
      const previous = contacts.find(ownerId, contactId);
      const updated = previous && contacts.updateAvatar(ownerId, contactId, `file:${stored.id}`);
      if (!previous || !updated) {
        await storage.delete(stored.id).catch(() => undefined);
        throw notFound();
      }
      await discardPhoto(previous.data.avatar);
      return updated;
    },

    /** Switches to the generated face of `seed` (picked by the person among previews). */
    async regenerateAvatar(
      ownerId: string,
      contactId: string,
      seed: string,
    ): Promise<ContactRecord> {
      const previous = getContact(ownerId, contactId);
      const updated = contacts.updateAvatar(ownerId, contactId, `generated:${seed}`);
      if (!updated) throw notFound();
      await discardPhoto(previous.data.avatar);
      return updated;
    },

    /** `actorId`: the account deleting it, for the activity log. */
    async delete(ownerId: string, contactId: string, actorId: string): Promise<void> {
      const deleted = contacts.delete(ownerId, contactId);
      if (!deleted) throw notFound();
      void activity?.record({
        level: 'info',
        action: 'contacts:contact-deleted',
        accountId: actorId,
        details: { contactId },
      });
      await discardPhoto(deleted.data.avatar);
    },

    /** Everything the account owned, with its photos (its account is gone). */
    async deleteOwnedBy(ownerId: string): Promise<void> {
      const deleted = contacts.deleteByOwner(ownerId);
      await Promise.all(deleted.map((contact) => discardPhoto(contact.data.avatar)));
    },
  };
}

export type ContactService = ReturnType<typeof createContactService>;
