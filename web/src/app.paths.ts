import { CONTACT_PAGE_PATH } from '@ismou-workspace/contacts-contracts/api';

/** Pages of the contact web client. */
export const CONTACT_WEB_PATHS = {
  /** The contact list. */
  contacts: '/',
  /** The list with one contact, of any provider, open in the detail panel. */
  contact: CONTACT_PAGE_PATH,
} as const;

/** Query parameters of the contact list, kept across pages so a refresh restores the screen. */
export const CONTACT_WEB_PARAMS = {
  /** The search text (`?q=`). */
  search: 'q',
  /** The list view (`?view=`), see `ContactView`. */
  view: 'view',
  /** The open label (`?label=<id>`): the list shows its contacts only. */
  label: 'label',
} as const;
