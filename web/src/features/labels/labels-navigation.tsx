import { entityKey } from '@ismou-workspace/app-react';
import type { Label } from '@ismou-workspace/contacts-contracts/api';
import {
  Button,
  ColorDot,
  type DragItem,
  EntityMenu,
  type EntityMenuAction,
  EntityMenuButton,
  SidebarNavItem,
  SidebarNavNote,
  SidebarNavSection,
  toast,
  useDropTarget,
} from '@ismou-workspace/ui';
import { PencilSimpleIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useMessages } from '../../translations';
import { contactDisplayName } from '../contacts/contact-display-name';
import { type ContactEntity, memberOf } from '../contacts/contact-entity';
import { useContactLocation } from '../contacts/use-contact-location';
import { DeleteLabelDialog } from './delete-label-dialog';
import { LabelDialog } from './label-dialog';
import { holds, labelsOf, useLabels, useSetContactLabels } from './use-labels';

/** What the menu of a label can open. */
type LabelAction = 'edit' | 'delete';

interface LabelItemProps {
  label: Label;
  /** Every contact the account reaches; `undefined` while loading. */
  contacts: ContactEntity[] | undefined;
  onAction: (action: LabelAction) => void;
}

/** One label of the sidebar: opens its contacts, has a menu, and takes contacts dropped on it. */
function LabelItem({ label, contacts, onAction }: LabelItemProps) {
  const t = useMessages();
  const { labelId, labelTo } = useContactLocation();
  const labels = useLabels().data?.labels;
  const setLabels = useSetContactLabels();
  const contactOf = (item: DragItem) =>
    item.type === 'contact'
      ? contacts?.find((contact) => entityKey(contact) === item.id)
      : undefined;
  const drop = useDropTarget({
    id: `label:${label.id}`,
    label: label.name,
    accepts: (item) => {
      const contact = contactOf(item);
      return contact !== undefined && !holds(label, contact);
    },
    onDrop: (item) => {
      const contact = contactOf(item);
      if (!contact) return;
      const name = contactDisplayName(contact.data);
      const labelIds = labelsOf(labels, contact).map(({ id }) => id);
      setLabels.mutate(
        { member: memberOf(contact), labelIds: [...labelIds, label.id] },
        {
          // A drop has no place of its own to show what it did.
          onSuccess: () =>
            toast(t.labels.added(name, label.name), {
              action: {
                label: t.common.undo,
                onClick: () => setLabels.mutate({ member: memberOf(contact), labelIds }),
              },
            }),
          onError: () => toast.error(t.labels.addFailed(name)),
        },
      );
    },
  });
  const actions: EntityMenuAction[] = [
    {
      id: 'edit',
      label: t.common.edit,
      icon: <PencilSimpleIcon />,
      onSelect: () => onAction('edit'),
    },
    {
      id: 'delete',
      label: t.common.delete,
      icon: <TrashIcon />,
      destructive: true,
      onSelect: () => onAction('delete'),
    },
  ];
  const count = contacts?.filter((contact) => holds(label, contact)).length;

  return (
    <EntityMenu label={t.labels.actionsFor(label.name)} actions={actions}>
      <SidebarNavItem
        ref={drop.ref}
        dropState={drop.state}
        asChild
        icon={<ColorDot color={label.color} />}
        active={label.id === labelId}
        badge={count}
        badgeLabel={count === undefined ? undefined : t.labels.contactCount(count)}
        action={<EntityMenuButton size="icon-xs" />}
      >
        <Link to={labelTo(label.id)}>
          <span className="truncate">{label.name}</span>
        </Link>
      </SidebarNavItem>
    </EntityMenu>
  );
}

export interface LabelsNavigationProps {
  /** Every contact the account reaches, to count each label's; `undefined` while loading. */
  contacts: ContactEntity[] | undefined;
}

/**
 * The sidebar's labels: each opens its contacts, and contacts dragged from the list can be
 * dropped on it. Labels are the account's own: anyone reading contacts may organize them.
 */
export function LabelsNavigation({ contacts }: LabelsNavigationProps) {
  const t = useMessages().labels;
  const { labelId, labelTo, viewTo } = useContactLocation();
  const navigate = useNavigate();
  const labels = useLabels().data?.labels;
  const [creating, setCreating] = useState(false);
  const [opened, setOpened] = useState<{ action: LabelAction; label: Label }>();
  const close = (open: boolean) => !open && setOpened(undefined);

  return (
    <>
      <SidebarNavSection
        label={t.section}
        action={
          <Button
            variant="ghost"
            size="icon-xs"
            className="text-muted-foreground"
            aria-label={t.new}
            title={t.new}
            onClick={() => setCreating(true)}
          >
            <PlusIcon />
          </Button>
        }
      >
        {labels?.map((label) => (
          <LabelItem
            key={label.id}
            label={label}
            contacts={contacts}
            onAction={(action) => setOpened({ action, label })}
          />
        ))}
        {labels?.length === 0 && <SidebarNavNote>{t.empty}</SidebarNavNote>}
      </SidebarNavSection>

      <LabelDialog
        open={creating}
        onOpenChange={setCreating}
        onSaved={(label) => navigate(labelTo(label.id))}
      />
      {opened && (
        <>
          <LabelDialog open={opened.action === 'edit'} onOpenChange={close} label={opened.label} />
          <DeleteLabelDialog
            label={opened.label}
            open={opened.action === 'delete'}
            onOpenChange={close}
            onDeleted={() => opened.label.id === labelId && navigate(viewTo('all'))}
          />
        </>
      )}
    </>
  );
}
