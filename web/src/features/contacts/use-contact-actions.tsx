import { useAppSession } from '@ismou-workspace/app-react';
import type { ProviderSummary } from '@ismou-workspace/contracts';
import type { EntityMenuAction } from '@ismou-workspace/ui';
import {
  ArrowSquareOutIcon,
  ArrowsLeftRightIcon,
  EnvelopeSimpleIcon,
  PhoneIcon,
  TagIcon,
  TrashIcon,
} from '@phosphor-icons/react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useMessages } from '../../translations';
import { labelsOf, useLabels, useSetContactLabels } from '../labels/use-labels';
import { type ContactEntity, isContact, memberOf } from './contact-entity';
import { DeleteContactDialog } from './delete-contact-dialog';
import { useContactAbility, useCreatableProviders } from './use-contact-abilities';
import { useContactLocation } from './use-contact-location';
import { providerOf, useAllContacts, useMoveContact } from './use-contacts';

/** Where an action list is shown: the list offers to open the contact, its panel doesn't. */
export interface ContactActionsContext {
  inDetail?: boolean;
}

/**
 * The menu of a contact (right-click or "More", in the list and in its panel): only what its
 * provider implements and the account may do. Render `dialogs` once: the menu opens them.
 */
export function useContactActions() {
  const t = useMessages();
  const { account, appId } = useAppSession();
  const { contactTo, selected, closeContact, openContact } = useContactLocation();
  const navigate = useNavigate();
  const providers = useAllContacts().data?.providers;
  const creatable = useCreatableProviders();
  const can = useContactAbility();
  const labels = useLabels().data?.labels;
  const setLabels = useSetContactLabels();
  const move = useMoveContact();
  const [deleting, setDeleting] = useState<ContactEntity>();

  /** Other providers it can move to: only the account's own contacts move, to its own providers. */
  function moveTargets(contact: ContactEntity, provider: ProviderSummary | undefined) {
    if (contact.ownerId !== account.id || !can(contact, provider, 'delete')) return [];
    return creatable.filter((target) => target.id !== contact.providerId);
  }

  function toggleLabel(contact: ContactEntity, labelId: string) {
    const current = labelsOf(labels, contact).map((label) => label.id);
    const labelIds = current.includes(labelId)
      ? current.filter((id) => id !== labelId)
      : [...current, labelId];
    setLabels.mutate({ member: memberOf(contact), labelIds });
  }

  function moveTo(contact: ContactEntity, target: ProviderSummary) {
    move.mutate(
      { contact, to: target },
      {
        // The open contact follows itself to its new provider.
        onSuccess: (moved) => isContact(contact, selected) && openContact(moved),
      },
    );
  }

  function actionsFor(
    contact: ContactEntity,
    { inDetail = false }: ContactActionsContext = {},
  ): EntityMenuAction[] {
    const provider = providerOf(providers, contact);
    const { email, phone } = contact.data;
    const actions: EntityMenuAction[] = [];
    if (!inDetail) {
      actions.push({
        id: 'open',
        label: t.common.open,
        icon: <ArrowSquareOutIcon />,
        onSelect: () => navigate(contactTo(contact)),
      });
    }
    if (email) {
      actions.push({
        id: 'email',
        label: t.contacts.menu.email,
        icon: <EnvelopeSimpleIcon />,
        onSelect: () => window.open(`mailto:${email}`, '_self'),
      });
    }
    if (phone) {
      actions.push({
        id: 'call',
        label: t.contacts.menu.call,
        icon: <PhoneIcon />,
        onSelect: () => window.open(`tel:${phone.replace(/\s+/g, '')}`, '_self'),
      });
    }
    const { url } = contact;
    if (provider && provider.id !== appId && url) {
      actions.push({
        id: 'open-in',
        label: t.contacts.menu.openIn(provider.name),
        icon: <ArrowSquareOutIcon />,
        onSelect: () => window.open(url, '_blank', 'noopener,noreferrer'),
      });
    }
    if (labels && labels.length > 0) {
      const carried = labelsOf(labels, contact);
      actions.push({
        id: 'labels',
        label: t.contacts.menu.labels,
        icon: <TagIcon />,
        choices: labels.map((label) => ({
          id: label.id,
          label: label.name,
          checked: carried.includes(label),
          onSelect: () => toggleLabel(contact, label.id),
        })),
      });
    }
    const targets = moveTargets(contact, provider);
    if (targets.length > 0) {
      actions.push({
        id: 'move',
        label: t.contacts.menu.moveTo,
        icon: <ArrowsLeftRightIcon />,
        choices: targets.map((target) => ({
          id: target.id,
          label: target.name,
          onSelect: () => moveTo(contact, target),
        })),
      });
    }
    if (can(contact, provider, 'delete')) {
      actions.push({
        id: 'delete',
        label: t.common.delete,
        icon: <TrashIcon />,
        destructive: true,
        onSelect: () => setDeleting(contact),
      });
    }
    return actions;
  }

  const dialogs = deleting && (
    <DeleteContactDialog
      contact={deleting}
      provider={providerOf(providers, deleting)}
      open
      onOpenChange={(open) => !open && setDeleting(undefined)}
      onDeleted={() => isContact(deleting, selected) && closeContact()}
    />
  );

  return {
    actionsFor,
    dialogs,
    moving: move.isPending,
    moveError: move.error,
    labelError: setLabels.error,
  };
}
