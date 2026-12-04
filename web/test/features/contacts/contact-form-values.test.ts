import { describe, expect, it } from 'vitest';
import {
  contactFormValues,
  validateContactForm,
} from '../../../src/features/contacts/contact-form-values';
import { en } from '../../../src/translations/en';
import { contactData } from '../../support/contact-fixtures';

const CONTACT = contactData({ email: 'grace@example.com', company: 'US Navy' });

describe('validateContactForm', () => {
  it('requires a first name', () => {
    const result = validateContactForm(
      { ...contactFormValues(), firstName: '   ' },
      en.contacts.validation,
    );

    expect(result).toEqual({
      success: false,
      fieldErrors: { firstName: 'Enter a first name of at most 100 characters.' },
    });
  });

  it('rejects an invalid email', () => {
    const result = validateContactForm(
      {
        ...contactFormValues(),
        firstName: 'Grace',
        email: 'grace@',
      },
      en.contacts.validation,
    );

    expect(result.success).toBe(false);
    if (result.success) return;
    expect(result.fieldErrors).toEqual({ email: 'Enter a valid email address.' });
  });

  it('trims values and turns empty optional fields into null', () => {
    const result = validateContactForm(
      {
        ...contactFormValues(),
        firstName: ' Grace ',
        company: '  ',
      },
      en.contacts.validation,
    );

    expect(result).toEqual({
      success: true,
      data: {
        firstName: 'Grace',
        lastName: '',
        email: null,
        phone: null,
        company: null,
        birthday: null,
      },
    });
  });
});

describe('contactFormValues', () => {
  it('starts from the edited contact, with empty text for missing fields', () => {
    expect(contactFormValues(CONTACT)).toEqual({
      firstName: 'Grace',
      lastName: 'Hopper',
      email: 'grace@example.com',
      phone: '',
      company: 'US Navy',
      birthday: '',
    });
  });
});
