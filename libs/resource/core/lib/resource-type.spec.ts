import { describe, expect, it } from 'vitest';
import { getResourceKind, ResourceType } from './resource-type';

describe(getResourceKind.name, () => {
  it('maps types to the kinds of the library', () => {
    expect(getResourceKind(ResourceType.ExternalVideo)).toBe('video');
    expect(getResourceKind(ResourceType.Music)).toBe('music');
    expect(getResourceKind(ResourceType.Talk)).toBe('talk');
    expect(getResourceKind(ResourceType.Show)).toBe('show');
    expect(getResourceKind(ResourceType.BlogPost)).toBe('article');
  });
});
