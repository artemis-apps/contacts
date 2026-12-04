import { isCurrentAppEntry, useAppSession, useLauncher } from '@ismou-workspace/app-react';
import { useLocale } from '@ismou-workspace/translations/react';
import { AppLogo, Caption, ContactsAppIcon, InlineIdentity } from '@ismou-workspace/ui';
import { useMemo } from 'react';
import { useMessages } from '../../translations';
import type { ContactEntity } from './contact-entity';

export interface ContactProvenanceProps {
  contact: ContactEntity;
}

/** "Added by you via Contacts · <date>": who created the contact, through which app, when. */
export function ContactProvenance({ contact }: ContactProvenanceProps) {
  const session = useAppSession();
  const messages = useMessages();
  const t = messages.contacts.provenance;
  const locale = useLocale();
  const dateFormat = useMemo(
    () => new Intl.DateTimeFormat(locale, { dateStyle: 'long' }),
    [locale],
  );
  const launcher = useLauncher();
  const { createdBy } = contact.data;
  const viaThisApp = createdBy.appId === session.appId;
  const entry = launcher.data?.entries.find((candidate) =>
    viaThisApp ? isCurrentAppEntry(candidate) : candidate.id === createdBy.appId,
  );
  const appName = entry?.name ?? (viaThisApp ? messages.layout.appName : createdBy.appId);
  const appIcon = viaThisApp ? (
    <ContactsAppIcon size="inline" />
  ) : (
    entry && <AppLogo src={entry.iconUrl} name={entry.name} size="inline" />
  );
  const { createdAt, updatedAt } = contact;
  const edited = createdAt !== null && updatedAt !== null && updatedAt !== createdAt;

  return (
    <Caption data-testid="contact-provenance">
      {createdBy.accountId === session.account.id ? t.addedByYou : t.addedByOther}{' '}
      <InlineIdentity media={appIcon}>{appName}</InlineIdentity>
      {createdAt !== null && <> · {dateFormat.format(new Date(createdAt))}</>}
      {edited && <> · {t.updated(dateFormat.format(new Date(updatedAt)))}</>}
    </Caption>
  );
}
