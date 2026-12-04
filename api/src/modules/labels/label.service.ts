import type { Label, LabelFields, LabelMember } from '@ismou-workspace/contacts-contracts/api';
import { HTTPException } from 'hono/http-exception';
import type { LabelRepository } from './label.repository';

const notFound = () => new HTTPException(404, { message: 'Label not found.' });

export interface LabelServiceOptions {
  labels: LabelRepository;
}

/**
 * Each account's labels, on contacts of any provider. They hold references only: whether the
 * account still reaches a contact is the core's business when the web client lists them.
 */
export function createLabelService({ labels }: LabelServiceOptions) {
  function getLabel(accountId: string, labelId: string): Label {
    const label = labels.find(accountId, labelId);
    if (!label) throw notFound();
    return label;
  }

  return {
    list(accountId: string): Label[] {
      return labels.listByAccount(accountId);
    },

    create(accountId: string, fields: LabelFields): Label {
      return labels.create(accountId, fields);
    },

    update(accountId: string, labelId: string, fields: LabelFields): Label {
      if (!labels.update(accountId, labelId, fields)) throw notFound();
      return getLabel(accountId, labelId);
    },

    delete(accountId: string, labelId: string): void {
      if (!labels.delete(accountId, labelId)) throw notFound();
    },

    /** The labels one contact carries, all of them: every id must be one of the account's labels. */
    setMemberLabels(accountId: string, member: LabelMember, labelIds: readonly string[]): Label[] {
      const unique = [...new Set(labelIds)];
      for (const labelId of unique) getLabel(accountId, labelId);
      labels.replaceMemberLabels(accountId, member, unique);
      return labels.listByAccount(accountId);
    },

    /** A contact moved to another provider keeps its labels; a deleted one (`to: null`) leaves them. */
    moveMember(accountId: string, from: LabelMember, to: LabelMember | null): void {
      labels.replaceMember(accountId, from, to);
    },

    /**
     * A deleted account: its labels go, and so do the references, in anyone's labels, to the
     * contacts it owned (no provider answers for them any more).
     */
    deleteForAccount(accountId: string): void {
      labels.deleteByAccount(accountId);
      labels.deleteMembersOwnedBy(accountId);
    },
  };
}

export type LabelService = ReturnType<typeof createLabelService>;
