import { describe, expect, it } from 'vitest';
import { authorUrl, facebookAuthorIdFromHref, youtubeAuthorIdFromHref } from '../src/core/authors';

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

describe('facebookAuthorIdFromHref', () => {
  it.each([
    ['https://www.facebook.com/SomePage?__tn__=x', 'somepage'],
    ['/Some.Page/posts/123', 'some.page'],
    ['/profile.php?id=100001234567890&__tn__=R', '100001234567890'],
    ['/people/Jane-Doe/100001234567890/', '100001234567890'],
    ['/groups/123/user/100009876543210/', '100009876543210'],
    ['/groups/123/', undefined],
    ['/photo/?fbid=1', undefined],
    ['/reel/123', undefined],
    ['https://example.com/SomePage', undefined],
    [undefined, undefined],
  ])('%s → %s', (href, expected) => {
    expect(facebookAuthorIdFromHref(href)).toBe(expected);
  });
});

describe('authorUrl', () => {
  it.each([
    ['youtube:@abc', 'https://www.youtube.com/@abc'],
    ['youtube:UC1234567890123456789012', 'https://www.youtube.com/channel/UC1234567890123456789012'],
    ['facebook:somepage', 'https://www.facebook.com/somepage'],
    ['facebook:100001234567890', 'https://www.facebook.com/profile.php?id=100001234567890'],
    ['facebook:name:jane doe', 'https://www.facebook.com/search/top?q=jane%20doe'],
  ])('%s → %s', (key, url) => {
    expect(authorUrl(key)).toBe(url);
  });
});
