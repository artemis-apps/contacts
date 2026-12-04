import {
  EntityTypeDefinitionSchema,
  levelPermissions,
  shareLevelOf,
  typePermissionsOf,
} from '@ismou-workspace/contracts';
import { describe, expect, it } from 'vitest';
import { ContactInputSchema, contactType } from '../src/index.ts';

describe('contacts.contact', () => {
  it('is a valid definition, its JSON Schema describing the data', () => {
    expect(EntityTypeDefinitionSchema.parse(contactType)).toEqual(contactType);
    expect(contactType.schema).toMatchObject({
      type: 'object',
      properties: expect.objectContaining({ firstName: expect.anything() }),
    });
  });

  it('has its permissions as scopes, and the three share levels', () => {
    expect(typePermissionsOf(contactType)).toEqual([
      'contacts.contact:read',
      'contacts.contact:write',
      'contacts.contact:share',
    ]);
    expect(levelPermissions(contactType, 'writer')).toEqual(['read', 'write']);
    expect(shareLevelOf(contactType, ['share'])).toBe('custom');
    expect(shareLevelOf(contactType, ['write', 'share'])).toBe('manager');
  });

  it('turns empty form values into nulls', () => {
    expect(ContactInputSchema.parse({ firstName: ' Ada ', email: '', birthday: '' })).toEqual({
      firstName: 'Ada',
      lastName: '',
      email: null,
      phone: null,
      company: null,
      birthday: null,
    });
  });
});
