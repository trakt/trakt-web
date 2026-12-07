import { http, HttpResponse } from 'msw';
import { RecommendedByItemsResponseMock } from '../data/shares/response/RecommendedByItemsResponseMock.ts';
import { RecommendedByResponseMock } from '../data/shares/response/RecommendedByResponseMock.ts';

export const shares = [
  http.get('http://localhost/v3/shares/recommended', () =>
    HttpResponse.json(RecommendedByResponseMock),
  ),
  http.post('http://localhost/v3/shares/recommended', () =>
    HttpResponse.json(RecommendedByItemsResponseMock),
  ),
];
