import { NOOP_FN } from '$lib/utils/constants.ts';
import { prefersReducedMotion } from '$lib/utils/devices/prefersReducedMotion.ts';
import { delay } from '$lib/utils/timing/delay.ts';
import { time } from '$lib/utils/timing/time.ts';
import type { Attachment } from 'svelte/attachments';
import { delightMoments } from './delightMoments.ts';
import { MotionCurve } from './MotionCurve.ts';
import { MotionDuration } from './MotionDuration.ts';
import { MotionSpring } from './MotionSpring.ts';
import { playMotion } from './playMotion.ts';

type Snapshot = {
  episodeId: number;
  takenAt: number;
  card: HTMLElement | null;
};

type NextEpisodeSlideProps = {
  showId: number;
  episodeId: number;
  onNext: () => void;
};

const SNAPSHOT_LIFETIME = time.seconds(10);
const IMAGE_TIMEOUT = 900;
const CONTENT_TIMEOUT = 1500;
const CARD_CONTENT = '.trakt-card-content';
const COVER = '.trakt-card-cover';
const COVER_IMAGE = 'img.trakt-card-cover-image';
const SUBTITLE = '.trakt-card-subtitle';
const PROGRESS = '.trakt-progress-tag';
const PROGRESS_WIDTH = '--progress-width';
const LINE_DISTANCE = 22;

const snapshots = new Map<number, Snapshot>();

function hideCopy(copy: HTMLElement) {
  copy.setAttribute('aria-hidden', 'true');
  copy.inert = true;
}

function cloneCard(element: HTMLElement) {
  const clone = element.querySelector(CARD_CONTENT)?.cloneNode(true);
  if (!(clone instanceof HTMLElement)) return null;

  hideCopy(clone);
  return clone;
}

function takeSnapshot(showId: number, episodeId: number): Snapshot | null {
  const snapshot = snapshots.get(showId);
  if (!snapshot || snapshot.episodeId === episodeId) return null;

  snapshots.delete(showId);
  return Date.now() - snapshot.takenAt < SNAPSHOT_LIFETIME ? snapshot : null;
}

function whenPictureReady(element: HTMLElement) {
  return Promise.race([
    element
      .querySelector<HTMLImageElement>(COVER_IMAGE)
      ?.decode()
      .catch(NOOP_FN),
    delay(IMAGE_TIMEOUT),
  ]);
}

function swapLine(element: HTMLElement, outgoing: HTMLElement | null) {
  const line = element.querySelector<HTMLElement>(SUBTITLE);
  if (!line || !outgoing) return;

  const sign = getComputedStyle(element).direction === 'rtl' ? -1 : 1;

  Object.assign(outgoing.style, {
    position: 'absolute',
    top: `${line.offsetTop}px`,
    left: `${line.offsetLeft}px`,
    width: `${line.offsetWidth}px`,
  });
  hideCopy(outgoing);
  line.after(outgoing);

  playMotion({
    element: outgoing,
    keyframes: [{ opacity: 1 }, { opacity: 0 }],
    options: { duration: MotionDuration.micro, easing: MotionCurve.in },
  })
    .finished.catch(NOOP_FN)
    .finally(() => outgoing.remove());

  playMotion({
    element: line,
    keyframes: [
      { transform: `translateX(${sign * LINE_DISTANCE}px)`, opacity: 0 },
      { transform: 'none', opacity: 1 },
    ],
    options: {
      ...MotionSpring.snappy,
      delay: MotionDuration.micro,
      fill: 'backwards',
    },
  });
}

function growProgress(element: HTMLElement, outgoing: HTMLElement | null) {
  const progress = element.querySelector<HTMLElement>(PROGRESS);
  const before = outgoing?.style.getPropertyValue(PROGRESS_WIDTH);
  if (!progress || !before) return;

  const after = progress.style.getPropertyValue(PROGRESS_WIDTH);
  progress.style.setProperty(PROGRESS_WIDTH, before);
  progress.getBoundingClientRect();
  progress.style.setProperty(
    '--progress-duration',
    `${MotionSpring.gentle.duration}ms`,
  );
  progress.style.setProperty('--progress-easing', MotionSpring.gentle.easing);
  progress.style.setProperty(PROGRESS_WIDTH, after);
}

function whenContentReady(element: HTMLElement, onContent: () => void) {
  if (element.querySelector(COVER)) {
    onContent();
    return NOOP_FN;
  }

  const observer = new MutationObserver(() => {
    if (!element.querySelector(COVER)) return;
    observer.disconnect();
    onContent();
  });
  observer.observe(element, { childList: true, subtree: true });

  return () => observer.disconnect();
}

function slideIn(element: HTMLElement, still: HTMLElement) {
  const content = element.querySelector<HTMLElement>(CARD_CONTENT);
  if (!content) return NOOP_FN;

  Object.assign(still.style, { position: 'absolute', top: '0', left: '0' });
  content.after(still);

  const removal = setTimeout(() => still.remove(), CONTENT_TIMEOUT);
  const stopWaiting = whenContentReady(content, () => {
    playMotion({
      element: content,
      channel: 'reveal',
      keyframes: [{ opacity: 1 }, { opacity: 1 }],
      options: { duration: CONTENT_TIMEOUT },
    });

    whenPictureReady(content).then(() => {
      still.remove();
      swapLine(content, still.querySelector<HTMLElement>(SUBTITLE));
      growProgress(content, still.querySelector<HTMLElement>(PROGRESS));
    });
  });

  return () => {
    clearTimeout(removal);
    stopWaiting();
    still.remove();
  };
}

export function nextEpisodeSlide({
  showId,
  episodeId,
  onNext,
}: NextEpisodeSlideProps): Attachment<HTMLElement> {
  return (element) => {
    const snapshot = takeSnapshot(showId, episodeId);

    if (snapshot) onNext();

    const stopSliding =
      snapshot?.card && !prefersReducedMotion()
        ? slideIn(element, snapshot.card)
        : NOOP_FN;

    const save = () =>
      snapshots.set(showId, {
        episodeId,
        takenAt: Date.now(),
        card: cloneCard(element),
      });

    const subscription = delightMoments.subscribe((moment) => {
      if (moment.type !== 'checked' || moment.watch.type !== 'episode') return;
      if (moment.watch.media.id === episodeId) save();
    });

    return () => {
      subscription.unsubscribe();
      stopSliding();
      if (snapshots.get(showId)?.episodeId === episodeId) save();
    };
  };
}
