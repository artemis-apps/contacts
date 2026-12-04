import { Fab } from '@ismou-workspace/ui';
import { UserPlusIcon } from '@phosphor-icons/react';
import { useState } from 'react';
import { useMessages } from '../../translations';
import { NewContactDialog } from './new-contact-dialog';
import { useCreatableProviders } from './use-contact-abilities';
import { useContactLocation } from './use-contact-location';

/**
 * The page's add action, where some provider takes new contacts: opens the creation dialog,
 * then the created contact.
 */
export function NewContactFab() {
  const t = useMessages();
  const [open, setOpen] = useState(false);
  const { openContact } = useContactLocation();
  const providers = useCreatableProviders();
  if (providers.length === 0) return null;

  return (
    <>
      <Fab
        label={t.contacts.create.action}
        icon={<UserPlusIcon />}
        extended
        onClick={() => setOpen(true)}
      />
      <NewContactDialog
        open={open}
        onOpenChange={setOpen}
        providers={providers}
        onCreated={openContact}
      />
    </>
  );
}
