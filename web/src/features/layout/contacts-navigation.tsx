import { useAppSession } from '@ismou-workspace/app-react';
import { SidebarNav, SidebarNavItem, SidebarNavSection } from '@ismou-workspace/ui';
import { BuildingsIcon, ClockIcon, ShareNetworkIcon, UsersIcon } from '@phosphor-icons/react';
import type * as React from 'react';
import { useState } from 'react';
import { Link } from 'react-router';
import { useMessages } from '../../translations';
import {
  type ContactView,
  countCompanies,
  isRecentlyAdded,
  isSharedWithMe,
} from '../contacts/contact-groups';
import { useContactLocation } from '../contacts/use-contact-location';
import { useAllContacts } from '../contacts/use-contacts';
import { LabelsNavigation } from '../labels/labels-navigation';

const VIEW_ICONS: Record<ContactView, React.ReactNode> = {
  all: <UsersIcon />,
  shared: <ShareNetworkIcon />,
  recent: <ClockIcon />,
  company: <BuildingsIcon />,
};

/** The sidebar: the list's views and the labels, with counts from every contact. */
export function ContactsNavigation() {
  const t = useMessages();
  const { account } = useAppSession();
  const { view, labelId, viewTo } = useContactLocation();
  const contacts = useAllContacts().data?.entities;
  const [now] = useState(() => Date.now());

  const counts: Record<ContactView, number | undefined> = {
    all: contacts?.length,
    shared: contacts?.filter((contact) => isSharedWithMe(contact, account.id)).length,
    recent: contacts?.filter((contact) => isRecentlyAdded(contact, now)).length,
    company: contacts && countCompanies(contacts),
  };

  const item = (itemView: ContactView, count = counts[itemView]) => (
    <SidebarNavItem
      asChild
      icon={VIEW_ICONS[itemView]}
      active={!labelId && view === itemView}
      badge={count}
      badgeLabel={count === undefined ? undefined : t.contacts.viewCounts[itemView](count)}
    >
      <Link to={viewTo(itemView)}>{t.contacts.views[itemView]}</Link>
    </SidebarNavItem>
  );

  return (
    <SidebarNav label={t.layout.navigation}>
      <SidebarNavSection>
        {item('all')}
        {item('shared')}
      </SidebarNavSection>
      <SidebarNavSection label={t.layout.views}>
        {item('recent')}
        {item('company')}
      </SidebarNavSection>
      <LabelsNavigation contacts={contacts} />
    </SidebarNav>
  );
}
