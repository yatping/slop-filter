import { describe, expect, it } from 'vitest';
import { youtubeAuthorIdFromHref } from '../src/core/authors';

describe('youtubeAuthorIdFromHref', () => {
  it.each([
    ['/@SomeChannel', '@somechannel'],
    ['/@SomeChannel/videos', '@somechannel'],
    ['https://www.youtube.com/@Some.Channel', '@some.channel'],
    ['/@%E4%B8%AD%E6%96%87', '@中文'],
    ['/channel/UC1234567890123456789012', 'UC1234567890123456789012'],
    ['/watch?v=abc', undefined],
    ['/channel/notachannel', undefined],
    [null, undefined],
  ])('%s → %s', (href, expected) => {
    expect(youtubeAuthorIdFromHref(href)).toBe(expected);
  });
});
