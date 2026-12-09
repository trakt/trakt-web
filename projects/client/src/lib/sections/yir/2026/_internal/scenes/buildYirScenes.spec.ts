import { MovieActivityHistoryMappedMock } from '$mocks/data/users/mapped/MovieActivityHistoryMappedMock.ts';
import { YirDetailMappedMock } from '$mocks/data/users/mapped/YirDetailMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { compareYirCrew } from '../extended/compareYirCrew.ts';
import { deriveYirEra } from '../extended/deriveYirEra.ts';
import { placeYirVsVips } from '../extended/placeYirVsVips.ts';
import { YIR_VIP_BENCHMARKS_SAMPLE } from '../extended/yirVipBenchmarksSample.ts';
import { toYirCrewPerson } from '../extended/toYirCrewPerson.ts';
import { toYirVipValues } from '../extended/toYirVipValues.ts';
import { buildYirScenes } from './buildYirScenes.ts';

describe('util: buildYirScenes', () => {
  it('should return no scenes without detail', () => {
    expect(buildYirScenes(null)).toEqual([]);
  });

  it('should order scenes from first play to thanks', () => {
    const kinds = buildYirScenes(YirDetailMappedMock).map(
      (scene) => scene.kind,
    );

    expect(kinds.at(0)).toBe('play');
    expect(kinds.at(-1)).toBe('thanks');
    expect(kinds.indexOf('credits')).toBeLessThan(kinds.lastIndexOf('play'));
  });

  it('should skip sections without data', () => {
    const ids = buildYirScenes(YirDetailMappedMock).map((scene) => scene.id);

    expect(ids).toContain('section-shows-companies');
    expect(ids).not.toContain('section-movies-companies');
    expect(ids).not.toContain('section-movies-countries');
    expect(ids).not.toContain('section-movies-trends');
  });

  it('should skip a media type without plays', () => {
    const detail = {
      ...YirDetailMappedMock,
      stats: {
        ...YirDetailMappedMock.stats,
        movies: {
          ...YirDetailMappedMock.stats.movies,
          playCounts: {
            ...YirDetailMappedMock.stats.movies.playCounts,
            total: 0,
          },
        },
      },
    };

    const ids = buildYirScenes(detail).map((scene) => scene.id);

    expect(ids.some((id) => id.startsWith('section-movies'))).toBe(false);
  });

  it('should drop thanks when there is nothing to recommend', () => {
    const detail = { ...YirDetailMappedMock, thanks: null };

    expect(buildYirScenes(detail).map((scene) => scene.kind)).not.toContain(
      'thanks',
    );
  });

  it('should give every scene a unique id', () => {
    const ids = buildYirScenes(YirDetailMappedMock).map((scene) => scene.id);

    expect(new Set(ids).size).toBe(ids.length);
  });

  describe('extended cut', () => {
    const everything = {
      year: 2026,
      hasMilestones: true,
      hasFastestFinish: true,
      hasUnfinished: true,
      hasComingBack: true,
      hasCard: true,
      era: deriveYirEra({ history: MovieActivityHistoryMappedMock }),
      vsVips: placeYirVsVips({
        values: toYirVipValues({ detail: YirDetailMappedMock, streak: 5 }),
        benchmarks: YIR_VIP_BENCHMARKS_SAMPLE,
      }),
      crew: compareYirCrew({
        me: toYirCrewPerson({
          detail: YirDetailMappedMock,
          name: 'Me',
          avatar: null,
        }),
        crew: [],
      }),
    };

    it('should run the new scenes in story order', () => {
      const kinds = buildYirScenes(YirDetailMappedMock, everything).map(
        (scene) => scene.kind,
      );
      const expected: ReadonlyArray<(typeof kinds)[number]> = [
        'milestones',
        'finish-lines',
        'credits',
        'coming-back',
        'vs-vips',
        'vs-crew',
        'chapter',
        'awards',
        'poster-trends',
        'busiest',
        'one-card',
      ];
      const order = expected.map((kind) => kinds.indexOf(kind));

      expect(order.every((position) => position >= 0)).toBe(true);
      expect([...order].sort((a, b) => a - b)).toEqual(order);
      expect(kinds.at(-1)).toBe('one-card');
      expect(kinds.indexOf('milestones')).toBe(kinds.indexOf('play') + 1);
      expect(kinds.lastIndexOf('play')).toBeLessThan(kinds.indexOf('chapter'));
    });

    it('should put the comparisons right after the last play', () => {
      const kinds = buildYirScenes(YirDetailMappedMock, everything).map(
        (scene) => scene.kind,
      );

      expect(kinds.indexOf('vs-vips')).toBe(kinds.lastIndexOf('play') + 1);
      expect(kinds.indexOf('vs-crew')).toBe(kinds.indexOf('vs-vips') + 1);
      expect(kinds.indexOf('chapter')).toBe(kinds.indexOf('vs-crew') + 1);
    });

    it('should leave out the comparisons without their data', () => {
      const kinds = buildYirScenes(YirDetailMappedMock, {
        ...everything,
        vsVips: null,
        crew: null,
      }).map((scene) => scene.kind);

      expect(kinds).not.toContain('vs-vips');
      expect(kinds).not.toContain('vs-crew');
    });

    it('should show the era scene only when there is an era', () => {
      const withEra = buildYirScenes(YirDetailMappedMock, everything).map(
        (scene) => scene.kind,
      );
      const withoutEra = buildYirScenes(YirDetailMappedMock, {
        ...everything,
        era: null,
      }).map((scene) => scene.kind);

      expect(withEra).toContain('era');
      expect(withoutEra).not.toContain('era');
    });

    it('should merge fastest finish and unfinished business into one scene', () => {
      const kinds = buildYirScenes(YirDetailMappedMock, {
        ...everything,
        hasFastestFinish: false,
      }).map((scene) => scene.kind);

      expect(kinds.filter((kind) => kind === 'finish-lines')).toHaveLength(1);
    });

    it('should leave out the owner-only scenes without their data', () => {
      const kinds = buildYirScenes(YirDetailMappedMock, {
        ...everything,
        hasMilestones: false,
        hasFastestFinish: false,
        hasUnfinished: false,
        hasCard: false,
      }).map((scene) => scene.kind);

      expect(kinds).not.toContain('milestones');
      expect(kinds).not.toContain('finish-lines');
      expect(kinds).not.toContain('one-card');
      expect(kinds).toContain('coming-back');
    });

    it('should only show the 2026 awards and trends in 2026', () => {
      const kinds = buildYirScenes(YirDetailMappedMock, {
        ...everything,
        year: 2025,
      }).map((scene) => scene.kind);

      expect(kinds).not.toContain('chapter');
      expect(kinds).not.toContain('awards');
      expect(kinds).not.toContain('poster-trends');
      expect(kinds).not.toContain('busiest');
    });
  });
});
