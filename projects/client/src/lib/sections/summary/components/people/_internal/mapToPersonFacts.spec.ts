import { PersonFergusonMappedMock } from '$mocks/data/people/mapped/PersonFergusonMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { mapToPersonFacts } from './mapToPersonFacts.ts';

const NOW = new Date('2026-12-04T12:00:00Z');

describe('mapToPersonFacts', () => {
  describe('for someone who has died', () => {
    const facts = mapToPersonFacts({
      person: {
        ...PersonFergusonMappedMock,
        birthday: new Date('1933-03-14T12:00:00Z'),
        deathDate: new Date('2026-12-01T12:00:00Z'),
      },
      now: NOW,
    });

    it('should read as a life span and an age at death', () => {
      expect(facts.map((fact) => fact.inlineValue)).toEqual([
        'March 14, 1933 – December 1, 2026',
        'Aged 93',
      ]);
    });

    it('should keep each date as its own labelled value', () => {
      expect(facts.map((fact) => fact.value)).toEqual([
        'March 14, 1933',
        'December 1, 2026',
      ]);
    });
  });

  describe('for someone who has died without a known birthday', () => {
    it('should name the date of death', () => {
      const facts = mapToPersonFacts({
        person: {
          ...PersonFergusonMappedMock,
          birthday: null,
          deathDate: new Date('2026-12-01T12:00:00Z'),
        },
        now: NOW,
      });

      expect(facts.map((fact) => fact.inlineValue)).toEqual([
        'Date of death December 1, 2026',
      ]);
    });
  });

  describe('for someone alive', () => {
    it('should read as a birth date and a current age', () => {
      const facts = mapToPersonFacts({
        person: {
          ...PersonFergusonMappedMock,
          birthday: new Date('1983-10-19T12:00:00Z'),
        },
        now: NOW,
      });

      expect(facts.map((fact) => fact.inlineValue)).toEqual([
        'Born October 19, 1983',
        'Age 43',
      ]);
    });
  });
});
