import { describe, expect, it } from 'vitest';
import { openStacks } from './openStacks.svelte.ts';

describe('util: openStacks', () => {
  it('should start with every stack closed', () => {
    expect(openStacks().isOpen('stack-1')).toBe(false);
  });

  it('should open a stack when toggled once', () => {
    const stacks = openStacks();

    stacks.toggle('stack-1');

    expect(stacks.isOpen('stack-1')).toBe(true);
  });

  it('should close a stack when toggled twice', () => {
    const stacks = openStacks();

    stacks.toggle('stack-1');
    stacks.toggle('stack-1');

    expect(stacks.isOpen('stack-1')).toBe(false);
  });

  it('should keep other stacks untouched', () => {
    const stacks = openStacks();

    stacks.toggle('stack-1');

    expect(stacks.isOpen('stack-2')).toBe(false);
  });
});
