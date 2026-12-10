import { describe, expect, it } from 'vitest';

import { timingSafeEqual } from './timing-safe-equal';

describe('timingSafeEqual', () => {
  it('considera iguais strings idênticas', () => {
    expect(timingSafeEqual('abc123', 'abc123')).toBe(true);
  });

  it('considera diferentes strings de tamanhos distintos', () => {
    expect(timingSafeEqual('abc', 'abcd')).toBe(false);
  });

  it('considera diferentes strings do mesmo tamanho com um caractere distinto', () => {
    expect(timingSafeEqual('abc123', 'abc124')).toBe(false);
  });

  it('considera iguais duas strings vazias', () => {
    expect(timingSafeEqual('', '')).toBe(true);
  });
});
