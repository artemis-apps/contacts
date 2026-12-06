import {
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
  Input,
  SelectOptions,
  Stack,
} from '@ismou-workspace/ui';
import { TagSimpleIcon } from '@phosphor-icons/react';
import { type FormEvent, useId, useState } from 'react';
import { useMessages } from '../../translations';

export interface ContactTypeMenuProps<Type extends string> {
  /** The types to offer, `custom` last. */
  types: readonly Type[];
  /** What each type is called. */
  names: Record<Type, string>;
  value: Type;
  /** The words of a custom type. */
  label: string | null;
  /** Saves the chosen type (and its words, for `custom`). */
  onChange: (type: Type, label: string | null) => Promise<void>;
}

/**
 * The type of one value (Work, Mobile...): a menu of the types; `custom` asks for its words.
 */
export function ContactTypeMenu<Type extends string>({
  types,
  names,
  value,
  label,
  onChange,
}: ContactTypeMenuProps<Type>) {
  const messages = useMessages();
  const t = messages.contacts.types;
  const [asking, setAsking] = useState(false);
  const [words, setWords] = useState('');
  const [error, setError] = useState<Error | null>(null);
  const [pending, setPending] = useState(false);
  const id = useId();

  async function choose(type: Type, chosenLabel: string | null) {
    setPending(true);
    try {
      await onChange(type, chosenLabel);
      setAsking(false);
      setError(null);
    } catch (cause) {
      setError(cause as Error);
    } finally {
      setPending(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (words.trim()) void choose('custom' as Type, words.trim());
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon-sm" title={t.change} aria-label={t.change}>
            <TagSimpleIcon />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <SelectOptions
            value={value}
            options={types.map((type) => ({ value: type, label: names[type] }))}
            onValueChange={(next) => {
              if (next === 'custom') {
                setWords(value === 'custom' ? (label ?? '') : '');
                setAsking(true);
              } else if (next !== value) {
                void choose(next as Type, null);
              }
            }}
          />
        </DropdownMenuContent>
      </DropdownMenu>
      <Dialog open={asking} onOpenChange={setAsking}>
        <DialogContent className="sm:max-w-sm">
          <Stack asChild gap="lg">
            <form noValidate onSubmit={handleSubmit}>
              <DialogHeader>
                <DialogTitle>{t.customTitle}</DialogTitle>
                <DialogDescription>{t.customDescription}</DialogDescription>
              </DialogHeader>
              <FormField label={t.customLabel} htmlFor={id}>
                <Input
                  id={id}
                  value={words}
                  maxLength={60}
                  onChange={(event) => setWords(event.target.value)}
                  autoComplete="off"
                  autoFocus
                />
              </FormField>
              <ErrorAlert title={t.customTitle} error={error} />
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">{messages.common.cancel}</Button>
                </DialogClose>
                <Button type="submit" loading={pending} disabled={!words.trim()}>
                  {t.customSave}
                </Button>
              </DialogFooter>
            </form>
          </Stack>
        </DialogContent>
      </Dialog>
    </>
  );
}
