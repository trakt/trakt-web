import { render } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import DefineContextHarness from '$test/beds/context/DefineContextHarness.svelte';

describe('util: defineContext', () => {
  it('should return undefined from find when nothing was provided', () => {
    const { getByTestId } = render(DefineContextHarness, {
      props: { mode: 'find' },
    });

    expect(getByTestId('value').textContent).toBe('missing');
  });

  it('should create the context when no ancestor provided one', () => {
    const { getByTestId } = render(DefineContextHarness, {
      props: { mode: 'provide' },
    });

    expect(getByTestId('value').textContent).toBe('created');
  });

  it('should reuse the ancestor context in provide', () => {
    const { getByTestId } = render(DefineContextHarness, {
      props: { mode: 'nested' },
    });

    expect(getByTestId('value').textContent).toBe('ancestor');
  });
});
