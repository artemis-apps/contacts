import { useAppSession } from '@ismou-workspace/app-react';
import type { ProviderSummary } from '@ismou-workspace/contracts';
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  ErrorAlert,
} from '@ismou-workspace/ui';
import { useMessages } from '../../translations';
import { contactDisplayName } from './contact-display-name';
import type { ContactEntity } from './contact-entity';
import { useDeleteContact } from './use-contacts';

export interface DeleteContactDialogProps {
  contact: ContactEntity;
  provider: ProviderSummary | undefined;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Called once the contact is deleted. */
  onDeleted: () => void;
}

export function DeleteContactDialog({
  contact,
  provider,
  open,
  onOpenChange,
  onDeleted,
}: DeleteContactDialogProps) {
  const t = useMessages();
  const { appId } = useAppSession();
  const remove = useDeleteContact();

  function handleOpenChange(nextOpen: boolean) {
    remove.reset();
    onOpenChange(nextOpen);
  }

  async function handleDelete() {
    try {
      // `mutateAsync` resolves even if the deletion unmounts this dialog first.
      await remove.mutateAsync(contact);
    } catch {
      return; // Shown by the alert below.
    }
    onOpenChange(false);
    onDeleted();
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t.contacts.delete.title(contactDisplayName(contact.data))}</DialogTitle>
          <DialogDescription>
            {provider && provider.id !== appId
              ? t.contacts.delete.descriptionAt(provider.name)
              : t.contacts.delete.description}
          </DialogDescription>
        </DialogHeader>
        <ErrorAlert title={t.contacts.delete.failed} error={remove.error} />
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">{t.common.cancel}</Button>
          </DialogClose>
          <Button variant="destructive" loading={remove.isPending} onClick={handleDelete}>
            {t.common.delete}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
