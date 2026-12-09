import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { hoverReveal } from './hoverReveal.ts';

type Card = {
  node: HTMLElement;
  cover: HTMLElement;
  changes: boolean[];
  destroy: () => void;
};

const pointer = (
  type: 'pointerover' | 'pointerout',
  init: { relatedTarget?: EventTarget | null } = {},
) => {
  const event = new MouseEvent(type, { bubbles: true, ...init });
  Object.defineProperty(event, 'pointerType', { value: 'mouse' });
  return event;
};

const mountCard = (): Card => {
  const node = document.createElement('div');
  const cover = document.createElement('div');
  node.append(cover);
  document.body.append(node);

  const changes: boolean[] = [];
  const action = hoverReveal(node, {
    getTargets: () => [cover],
    onIntent: () => undefined,
    onChange: (next) => changes.push(next),
  });

  return { node, cover, changes, destroy: () => action.destroy() };
};

const enter = (card: Card) => card.cover.dispatchEvent(pointer('pointerover'));
const leave = (card: Card) =>
  card.cover.dispatchEvent(
    pointer('pointerout', { relatedTarget: document.body }),
  );

describe('util: hoverReveal', () => {
  const cards: Card[] = [];
  const card = () => {
    const created = mountCard();
    cards.push(created);
    return created;
  };

  let clockOffset = 0;

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] });
    clockOffset += 100_000;
    vi.advanceTimersByTime(clockOffset);
  });

  afterEach(() => {
    cards.splice(0).forEach((created) => {
      created.destroy();
      created.node.remove();
    });
    vi.useRealTimers();
  });

  it('should reveal after the pointer rests for 150ms', () => {
    const first = card();

    enter(first);
    vi.advanceTimersByTime(149);
    expect(first.changes).toEqual([]);

    vi.advanceTimersByTime(1);
    expect(first.changes).toEqual([true]);
  });

  it('should not reveal when the pointer only passes through', () => {
    const first = card();

    enter(first);
    vi.advanceTimersByTime(80);
    leave(first);
    vi.advanceTimersByTime(500);

    expect(first.changes).toEqual([]);
  });

  it('should open a neighbour almost at once while one card is warm', () => {
    const first = card();
    const second = card();

    enter(first);
    vi.advanceTimersByTime(150);
    leave(first);
    enter(second);
    vi.advanceTimersByTime(40);

    expect(first.changes).toEqual([true, false]);
    expect(second.changes).toEqual([true]);
  });

  it('should wait the full pause again once the warm window has passed', () => {
    const first = card();
    const second = card();

    enter(first);
    vi.advanceTimersByTime(150);
    leave(first);
    vi.advanceTimersByTime(400);
    enter(second);
    vi.advanceTimersByTime(40);

    expect(second.changes).toEqual([]);
  });

  it('should stay hidden while a popup menu inside the card is open', () => {
    const first = card();
    const popup = document.createElement('div');
    popup.dataset.popupState = 'opened';
    first.node.append(popup);

    enter(first);
    vi.advanceTimersByTime(500);

    expect(first.changes).toEqual([]);
  });
});
