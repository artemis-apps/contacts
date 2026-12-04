import type { Label } from '@ismou-workspace/contacts-contracts/api';
import { Badge, BadgeList, ColorDot } from '@ismou-workspace/ui';

export interface ContactLabelTagsProps {
  labels: readonly Label[];
  /** Names the list, e.g. "Labels". */
  label: string;
}

/** The labels a contact carries, each a tag with its colour. Nothing when it carries none. */
export function ContactLabelTags({ labels, label }: ContactLabelTagsProps) {
  if (labels.length === 0) return null;
  return (
    <BadgeList aria-label={label}>
      {labels.map((carried) => (
        <Badge key={carried.id} variant="tag">
          <ColorDot color={carried.color} />
          {carried.name}
        </Badge>
      ))}
    </BadgeList>
  );
}
