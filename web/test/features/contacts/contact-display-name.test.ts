import { describe, expect, it } from 'vitest';
import { contactDisplayName } from '../../../src/features/contacts/contact-display-name';

describe('contactDisplayName', () => {
  it('joins first and last names', () => {
    expect(contactDisplayName({ firstName: 'Grace', lastName: 'Hopper' })).toBe('Grace Hopper');
    expect(contactDisplayName({ firstName: 'Grace', lastName: '' })).toBe('Grace');
  });
});
