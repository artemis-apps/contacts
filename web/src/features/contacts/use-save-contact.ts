import type { ContactInput } from '@ismou-workspace/contacts-contracts';
import { useMessages } from '../../translations';
import type { ContactEntity } from './contact-entity';
import { changedInput, validateContactInput } from './contact-form-values';
import { useUpdateContact } from './use-contacts';

/**
 * Saves one change of the contact: its whole input, as `change` leaves it, at its provider.
 * Rejects with the message to show (an invalid `field`, or the provider's refusal).
 */
export function useSaveContact(getContact: () => ContactEntity) {
  const t = useMessages();
  const update = useUpdateContact();

  return async function save(
    field: keyof ContactInput,
    change: (input: ContactInput) => ContactInput,
  ): Promise<void> {
    const contact = getContact();
    const result = validateContactInput(changedInput(contact.data, change), t.contacts.validation);
    if (!result.success) {
      throw new Error(result.fieldErrors[field] ?? Object.values(result.fieldErrors)[0]);
    }
    try {
      // The input as typed: the provider parses it again.
      await update.mutateAsync({ contact, input: changedInput(contact.data, change) });
    } catch (cause) {
      throw new Error(cause instanceof Error ? cause.message : t.contacts.detail.saveFailed);
    }
  };
}
