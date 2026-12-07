import { ShareTitlesMappedMock } from '$mocks/data/shares/mapped/ShareTitlesMappedMock.ts';
import {
  SHARE_TITLE_KIM_CODE,
  ShareTitlesResponseMock,
} from '$mocks/data/shares/response/ShareTitlesResponseMock.ts';
import { describe, expect, it } from 'vitest';
import { mapToShareTitle } from './mapToShareTitle.ts';
import { ShareTitleResponseSchema } from './ShareTitleResponseSchema.ts';

const parse = (index: number) =>
  ShareTitleResponseSchema.parse(ShareTitlesResponseMock[index]);

describe('mapToShareTitle', () => {
  it('should map every title of the mock', () => {
    expect(
      ShareTitlesResponseMock.map((_, index) => mapToShareTitle(parse(index))),
    ).to.deep.equal(ShareTitlesMappedMock);
  });

  it('should keep the share code of the sender of a received title', () => {
    expect(mapToShareTitle(parse(0)).shareCode).toBe('Kj3nP0qWx7Zt');
  });

  it('should keep the share code of the newest sender when several friends sent it', () => {
    expect(mapToShareTitle(parse(3)).shareCode).toBe(SHARE_TITLE_KIM_CODE);
  });

  it('should have no share code for a title that was only sent', () => {
    expect(mapToShareTitle(parse(2)).shareCode).toBeNull();
  });

  it('should key a season by its show and number', () => {
    expect(mapToShareTitle(parse(1)).key).toBe('season-154997-2');
  });
});
