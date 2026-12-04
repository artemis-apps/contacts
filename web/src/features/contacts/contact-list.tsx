import { entityKey } from '@ismou-workspace/app-react';
import type { Label } from '@ismou-workspace/contacts-contracts/api';
import type { ProviderSummary } from '@ismou-workspace/contracts';
import {
  AppLogo,
  EntityMenu,
  type EntityMenuAction,
  EntityMenuButton,
  Identity,
  RowAction,
  RowList,
  RowListGroup,
  RowListItem,
  RowMeta,
  RowTarget,
  Stack,
  useDragSource,
} from '@ismou-workspace/ui';
import { type KeyboardEvent, useEffect, useId, useRef } from 'react';
import { Link, type To } from 'react-router';
import { useMessages } from '../../translations';
import { ContactLabelTags } from '../labels/contact-label-tags';
import { ContactAvatar } from './contact-avatar';
import { contactDisplayName } from './contact-display-name';
import type { ContactEntity } from './contact-entity';
import type { ContactGroup } from './contact-groups';

/** Marks the focusable rows, for arrow-key navigation and for `focusFirstContact`. */
const ROW_SELECTOR = '[data-contact-row]';

/** Moves the focus to the first contact of the list (e.g. Enter in the search box). */
export function focusFirstContact(): boolean {
  const row = document.querySelector<HTMLElement>(ROW_SELECTOR);
  row?.focus();
  return row !== null;
}

/** Name, then what helps to recognize the person: company and email. */
function secondaryLine({ data }: ContactEntity): string {
  return [data.company, data.email].filter(Boolean).join(' · ');
}

interface ContactRowProps {
  contact: ContactEntity;
  /** Shown when contacts come from several providers. */
  provider: ProviderSummary | undefined;
  labels: Label[];
  to: To;
  selected: boolean;
  compact: boolean;
  actions: EntityMenuAction[];
}

function ContactRow({
  contact,
  provider,
  labels,
  to,
  selected,
  compact,
  actions,
}: ContactRowProps) {
  const messages = useMessages();
  const t = messages.contacts.list;
  const name = contactDisplayName(contact.data);
  const secondary = secondaryLine(contact);
  const drag = useDragSource({
    type: 'contact',
    id: entityKey(contact),
    label: name,
    preview: <ContactAvatar contact={contact.data} size={24} />,
  });
  return (
    <EntityMenu label={t.actionsFor(name)} actions={actions}>
      <RowListItem selected={selected}>
        <RowTarget asChild>
          <Link
            ref={drag.ref}
            {...drag.props}
            to={to}
            data-contact-row=""
            aria-current={selected ? 'page' : undefined}
          >
            <Identity
              className="flex-1"
              media={<ContactAvatar contact={contact.data} size={compact ? 32 : 40} />}
              title={name}
              badge={
                provider && (
                  <span title={t.in(provider.name)} aria-label={t.in(provider.name)} role="img">
                    <AppLogo src={provider.iconUrl} name={provider.name} size="inline" />
                  </span>
                )
              }
              description={secondary || t.noDetails}
            />
            {!compact && labels.length > 0 && (
              <RowMeta className="hidden lg:block">
                <ContactLabelTags labels={labels} label={messages.labels.section} />
              </RowMeta>
            )}
          </Link>
        </RowTarget>
        <RowAction>
          <EntityMenuButton />
        </RowAction>
      </RowListItem>
    </EntityMenu>
  );
}

export interface ContactListProps {
  groups: ContactGroup[];
  /** The open contact's key (`entityKey`). */
  selectedKey: string | undefined;
  contactTo: (contact: ContactEntity) => To;
  /** The provider to show on a row, when contacts come from several. */
  providerFor: (contact: ContactEntity) => ProviderSummary | undefined;
  labelsFor: (contact: ContactEntity) => Label[];
  /** Narrower rows, when the detail panel shares the screen. */
  compact: boolean;
  /** Escape in the list: closes the open contact. */
  onEscape: () => void;
  /** The menu of a contact (right-click or "More"). */
  actionsFor: (contact: ContactEntity) => EntityMenuAction[];
}

/**
 * The grouped contact list, every provider's together. Each row is a link (Enter opens it);
 * ↑/↓, Home and End move between rows, and section headings stick while their group scrolls
 * by. A right-click (or "More") on a row opens its menu, and rows can be dragged onto a label.
 */
export function ContactList({
  groups,
  selectedKey,
  contactTo,
  providerFor,
  labelsFor,
  compact,
  onEscape,
  actionsFor,
}: ContactListProps) {
  const list = useRef<HTMLDivElement>(null);
  const headingPrefix = useId();

  // Brings the open contact into view, e.g. after a refresh on its URL.
  useEffect(() => {
    if (!selectedKey) return;
    list.current?.querySelector('[data-selected]')?.scrollIntoView?.({ block: 'nearest' });
  }, [selectedKey]);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      onEscape();
      return;
    }
    const keys = ['ArrowDown', 'ArrowUp', 'Home', 'End'];
    if (!keys.includes(event.key) || !list.current) return;
    const rows = [...list.current.querySelectorAll<HTMLElement>(ROW_SELECTOR)];
    if (rows.length === 0) return;
    event.preventDefault();
    const current = rows.indexOf(document.activeElement as HTMLElement);
    const last = rows.length - 1;
    const next =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? last
          : event.key === 'ArrowDown'
            ? Math.min(current + 1, last)
            : Math.max(current - 1, 0);
    rows[next]?.focus();
    rows[next]?.scrollIntoView?.({ block: 'nearest' });
  }

  return (
    <Stack ref={list} onKeyDown={handleKeyDown}>
      {groups.map((group) => (
        <RowListGroup
          key={group.key}
          headingId={`${headingPrefix}-${group.key}`}
          label={group.label}
          count={group.contacts.length}
        >
          <RowList>
            {group.contacts.map((contact) => {
              const key = entityKey(contact);
              return (
                <ContactRow
                  key={key}
                  contact={contact}
                  provider={providerFor(contact)}
                  labels={labelsFor(contact)}
                  to={contactTo(contact)}
                  selected={key === selectedKey}
                  compact={compact}
                  actions={actionsFor(contact)}
                />
              );
            })}
          </RowList>
        </RowListGroup>
      ))}
    </Stack>
  );
}
