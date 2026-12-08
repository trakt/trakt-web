import { afterEach, describe, expect, it } from 'vitest';
import { trapFocus } from './trapFocus.ts';

function setup() {
  document.body.innerHTML = `
    <button id="opener">Open</button>
    <div id="dialog"><button id="a">A</button><button id="b">B</button></div>
    <button id="outside">Outside</button>`;
  const opener = document.getElementById('opener') as HTMLButtonElement;
  opener.focus();
  const dialog = document.getElementById('dialog') as HTMLElement;
  return { opener, dialog, action: trapFocus(dialog) };
}

const tab = (shiftKey = false) =>
  document.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Tab', shiftKey, cancelable: true }),
  );

describe('action: trapFocus', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('should move focus into the node', () => {
    const { dialog } = setup();
    expect(document.activeElement).toBe(dialog);
  });

  it('should wrap Tab from the last item to the first', () => {
    setup();
    document.getElementById('b')?.focus();
    tab();
    expect(document.activeElement?.id).toBe('a');
  });

  it('should wrap Shift+Tab from the first item to the last', () => {
    setup();
    document.getElementById('a')?.focus();
    tab(true);
    expect(document.activeElement?.id).toBe('b');
  });

  it('should pull focus back inside when it escaped', () => {
    setup();
    document.getElementById('outside')?.focus();
    tab();
    expect(document.activeElement?.id).toBe('a');
  });

  it('should return focus to the opener on destroy', () => {
    const { opener, action } = setup();
    action.destroy();
    expect(document.activeElement).toBe(opener);
  });
});
