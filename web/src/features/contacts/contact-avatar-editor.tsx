import { ACCEPTED_IMAGE_TYPES, MAX_IMAGE_UPLOAD_BYTES } from '@ismou-workspace/contracts';
import { type AvatarChoice, AvatarPickerDialog, EditableAvatar } from '@ismou-workspace/ui';
import { useState } from 'react';
import { useMessages } from '../../translations';
import { ContactAvatar } from './contact-avatar';
import { contactDisplayName } from './contact-display-name';
import type { ContactEntity } from './contact-entity';
import { useRegenerateContactAvatar, useUploadContactPhoto } from './use-contacts';

const AVATAR_SIZE = 88;

export interface ContactAvatarEditorProps {
  contact: ContactEntity;
  /** Its provider takes photos and draws faces, and the account may change them. */
  canChange: boolean;
}

/** The detail panel's large avatar; where allowed, a click picks a photo or a generated face. */
export function ContactAvatarEditor({ contact, canChange }: ContactAvatarEditorProps) {
  const t = useMessages().contacts.avatar;
  const upload = useUploadContactPhoto();
  const regenerate = useRegenerateContactAvatar();
  const [picking, setPicking] = useState(false);

  if (!canChange) return <ContactAvatar contact={contact.data} size={AVATAR_SIZE} />;

  const save = (choice: AvatarChoice) =>
    choice.kind === 'photo'
      ? upload.mutateAsync({ contact, photo: choice.file })
      : regenerate.mutateAsync({ contact, seed: choice.seed });

  return (
    <>
      <EditableAvatar label={t.change} onClick={() => setPicking(true)}>
        <ContactAvatar contact={contact.data} size={AVATAR_SIZE} />
      </EditableAvatar>
      <AvatarPickerDialog
        open={picking}
        onOpenChange={setPicking}
        title={t.title}
        description={t.description(contactDisplayName(contact.data))}
        acceptedTypes={ACCEPTED_IMAGE_TYPES}
        maxBytes={MAX_IMAGE_UPLOAD_BYTES}
        onSave={save}
      />
    </>
  );
}
