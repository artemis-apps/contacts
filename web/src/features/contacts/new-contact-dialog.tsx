import type { ContactInputSchema } from '@ismou-workspace/contacts-contracts';
import type { ProviderSummary } from '@ismou-workspace/contracts';
import {
  AppLogo,
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  ErrorAlert,
  FormField,
  FormGrid,
  Input,
  SelectButton,
  SelectOptions,
  SelectValue,
  Stack,
} from '@ismou-workspace/ui';
import type { FieldErrors } from '@ismou-workspace/web-kit';
import { type FormEvent, useState } from 'react';
import { useMessages } from '../../translations';
import type { ContactEntity } from './contact-entity';
import { contactFormValues, validateContactForm } from './contact-form-values';
import { useCreateContact } from './use-contacts';

interface NewContactFormProps {
  /** Where it can go, in the core's order: the first is picked. */
  providers: readonly ProviderSummary[];
  onCreated: (contact: ContactEntity) => void;
}

function NewContactForm({ providers, onCreated }: NewContactFormProps) {
  const t = useMessages();
  const create = useCreateContact();
  const [providerId, setProviderId] = useState(providers[0]?.id ?? '');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<typeof ContactInputSchema>>({});
  const options = providers.map((provider) => ({
    value: provider.id,
    label: provider.name,
    icon: <AppLogo src={provider.iconUrl} name={provider.name} size="inline" />,
  }));
  const chosen = options.find((option) => option.value === providerId);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = validateContactForm(
      { ...contactFormValues(), firstName, lastName },
      t.contacts.validation,
    );
    if (!result.success) {
      setFieldErrors(result.fieldErrors);
      return;
    }
    setFieldErrors({});
    create.mutate(
      { providerId, input: result.data },
      { onSuccess: ({ entity }) => onCreated(entity) },
    );
  }

  return (
    <Stack asChild gap="lg">
      <form noValidate onSubmit={handleSubmit}>
        <DialogHeader>
          <DialogTitle>{t.contacts.create.title}</DialogTitle>
          <DialogDescription>{t.contacts.create.description}</DialogDescription>
        </DialogHeader>
        <FormGrid>
          <FormField
            label={t.contacts.fields.firstName.label}
            htmlFor="new-contact-first-name"
            error={fieldErrors.firstName}
          >
            <Input
              id="new-contact-first-name"
              value={firstName}
              onChange={(event) => setFirstName(event.target.value)}
              autoComplete="off"
              autoFocus
            />
          </FormField>
          <FormField
            label={t.contacts.fields.lastName.label}
            htmlFor="new-contact-last-name"
            error={fieldErrors.lastName}
          >
            <Input
              id="new-contact-last-name"
              value={lastName}
              onChange={(event) => setLastName(event.target.value)}
              autoComplete="off"
            />
          </FormField>
        </FormGrid>
        {options.length > 1 && chosen && (
          <FormField label={t.contacts.create.saveIn} htmlFor="new-contact-provider">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SelectButton id="new-contact-provider" className="self-start">
                  <SelectValue option={chosen} />
                </SelectButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <SelectOptions value={providerId} options={options} onValueChange={setProviderId} />
              </DropdownMenuContent>
            </DropdownMenu>
          </FormField>
        )}
        <ErrorAlert title={t.contacts.create.failed} error={create.error} />
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">{t.common.cancel}</Button>
          </DialogClose>
          <Button type="submit" loading={create.isPending}>
            {t.contacts.create.submit}
          </Button>
        </DialogFooter>
      </form>
    </Stack>
  );
}

export interface NewContactDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The providers taking new contacts; a select offers them when there are several. */
  providers: readonly ProviderSummary[];
  /** Called with the created contact, once the dialog is closed. */
  onCreated: (contact: ContactEntity) => void;
}

/** Creates a contact from its name, at a provider; the rest is filled in place, in its panel. */
export function NewContactDialog({
  open,
  onOpenChange,
  providers,
  onCreated,
}: NewContactDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {/* Remounted on every opening, so it always starts blank. */}
        <NewContactForm
          providers={providers}
          onCreated={(contact) => {
            onOpenChange(false);
            onCreated(contact);
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
