import type {
  ProviderCall,
  ProviderInput,
  Providers,
  TypeProvider,
} from '@ismou-workspace/app-server';
import {
  CONTACT_OPERATIONS,
  CONTACT_TYPE_ID,
  ContactInputSchema,
  ContactListParamsSchema,
} from '@ismou-workspace/contacts-contracts';
import { CONTACT_PAGE_PATH } from '@ismou-workspace/contacts-contracts/api';
import {
  AvatarRegenerationSchema,
  appEndpoint,
  fillPath,
  isAcceptedImageType,
  MAX_IMAGE_UPLOAD_BYTES,
  type ProviderEntity,
} from '@ismou-workspace/contracts';
import { uploadTooLarge } from '@ismou-workspace/server-kit';
import { HTTPException } from 'hono/http-exception';
import type { z } from 'zod';
import type { ContactRecord } from './contact.repository';
import type { ContactService } from './contact.service';

/** Room for the multipart envelope around the photo (boundaries, part headers). */
const MULTIPART_OVERHEAD_BYTES = 64 * 1024;
const PHOTO_TOO_LARGE = `The photo must not exceed ${MAX_IMAGE_UPLOAD_BYTES / (1024 * 1024)} MB.`;

export interface ContactProvidersOptions {
  /** The contacts app's manifest id: its contacts' provider. */
  appId: string;
  /** The contacts app's public origin: each contact's page is there. */
  appUrl: string;
  /**
   * The contacts, once the app serves requests: the platform needs its providers before the
   * service exists.
   */
  contactService: () => ContactService;
}

/** What a consumer sent, validated with the type package's schema: a 400 saying what is wrong. */
function parseOrRefuse<Schema extends z.ZodType>(schema: Schema, value: unknown): z.output<Schema> {
  const parsed = schema.safeParse(value);
  if (parsed.success) return parsed.data;
  const message = parsed.error.issues
    .map((issue) =>
      issue.path.length ? `${issue.path.join('.')}: ${issue.message}` : issue.message,
    )
    .join('; ');
  throw new HTTPException(400, { message });
}

const parseInput = async (input: ProviderInput) =>
  parseOrRefuse(ContactInputSchema, await input.json());

function requireMethod(request: Request, method: string): void {
  if (request.method !== method) {
    throw new HTTPException(405, { message: `This operation takes ${method}.` });
  }
}

/** The photo of a `photo` operation: one accepted image of at most `MAX_IMAGE_UPLOAD_BYTES`. */
async function photoOf(request: Request): Promise<File> {
  const length = Number(request.headers.get('content-length'));
  if (length > MAX_IMAGE_UPLOAD_BYTES + MULTIPART_OVERHEAD_BYTES) {
    throw uploadTooLarge(MAX_IMAGE_UPLOAD_BYTES, PHOTO_TOO_LARGE);
  }
  const form = await request.formData().catch(() => {
    throw new HTTPException(400, { message: 'Expected a form with the photo as `file`.' });
  });
  const file = form.get('file');
  if (!(file instanceof File)) {
    throw new HTTPException(400, { message: 'Expected a form with the photo as `file`.' });
  }
  if (!isAcceptedImageType(file.type)) {
    throw new HTTPException(415, { message: 'The photo must be a PNG, JPEG or WebP image.' });
  }
  if (file.size > MAX_IMAGE_UPLOAD_BYTES)
    throw uploadTooLarge(MAX_IMAGE_UPLOAD_BYTES, PHOTO_TOO_LARGE);
  return file;
}

/**
 * The contacts app's contacts, provided as `contacts.contact` to every consumer (its own web
 * client included, through the core): each call answers for its owner only, and `within` a
 * shared contact, for that contact only. The acting account and app are the creators.
 */
export function createContactProviders({
  appId,
  appUrl,
  contactService: service,
}: ContactProvidersOptions): Providers {
  const toEntity = (contact: ContactRecord): ProviderEntity => ({
    id: contact.id,
    parentId: null,
    url: appEndpoint(
      appUrl,
      fillPath(CONTACT_PAGE_PATH, {
        providerId: appId,
        ownerId: contact.ownerId,
        contactId: contact.id,
      }),
    ),
    createdAt: contact.createdAt,
    updatedAt: contact.updatedAt,
    data: contact.data,
  });

  /** The owner's contacts the call reaches: all of them, or the shared one only. */
  function reached(call: ProviderCall, search: string | undefined): ContactRecord[] {
    const { ownerId, within } = call;
    if (!within) return service().list(ownerId, search);
    if (within.type !== CONTACT_TYPE_ID) return [];
    return service()
      .list(ownerId, search)
      .filter((contact) => contact.id === within.id);
  }

  const provider: TypeProvider = {
    async list(call, params) {
      const { search } = parseOrRefuse(ContactListParamsSchema, params);
      return reached(call, search || undefined).map(toEntity);
    },

    async read({ ownerId }, contactId) {
      return toEntity(service().getContact(ownerId, contactId));
    },

    async create({ ownerId, actorId, appId: through }, _parentId, input) {
      const fields = await parseInput(input);
      return toEntity(service().create(ownerId, { accountId: actorId, appId: through }, fields));
    },

    async update({ ownerId }, contactId, { input }) {
      // A contact has no parent: there is nothing to move it to.
      if (!input) return toEntity(service().getContact(ownerId, contactId));
      return toEntity(service().update(ownerId, contactId, await parseInput(input)));
    },

    async delete({ ownerId, actorId }, contactId) {
      await service().delete(ownerId, contactId, actorId);
    },

    operations: {
      async [CONTACT_OPERATIONS.photo]({ ownerId }, contactId, request) {
        requireMethod(request, 'PUT');
        service().getContact(ownerId, contactId);
        await service().uploadPhoto(ownerId, contactId, await photoOf(request));
        return new Response(null, { status: 204 });
      },

      async [CONTACT_OPERATIONS.avatar]({ ownerId }, contactId, request) {
        requireMethod(request, 'POST');
        const body: unknown = await request.json().catch(() => {
          throw new HTTPException(400, { message: 'Expected a JSON body.' });
        });
        const { seed } = parseOrRefuse(AvatarRegenerationSchema, body);
        await service().regenerateAvatar(ownerId, contactId, seed);
        return new Response(null, { status: 204 });
      },
    },
  };

  return { [CONTACT_TYPE_ID]: provider };
}
