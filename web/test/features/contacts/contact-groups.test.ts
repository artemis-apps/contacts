import type { Contact } from '@ismou-workspace/contacts-contracts';
import type { Label } from '@ismou-workspace/contacts-contracts/api';
import { describe, expect, it } from 'vitest';
import type { ContactEntity } from '../../../src/features/contacts/contact-entity';
import {
  contactsInScope,
  countCompanies,
  groupAlphabetically,
  groupByCompany,
  groupByRecency,
  initialLetter,
  isRecentlyAdded,
  parseContactView,
} from '../../../src/features/contacts/contact-groups';
import { en } from '../../../src/translations/en';
import { contactEntity, ME, SOMEONE_ELSE } from '../../support/contact-fixtures';

const NOW = Date.parse('2026-12-02T15:00:00.000Z');
const DAY_MS = 24 * 60 * 60 * 1000;
const LONG_AGO = new Date(NOW - 100 * DAY_MS).toISOString();

function contact(
  firstName: string,
  data: Partial<Contact> = {},
  envelope: Partial<Omit<ContactEntity, 'data'>> = {},
): ContactEntity {
  return contactEntity(
    { firstName, lastName: '', ...data },
    { createdAt: LONG_AGO, updatedAt: LONG_AGO, ...envelope },
  );
}

function summary(groups: ReturnType<typeof groupAlphabetically>) {
  return groups.map((group) => [group.label, group.contacts.map((item) => item.data.firstName)]);
}

describe('groupAlphabetically', () => {
  it('sorts names into letter sections, accents folded and symbols last', () => {
    const groups = groupAlphabetically([
      contact('linus'),
      contact('Émile'),
      contact('4chan'),
      contact('Ada'),
      contact('alan'),
    ]);

    expect(summary(groups)).toEqual([
      ['A', ['Ada', 'alan']],
      ['E', ['Émile']],
      ['L', ['linus']],
      ['#', ['4chan']],
    ]);
    expect(initialLetter(contact('émile'))).toBe('E');
  });
});

describe('groupByCompany', () => {
  it('groups companies case-insensitively, people without one last', () => {
    const groups = groupByCompany(
      [
        contact('Grace', { company: 'US Navy' }),
        contact('Linus'),
        contact('Ada', { company: 'Analytical' }),
        contact('Alan', { company: 'us navy ' }),
      ],
      en.contacts.groups,
    );

    expect(summary(groups)).toEqual([
      ['Analytical', ['Ada']],
      ['US Navy', ['Alan', 'Grace']],
      ['No company', ['Linus']],
    ]);
    expect(
      countCompanies([
        contact('A', { company: 'X' }),
        contact('B', { company: 'x' }),
        contact('C'),
      ]),
    ).toBe(1);
  });
});

describe('groupByRecency', () => {
  it('keeps the last 30 days, newest first', () => {
    const at = (daysAgo: number) => new Date(NOW - daysAgo * DAY_MS).toISOString();
    const groups = groupByRecency(
      [
        contact('Old', {}, { createdAt: at(45) }),
        contact('Month', {}, { createdAt: at(20) }),
        contact('Week', {}, { createdAt: at(3) }),
        contact('Today', {}, { createdAt: new Date(NOW - 60_000).toISOString() }),
        // A provider that doesn't say when: never recent.
        contact('Unknown', {}, { createdAt: null }),
      ],
      NOW,
      en.contacts.groups,
    );

    expect(summary(groups)).toEqual([
      ['Today', ['Today']],
      ['This week', ['Week']],
      ['This month', ['Month']],
    ]);
  });
});

describe('parseContactView', () => {
  it('falls back to every contact', () => {
    expect(parseContactView('company')).toBe('company');
    expect(parseContactView('unknown')).toBe('all');
    expect(parseContactView(null)).toBe('all');
  });
});

describe('isRecentlyAdded', () => {
  it('needs a creation date', () => {
    expect(isRecentlyAdded(contact('Ada', {}, { createdAt: null }), NOW)).toBe(false);
  });
});

describe('contactsInScope', () => {
  const mine = contact('Ada');
  const google = contact('Grace', {}, { providerId: 'google', id: 'c42' });
  const shared = contact('Linus', {}, { ownerId: SOMEONE_ELSE });
  const all = [mine, google, shared];
  const label: Label = {
    id: '4e5f6a7b-8c9d-4e0f-a1b2-c3d4e5f6a7b8',
    name: 'Work',
    color: 'blue',
    members: [{ providerId: 'google', ownerId: ME, contactId: 'c42' }],
  };

  it('keeps every contact for the plain views', () => {
    expect(contactsInScope(all, { view: 'all', accountId: ME })).toEqual(all);
    expect(contactsInScope(all, { view: 'company', accountId: ME })).toEqual(all);
  });

  it("keeps someone else's contacts for the shared view", () => {
    expect(contactsInScope(all, { view: 'shared', accountId: ME })).toEqual([shared]);
  });

  it("keeps a label's contacts, of any provider, whatever the view", () => {
    expect(contactsInScope(all, { view: 'shared', label, accountId: ME })).toEqual([google]);
  });
});
