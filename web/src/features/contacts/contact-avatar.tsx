import type { Contact } from '@ismou-workspace/contacts-contracts';
import { EntityAvatar, type EntityAvatarProps } from '@ismou-workspace/ui';

export interface ContactAvatarProps extends Omit<EntityAvatarProps, 'name' | 'imageUrl'> {
  contact: Pick<Contact, 'avatar'>;
}

/** A contact's avatar: its photo, else the face drawn from its avatar seed. */
export function ContactAvatar({ contact: { avatar }, ...props }: ContactAvatarProps) {
  return avatar.kind === 'file' ? (
    <EntityAvatar name={avatar.fileId} imageUrl={avatar.url} {...props} />
  ) : (
    <EntityAvatar name={avatar.seed} {...props} />
  );
}
