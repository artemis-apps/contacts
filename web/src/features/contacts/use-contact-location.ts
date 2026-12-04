import { fillPath } from '@ismou-workspace/contracts';
import { useCallback, useMemo } from 'react';
import { type To, useMatch, useNavigate, useSearchParams } from 'react-router';
import { CONTACT_WEB_PARAMS, CONTACT_WEB_PATHS } from '../../app.paths';
import type { ContactEntity, ContactRef } from './contact-entity';
import { type ContactView, parseContactView } from './contact-groups';

/**
 * The screen state carried by the URL: the search, the view or the label, and the open contact
 * (of any provider). Links built here keep the search, the view and the label, so opening or
 * closing a contact never resets the list.
 */
export function useContactLocation() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const match = useMatch(CONTACT_WEB_PATHS.contact);

  const search = params.get(CONTACT_WEB_PARAMS.search) ?? '';
  const view = parseContactView(params.get(CONTACT_WEB_PARAMS.view));
  /** A label replaces the view: its contacts, alphabetically. */
  const labelId = params.get(CONTACT_WEB_PARAMS.label) ?? undefined;
  const { providerId, ownerId, contactId } = match?.params ?? {};
  const selected = useMemo<ContactRef | undefined>(
    () => (providerId && ownerId && contactId ? { providerId, ownerId, contactId } : undefined),
    [providerId, ownerId, contactId],
  );
  const query = params.toString();
  const pathname = match ? match.pathname : CONTACT_WEB_PATHS.contacts;

  const contactTo = useCallback(
    (contact: Pick<ContactEntity, 'providerId' | 'ownerId' | 'id'>): To => ({
      pathname: fillPath(CONTACT_WEB_PATHS.contact, {
        providerId: contact.providerId,
        ownerId: contact.ownerId,
        contactId: contact.id,
      }),
      search: query,
    }),
    [query],
  );

  const listTo = useMemo<To>(
    () => ({ pathname: CONTACT_WEB_PATHS.contacts, search: query }),
    [query],
  );

  /** Same page, other view (the open contact stays open), out of any label. */
  const viewTo = useCallback(
    (nextView: ContactView): To => {
      const next = new URLSearchParams(query);
      next.delete(CONTACT_WEB_PARAMS.label);
      if (nextView === 'all') next.delete(CONTACT_WEB_PARAMS.view);
      else next.set(CONTACT_WEB_PARAMS.view, nextView);
      return { pathname, search: next.toString() };
    },
    [query, pathname],
  );

  /** Same page, the contacts of a label (the open contact stays open). */
  const labelTo = useCallback(
    (nextLabelId: string): To => {
      const next = new URLSearchParams(query);
      next.delete(CONTACT_WEB_PARAMS.view);
      next.set(CONTACT_WEB_PARAMS.label, nextLabelId);
      return { pathname, search: next.toString() };
    },
    [query, pathname],
  );

  const setSearch = useCallback(
    (value: string) =>
      setParams(
        (current) => {
          const next = new URLSearchParams(current);
          if (value) next.set(CONTACT_WEB_PARAMS.search, value);
          else next.delete(CONTACT_WEB_PARAMS.search);
          return next;
        },
        { replace: true },
      ),
    [setParams],
  );

  const openContact = useCallback(
    (contact: Pick<ContactEntity, 'providerId' | 'ownerId' | 'id'>) => navigate(contactTo(contact)),
    [navigate, contactTo],
  );
  const closeContact = useCallback(() => navigate(listTo), [navigate, listTo]);

  return {
    search,
    view,
    labelId,
    selected,
    contactTo,
    listTo,
    viewTo,
    labelTo,
    setSearch,
    openContact,
    closeContact,
  };
}
