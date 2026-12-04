import {
  Button,
  ColorDot,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  toast,
} from '@ismou-workspace/ui';
import { PlusIcon, TagIcon } from '@phosphor-icons/react';
import { useState } from 'react';
import { useMessages } from '../../translations';
import { type ContactEntity, memberOf } from '../contacts/contact-entity';
import { LabelDialog } from './label-dialog';
import { labelsOf, useLabels, useSetContactLabels } from './use-labels';

export interface ContactLabelsPickerProps {
  contact: ContactEntity;
}

/** Puts the contact under labels, or takes it out: each label is a menu toggle, saved at once. */
export function ContactLabelsPicker({ contact }: ContactLabelsPickerProps) {
  const t = useMessages();
  const labels = useLabels().data?.labels;
  const setLabels = useSetContactLabels();
  const [creating, setCreating] = useState(false);
  const carried = labelsOf(labels, contact).map((label) => label.id);

  const save = (labelIds: string[]) =>
    setLabels.mutate(
      { member: memberOf(contact), labelIds },
      { onError: () => toast.error(t.labels.picker.saveFailed) },
    );

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm">
            <TagIcon />
            {t.labels.picker.edit}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuLabel>{t.labels.picker.title}</DropdownMenuLabel>
          {labels?.length === 0 && (
            <DropdownMenuItem disabled>{t.labels.picker.none}</DropdownMenuItem>
          )}
          {labels?.map((label) => (
            <DropdownMenuCheckboxItem
              key={label.id}
              checked={carried.includes(label.id)}
              disabled={setLabels.isPending}
              onCheckedChange={(checked) =>
                save(checked ? [...carried, label.id] : carried.filter((id) => id !== label.id))
              }
            >
              <ColorDot color={label.color} />
              {label.name}
            </DropdownMenuCheckboxItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => setCreating(true)}>
            <PlusIcon />
            {t.labels.new}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <LabelDialog
        open={creating}
        onOpenChange={setCreating}
        onSaved={(label) => save([...carried, label.id])}
      />
    </>
  );
}
