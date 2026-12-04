import { EmptyState, EntityAvatar } from '@ismou-workspace/ui';
import { MagnifyingGlassIcon } from '@phosphor-icons/react';
import type * as React from 'react';
import { useMessages } from '../../translations';

/** A loose cluster of generated faces: the address book, waiting for people. */
function AvatarCluster() {
  return (
    <div aria-hidden className="relative flex h-16 w-28 items-center justify-center">
      <EntityAvatar
        name="ismou-empty-left"
        size={40}
        ring
        className="absolute left-0 top-4 opacity-60"
      />
      <EntityAvatar
        name="ismou-empty-right"
        size={40}
        ring
        className="absolute right-0 top-4 opacity-60"
      />
      <EntityAvatar name="ismou-empty-center" size={56} ring className="relative" />
    </div>
  );
}

export interface ContactListEmptyProps {
  /**
   * `empty`: no contact at all; `no-results`: the search matched nobody; `no-recent`: nobody
   * added lately; `no-shared`: nothing shared with the account; `empty-label`: a label no
   * contact carries; `unknown-label`: a label that is gone.
   */
  reason: 'empty' | 'no-results' | 'no-recent' | 'no-shared' | 'empty-label' | 'unknown-label';
  search?: string;
  /** "New contact" or "Clear search", when it applies. */
  action?: React.ReactNode;
}

export function ContactListEmpty({ reason, search, action }: ContactListEmptyProps) {
  const t = useMessages().contacts.empty;
  const copy = {
    empty: t.empty,
    'no-recent': t.noRecent,
    'no-shared': t.noShared,
    'empty-label': t.emptyLabel,
    'unknown-label': t.unknownLabel,
  };
  const { title, description } =
    reason === 'no-results'
      ? { title: t.noResults.title(search ?? ''), description: t.noResults.description }
      : copy[reason];

  return (
    <EmptyState
      variant="plain"
      icon={<MagnifyingGlassIcon />}
      illustration={reason === 'no-results' ? undefined : <AvatarCluster />}
      title={title}
      description={description}
      action={action}
    />
  );
}
