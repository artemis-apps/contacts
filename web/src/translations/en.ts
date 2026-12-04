/**
 * The contact web client's own texts, in English: the source of every other language. Shared
 * texts (`common`, the design system's) come from `@ismou-workspace/translations`.
 */
export const en = {
  layout: {
    appName: 'Contacts',
    readOnly: 'Read-only access',
    search: 'Search contacts',
    navigation: 'Contacts',
    views: 'Views',
    backToContacts: 'Back to contacts',
  },
  contacts: {
    views: {
      all: 'All contacts',
      shared: 'Shared with me',
      recent: 'Recently added',
      company: 'By company',
    },
    viewCounts: {
      all: (count: number) => (count === 1 ? '1 contact' : `${count} contacts`),
      shared: (count: number) =>
        count === 1 ? '1 contact shared with you' : `${count} contacts shared with you`,
      recent: (count: number) => `${count} added in the last 30 days`,
      company: (count: number) => (count === 1 ? '1 company' : `${count} companies`),
    },
    groups: {
      today: 'Today',
      thisWeek: 'This week',
      thisMonth: 'This month',
      noCompany: 'No company',
    },
    list: {
      labelTitle: 'Label',
      people: (count: number) => (count === 1 ? '1 person' : `${count} people`),
      results: (count: number, search: string) =>
        count === 1 ? `1 result for “${search}”` : `${count} results for “${search}”`,
      loading: 'Loading contacts',
      loadFailed: 'Unable to load contacts',
      unavailable: (app: string) => `${app} could not be reached: its contacts are missing.`,
      backToAll: 'Back to all contacts',
      clearSearch: 'Clear search',
      noDetails: 'No details yet',
      actionsFor: (name: string) => `Actions for ${name}`,
      in: (app: string) => `In ${app}`,
    },
    empty: {
      empty: {
        title: 'Your address book is empty',
        description: 'Add the people you work with and keep their details one click away.',
      },
      noResults: {
        title: (search: string) => `No one matches “${search}”`,
        description: 'Try a first or last name, an email address or a company.',
      },
      noRecent: {
        title: 'Nobody new lately',
        description: 'Contacts you add during the last 30 days show up here.',
      },
      noShared: {
        title: 'Nothing shared with you yet',
        description: 'Contacts other people share with you show up here.',
      },
      emptyLabel: {
        title: 'No one carries this label',
        description: 'Label contacts from their details, or drop them on the label.',
      },
      unknownLabel: {
        title: 'This label is no longer here',
        description: 'It may have been deleted.',
      },
    },
    menu: {
      email: 'Send an email',
      call: 'Call',
      openIn: (app: string) => `Open in ${app}`,
      moveTo: 'Move to',
      labels: 'Labels',
    },
    detail: {
      closeContact: 'Close contact',
      email: 'Email',
      call: 'Call',
      loadFailed: 'Unable to load this contact',
      goneTitle: 'This contact is no longer here',
      goneDescription: 'It may have been deleted or moved. Pick someone in the list.',
      sharedWithYou: (level: string) => `Shared with you · ${level}`,
      savedIn: (app: string) => `Saved in ${app}`,
      saveFailed: 'Unable to save this change.',
    },
    fields: {
      firstName: { label: 'First name', placeholder: 'Add a first name' },
      lastName: { label: 'Last name', placeholder: 'Add a last name' },
      email: { label: 'Email', placeholder: 'Add an email' },
      phone: { label: 'Phone', placeholder: 'Add a phone number' },
      company: { label: 'Company', placeholder: 'Add a company' },
      birthday: { label: 'Birthday', placeholder: 'Add a birthday' },
    },
    validation: {
      firstName: 'Enter a first name of at most 100 characters.',
      lastName: 'Use at most 100 characters.',
      email: 'Enter a valid email address.',
      phone: 'Use at most 40 characters.',
      company: 'Use at most 120 characters.',
      birthday: 'Enter a valid date.',
    },
    provenance: {
      addedByYou: 'Added by you via',
      addedByOther: 'Added by another account via',
      updated: (date: string) => `Updated ${date}`,
    },
    avatar: {
      change: 'Change the picture',
      title: 'Contact picture',
      description: (name: string) => `Upload a photo of ${name}, or let us draw a face.`,
    },
    create: {
      action: 'New contact',
      title: 'New contact',
      description: 'Start with a name; add the email, phone and company right after.',
      failed: 'Unable to create the contact',
      submit: 'Create contact',
      saveIn: 'Save in',
    },
    delete: {
      title: (name: string) => `Delete ${name}?`,
      description: 'This contact and every detail saved with it will be permanently deleted.',
      descriptionAt: (app: string) =>
        `This contact will be permanently deleted from ${app}, with every detail saved with it.`,
      failed: 'Unable to delete',
    },
    move: {
      failed: 'Unable to move the contact',
    },
  },
  labels: {
    section: 'Labels',
    new: 'New label',
    empty: 'Label contacts to find them in one click.',
    actionsFor: (name: string) => `Actions for the label ${name}`,
    contactCount: (count: number) => (count === 1 ? '1 contact' : `${count} contacts`),
    added: (name: string, label: string) => `${name} labelled “${label}”`,
    addFailed: (name: string) => `Unable to label ${name}`,
    colors: {
      blue: 'Blue',
      cyan: 'Cyan',
      green: 'Green',
      violet: 'Violet',
      yellow: 'Yellow',
      orange: 'Orange',
      red: 'Red',
    },
    form: {
      createTitle: 'New label',
      editTitle: 'Edit label',
      createDescription: 'Group contacts of every provider under a name and a colour.',
      editDescription: 'Every contact carrying it shows the change.',
      name: 'Name',
      color: 'Colour',
      invalidName: 'Enter a name of at most 60 characters.',
      create: 'Create label',
      failed: 'Unable to save the label',
    },
    delete: {
      title: (name: string) => `Delete the label “${name}”?`,
      description: 'Its contacts stay where they are; only the label goes.',
      failed: 'Unable to delete',
      submit: 'Delete label',
    },
    picker: {
      edit: 'Edit labels',
      title: 'Labels',
      none: 'No label yet.',
      saveFailed: 'Unable to save the labels',
    },
  },
};

export type ContactsMessages = typeof en;
