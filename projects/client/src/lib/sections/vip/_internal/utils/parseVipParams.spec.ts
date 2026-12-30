import { describe, expect, it } from 'vitest';
import { parseVipParams } from './parseVipParams.ts';

const parse = (path: string) =>
  parseVipParams(new URL(path, 'https://app.trakt.tv'));

describe('util: parseVipParams', () => {
  it('should read source, plan and flow from a checkout return', () => {
    expect(parse('/vip?source=navbar&plan=yearly&flow=new')).toEqual({
      source: 'navbar',
      plan: 'yearly',
      flow: 'new',
      checkout: null,
      from: null,
    });
  });

  it('should treat a plain visit as a direct new flow', () => {
    expect(parse('/vip')).toEqual({
      source: 'direct',
      plan: null,
      flow: 'new',
      checkout: null,
      from: null,
    });
  });

  it('should read the page the user came from', () => {
    expect(parse('/vip?source=navbar&from=%2Fusers%2Fsean').from).toBe(
      '/users/sean',
    );
  });

  it('should read the Year in Review email return path as the origin page', () => {
    expect(
      parse('/vip?source=yir-email&return=%2Fusers%2Fme%2Fyear%2F2026').from,
    ).toBe('/users/me/year/2026');
  });

  it('should prefer from over the Year in Review email return path', () => {
    expect(
      parse(
        '/vip?source=yir-email&return=%2Fusers%2Fme%2Fyear%2F2026&from=%2Fusers%2Fsean',
      ).from,
    ).toBe('/users/sean');
  });

  it('should read the way back to an app connection from the app limit page', () => {
    expect(
      parse(
        '/vip?source=app-limit&from=https%3A%2F%2Fauth.trakt.tv%2Fconnect%2Fcontinue',
      ).from,
    ).toBe('https://auth.trakt.tv/connect/continue');
  });

  it('should keep the way back to an app connection when a promotion replaces the source', () => {
    expect(
      parse(
        '/vip?source=promotion-new-year&from=https%3A%2F%2Fauth.trakt.tv%2Fconnect%2Fcontinue',
      ).from,
    ).toBe('https://auth.trakt.tv/connect/continue');
  });

  it('should ignore a return path on another origin', () => {
    expect(parse('/vip?from=https%3A%2F%2Fevil.example').from).toBeNull();
  });

  it('should read a confirmed checkout', () => {
    expect(parse('/vip?checkout=confirmed').checkout).toBe('confirmed');
  });

  it('should read a card update', () => {
    expect(parse('/vip?checkout=card-updated').checkout).toBe('card-updated');
  });

  it('should ignore an unknown checkout state', () => {
    expect(parse('/vip?checkout=paid').checkout).toBeNull();
  });

  it('should fall back to direct for an unknown source', () => {
    expect(parse('/vip?source=<script>alert(1)</script>').source).toBe(
      'direct',
    );
  });

  it('should keep a promotion source', () => {
    expect(parse('/vip?source=promotion-spring-offer').source).toBe(
      'promotion-spring-offer',
    );
  });

  it('should use the renew flow on the renew page', () => {
    expect(parse('/vip/renew').flow).toBe('renew');
  });

  it('should use the switch flow for the PayPal switch on the cancel page', () => {
    expect(parse('/vip/cancel').flow).toBe('switch');
  });

  it('should use the switch flow for the PayPal switch on the renew page', () => {
    expect(parse('/vip/renew?flow=switch').flow).toBe('switch');
  });

  it('should keep the renew flow when returning from checkout', () => {
    expect(parse('/vip?flow=renew&plan=monthly').flow).toBe('renew');
  });

  it('should ignore an unknown flow or plan', () => {
    const params = parse('/vip?flow=other&plan=weekly');

    expect(params.flow).toBe('new');
    expect(params.plan).toBeNull();
  });

  it('should detect a canceled checkout', () => {
    expect(parse('/vip?checkout=canceled').checkout).toBe('canceled');
  });

  it('should ignore any other checkout value', () => {
    expect(parse('/vip?checkout=done').checkout).toBeNull();
  });
});
