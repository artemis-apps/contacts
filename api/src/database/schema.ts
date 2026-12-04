import { platformTables } from '@ismou-workspace/app-server';

/* Every table of the contacts app. Import as a namespace: `import * as schema`. */

export const { appKeys, appSessions, appSignInAttempts } = platformTables;
export { contacts } from '../modules/contacts/contact.entity';
export { labelMembers, labels } from '../modules/labels/label.entity';
