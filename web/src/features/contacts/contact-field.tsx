import { InlineField } from '@ismou-workspace/ui';
import type * as React from 'react';
import { useState } from 'react';
import { useMessages } from '../../translations';
import type { ContactEntity } from './contact-entity';
import {
  type ContactFormValues,
  contactFormValues,
  validateContactForm,
} from './contact-form-values';
import { useUpdateContact } from './use-contacts';

export type ContactFieldName = keyof ContactFormValues;

export interface ContactFieldProps {
  /** Reads the contact at commit time, so a save never resends a value another field changed. */
  getContact: () => ContactEntity;
  name: ContactFieldName;
  label: string;
  /** Before the field; `null` keeps its room empty, to line up with fields that have one. */
  icon: React.ReactNode;
  placeholder: string;
  type?: 'text' | 'email' | 'tel' | 'date';
  autoComplete?: string;
  /** Whether the contact can be updated here: otherwise, the value is plain text. */
  canWrite: boolean;
  className?: string;
}

/**
 * One value of the contact. Editing it updates the whole contact at its provider (an update
 * replaces every field); invalid values and errors are shown under the field, which stays open.
 */
export function ContactField({
  getContact,
  name,
  label,
  icon,
  placeholder,
  type,
  autoComplete,
  canWrite,
  className,
}: ContactFieldProps) {
  const t = useMessages();
  const update = useUpdateContact();
  const [error, setError] = useState<string>();
  const value = contactFormValues(getContact().data)[name];

  async function commit(next: string) {
    const contact = getContact();
    const result = validateContactForm(
      { ...contactFormValues(contact.data), [name]: next },
      t.contacts.validation,
    );
    if (!result.success) {
      const message = result.fieldErrors[name] ?? Object.values(result.fieldErrors)[0];
      setError(message);
      throw new Error(message);
    }
    try {
      await update.mutateAsync({ contact, input: result.data });
      setError(undefined);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : t.contacts.detail.saveFailed);
      throw cause;
    }
  }

  return (
    <InlineField
      className={className}
      icon={icon}
      label={label}
      value={value}
      placeholder={placeholder}
      type={type}
      autoComplete={autoComplete}
      readOnly={!canWrite}
      error={error}
      onCommit={commit}
      // Escape restores the saved value, so its error no longer applies.
      onCancel={() => setError(undefined)}
    />
  );
}
