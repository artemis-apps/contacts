import type { RouteObject } from 'react-router';
import { CONTACT_WEB_PATHS } from './app.paths';
import { ContactsLayout } from './features/layout/contacts-layout';
import { ContactPage } from './pages/contact.page';
import { ContactsPage } from './pages/contacts.page';
import { ErrorPage } from './pages/error.page';

export const appRoutes: RouteObject[] = [
  {
    Component: ContactsLayout,
    ErrorBoundary: ErrorPage,
    children: [
      {
        path: CONTACT_WEB_PATHS.contacts,
        Component: ContactsPage,
        // The detail renders beside the list, so the list keeps its scroll and focus.
        children: [{ path: CONTACT_WEB_PATHS.contact, Component: ContactPage }],
      },
    ],
  },
];
