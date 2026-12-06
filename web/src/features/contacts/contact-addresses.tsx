import {
  CONTACT_ADDRESS_TYPES,
  CONTACT_LIST_MAX,
  type ContactAddress,
  type ContactAddressType,
} from '@ismou-workspace/contacts-contracts';
import { Button, FormGrid, InlineField, Stack } from '@ismou-workspace/ui';
import { PlusIcon, XIcon } from '@phosphor-icons/react';
import type * as React from 'react';
import { useState } from 'react';
import { useMessages } from '../../translations';
import type { ContactEntity } from './contact-entity';
import { ContactTypeMenu } from './contact-type-menu';
import { useSaveContact } from './use-save-contact';

/** The parts of an address edited under its street, in this order. */
const PARTS = ['postalCode', 'city', 'region', 'country', 'poBox', 'neighborhood'] as const;

type AddressPart = 'street' | (typeof PARTS)[number];

const EMPTY_ADDRESS: ContactAddress = {
  street: null,
  poBox: null,
  neighborhood: null,
  city: null,
  region: null,
  postalCode: null,
  country: null,
  type: 'home',
  label: null,
};

export interface ContactAddressesProps {
  getContact: () => ContactEntity;
  icon: React.ReactNode;
  canWrite: boolean;
}

/**
 * The contact's postal addresses: each a street with its type menu and remove button, its other
 * parts below. A new address starts blank, saved once one of its parts is.
 */
export function ContactAddresses({ getContact, icon, canWrite }: ContactAddressesProps) {
  const t = useMessages().contacts;
  const save = useSaveContact(getContact);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<{ index: number; message: string }>();
  const addresses = getContact().data.addresses;

  async function saveAddresses(
    index: number,
    change: (addresses: ContactAddress[]) => ContactAddress[],
  ) {
    try {
      await save('addresses', (input) => ({
        ...input,
        addresses: change([...getContact().data.addresses]),
      }));
      setError(undefined);
    } catch (cause) {
      setError({ index, message: (cause as Error).message });
      throw cause;
    }
  }

  const replace = (index: number, change: Partial<ContactAddress>) =>
    saveAddresses(index, (current) =>
      index < current.length
        ? current.map((address, at) => (at === index ? { ...address, ...change } : address))
        : [...current, { ...EMPTY_ADDRESS, ...change }],
    );

  if (!canWrite && addresses.length === 0) return null;

  const shown = adding ? [...addresses, EMPTY_ADDRESS] : addresses;
  return (
    <Stack gap="lg">
      {shown.map((address, index) => {
        const isNew = index === addresses.length;
        const names = t.types.addresses;
        const typeName =
          address.type === 'custom' && address.label ? address.label : names[address.type];
        const part = (name: AddressPart, label: string, className?: string) => (
          <InlineField
            key={name}
            className={className}
            label={label}
            value={address[name] ?? ''}
            placeholder={label}
            autoComplete="off"
            readOnly={!canWrite}
            onCommit={async (text) => {
              await replace(index, { [name]: text || null });
              if (isNew) setAdding(false);
            }}
          />
        );
        return (
          <Stack key={index} gap="sm">
            <div className="flex min-w-0 items-start gap-1">
              <InlineField
                className="flex-1"
                icon={index === 0 ? icon : null}
                label={typeName}
                value={address.street ?? ''}
                placeholder={t.fields.addresses.street}
                autoComplete="off"
                readOnly={!canWrite}
                error={error?.index === index ? error.message : undefined}
                onCommit={async (text) => {
                  await replace(index, { street: text || null });
                  if (isNew) setAdding(false);
                }}
              />
              {canWrite && (
                <div className="mt-5 flex">
                  <ContactTypeMenu<ContactAddressType>
                    types={CONTACT_ADDRESS_TYPES}
                    names={names}
                    value={address.type}
                    label={address.label}
                    onChange={async (type, label) => {
                      await replace(index, { type, label });
                      if (isNew) setAdding(false);
                    }}
                  />
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    title={t.types.remove}
                    aria-label={`${t.types.remove} ${typeName}`}
                    onClick={() => {
                      if (isNew) setAdding(false);
                      else
                        void saveAddresses(index, (current) =>
                          current.filter((_, at) => at !== index),
                        ).catch(() => undefined);
                    }}
                  >
                    <XIcon />
                  </Button>
                </div>
              )}
            </div>
            {/* Under the street, past the room of its icon. */}
            <FormGrid className="pl-7">
              {PARTS.filter(
                // A PO box and a neighborhood show once known: few addresses have them.
                (name) => (name !== 'poBox' && name !== 'neighborhood') || address[name] !== null,
              ).map((name) => part(name, t.fields.addresses[name]))}
            </FormGrid>
          </Stack>
        );
      })}
      {canWrite && !adding && addresses.length < CONTACT_LIST_MAX && (
        <div className="flex items-center gap-3">
          <span aria-hidden className="size-4 shrink-0" />
          <Button variant="ghost" size="sm" onClick={() => setAdding(true)}>
            <PlusIcon />
            {t.fields.addresses.add}
          </Button>
        </div>
      )}
    </Stack>
  );
}
