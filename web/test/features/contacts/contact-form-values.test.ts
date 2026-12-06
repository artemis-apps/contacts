import { describe, expect, it } from 'vitest';
import {
  changedInput,
  contactText,
  validateContactInput,
} from '../../../src/features/contacts/contact-form-values';
import { en } from '../../../src/translations/en';
import { contactData } from '../../support/contact-fixtures';

const CONTACT = contactData({ email: 'grace@example.com', company: 'US Navy' });

describe('validateContactInput', () => {
  it('requires a first name', () => {
    const result = validateContactInput({ firstName: '   ' }, en.contacts.validation);

    expect(result).toEqual({
      success: false,
      fieldErrors: { firstName: 'Enter a first name of at most 100 characters.' },
    });
  });

  it('says which list holds an invalid value', () => {
    const result = validateContactInput(
      { firstName: 'Grace', emails: [{ address: 'grace@', type: 'work' }] },
      en.contacts.validation,
    );

    expect(result.success).toBe(false);
    if (result.success) return;
    expect(result.fieldErrors).toEqual({ emails: 'Enter a valid email address.' });
  });

  it('trims values and turns empty optional fields into null', () => {
    const result = validateContactInput(
      { firstName: ' Grace ', company: '  ', note: '' },
      en.contacts.validation,
    );

    expect(result).toMatchObject({
      success: true,
      data: { firstName: 'Grace', lastName: '', company: null, note: null },
    });
  });
});

describe('changedInput', () => {
  it('starts from the whole contact, its lists included', () => {
    const input = changedInput(CONTACT, (current) => ({ ...current, nickname: 'Amazing' }));
    expect(input).toMatchObject({
      firstName: 'Grace',
      nickname: 'Amazing',
      company: 'US Navy',
      emails: [{ address: 'grace@example.com', type: 'other', label: null }],
    });
  });
});

describe('contactText', () => {
  it('is empty for missing fields', () => {
    expect(contactText(CONTACT, 'company')).toBe('US Navy');
    expect(contactText(CONTACT, 'middleName')).toBe('');
  });
});
