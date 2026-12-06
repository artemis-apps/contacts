import type { Label } from '@ismou-workspace/contacts-contracts/api';
import { holds } from '../labels/use-labels';
import { contactDisplayName } from './contact-display-name';
import type { ContactEntity } from './contact-entity';

/** The ways the list can be organized, all derived client-side from the loaded contacts. */
export const CONTACT_VIEWS = ['all', 'shared', 'recent', 'company'] as const;

export type ContactView = (typeof CONTACT_VIEWS)[number];

/** Contacts someone else owns, reached through a share. */
export function isSharedWithMe(contact: ContactEntity, accountId: string): boolean {
  return contact.ownerId !== accountId;
}

/** Who the list is about: a label's contacts, or the contacts a view keeps. */
export interface ContactScope {
  view: ContactView;
  /** Replaces the view's selection: the label's contacts, alphabetically. */
  label?: Label;
  /** The signed-in account. */
  accountId: string;
}

/** The contacts a scope shows; `groupContacts` then organizes them. */
export function contactsInScope(
  contacts: readonly ContactEntity[],
  { view, label, accountId }: ContactScope,
): ContactEntity[] {
  if (label) return contacts.filter((contact) => holds(label, contact));
  if (view === 'shared') return contacts.filter((contact) => isSharedWithMe(contact, accountId));
  return [...contacts];
}

/** Contacts created within this window count as "recently added". */
export const RECENT_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;

const DAY_MS = 24 * 60 * 60 * 1000;
const WEEK_MS = 7 * DAY_MS;

/** Heading of the alphabetical group holding names that don't start with a letter. */
const OTHER_LETTER = '#';

/** The headings of the groups that aren't letters or companies (`t.contacts.groups`). */
export interface ContactGroupLabels {
  today: string;
  thisWeek: string;
  thisMonth: string;
  noCompany: string;
  favorites: string;
}

export interface ContactGroup {
  /** Stable key, also used to build the heading id. */
  key: string;
  label: string;
  contacts: ContactEntity[];
}

export function parseContactView(value: string | null): ContactView {
  return CONTACT_VIEWS.find((view) => view === value) ?? 'all';
}

const collator = new Intl.Collator(undefined, { sensitivity: 'base', numeric: true });

function byName(left: ContactEntity, right: ContactEntity): number {
  return collator.compare(contactDisplayName(left.data), contactDisplayName(right.data));
}

/** The first letter of the name without its accent ("Émile" → "E"), or `#`. */
export function initialLetter(contact: ContactEntity): string {
  const first = contactDisplayName(contact.data)
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .charAt(0)
    .toUpperCase();
  return /\p{L}/u.test(first) ? first : OTHER_LETTER;
}

/** When it was created, if its provider knows. */
function createdAtOf(contact: ContactEntity): number | undefined {
  return contact.createdAt === null ? undefined : Date.parse(contact.createdAt);
}

/** A contact whose provider doesn't say when it was created is never recent. */
export function isRecentlyAdded(contact: ContactEntity, now: number): boolean {
  const createdAt = createdAtOf(contact);
  return createdAt !== undefined && now - createdAt <= RECENT_WINDOW_MS;
}

/** The company as typed, or `undefined`; companies are grouped case-insensitively. */
function companyOf(contact: ContactEntity): string | undefined {
  return contact.data.company?.trim() || undefined;
}

export function countCompanies(contacts: readonly ContactEntity[]): number {
  return new Set(contacts.flatMap((contact) => companyOf(contact)?.toLocaleLowerCase() ?? [])).size;
}

function groupBy(
  contacts: readonly ContactEntity[],
  keyOf: (contact: ContactEntity) => { key: string; label: string },
): ContactGroup[] {
  const groups = new Map<string, ContactGroup>();
  for (const contact of contacts) {
    const { key, label } = keyOf(contact);
    const group = groups.get(key);
    if (group) group.contacts.push(contact);
    else groups.set(key, { key, label, contacts: [contact] });
  }
  return [...groups.values()];
}

/** A–Z sections, names sorted inside; `#` comes last. */
export function groupAlphabetically(contacts: readonly ContactEntity[]): ContactGroup[] {
  const groups = groupBy([...contacts].sort(byName), (contact) => {
    const letter = initialLetter(contact);
    return { key: letter, label: letter };
  });
  return groups.sort((left, right) => {
    if (left.key === OTHER_LETTER) return 1;
    if (right.key === OTHER_LETTER) return -1;
    return collator.compare(left.key, right.key);
  });
}

/** Contacts added within `RECENT_WINDOW_MS`, newest first, in "Today / This week / This month". */
export function groupByRecency(
  contacts: readonly ContactEntity[],
  now: number,
  labels: ContactGroupLabels,
): ContactGroup[] {
  const startOfToday = new Date(now).setHours(0, 0, 0, 0);
  const recent = contacts
    .filter((contact) => isRecentlyAdded(contact, now))
    .sort((left, right) => (createdAtOf(right) ?? 0) - (createdAtOf(left) ?? 0));
  return groupBy(recent, (contact) => {
    const createdAt = createdAtOf(contact) ?? 0;
    if (createdAt >= startOfToday) return { key: 'today', label: labels.today };
    if (now - createdAt <= WEEK_MS) return { key: 'week', label: labels.thisWeek };
    return { key: 'month', label: labels.thisMonth };
  });
}

/** One section per company (alphabetical), people without a company last. */
export function groupByCompany(
  contacts: readonly ContactEntity[],
  labels: ContactGroupLabels,
): ContactGroup[] {
  const groups = groupBy([...contacts].sort(byName), (contact) => {
    const company = companyOf(contact);
    return company
      ? { key: `company:${company.toLocaleLowerCase()}`, label: company }
      : { key: 'none', label: labels.noCompany };
  });
  for (const group of groups) {
    // "US Navy" over "us navy": a capitalized spelling is the deliberate one.
    const spellings = group.contacts.map((contact) => companyOf(contact) ?? '');
    group.label = spellings.find((name) => name !== name.toLocaleLowerCase()) ?? group.label;
  }
  return groups.sort((left, right) => {
    if (left.key === 'none') return 1;
    if (right.key === 'none') return -1;
    return collator.compare(left.label, right.label);
  });
}

export function groupContacts(
  contacts: readonly ContactEntity[],
  view: ContactView,
  now: number,
  labels: ContactGroupLabels,
): ContactGroup[] {
  switch (view) {
    case 'all': {
      // Favorites first, in a group of their own.
      const favorites = contacts.filter((contact) => contact.data.favorite);
      const others = groupAlphabetically(contacts.filter((contact) => !contact.data.favorite));
      if (!favorites.length) return others;
      return [
        { key: 'favorites', label: labels.favorites, contacts: [...favorites].sort(byName) },
        ...others,
      ];
    }
    case 'shared':
      return groupAlphabetically(contacts);
    case 'recent':
      return groupByRecency(contacts, now, labels);
    case 'company':
      return groupByCompany(contacts, labels);
  }
}
