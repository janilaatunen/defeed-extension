import { describe, expect, it } from 'vitest';
import { isBadgeText, isFeedPath, isPromotedLabel, stripTitleCount } from './rules';

describe('isFeedPath', () => {
  it.each(['/', '/feed', '/feed/', '/feed/foryou/', '/feed/network'])('matches %s', (path) =>
    expect(isFeedPath(path)).toBe(true),
  );

  it.each(['/feed/update/urn:li:activity:1/', '/in/someone/', '/jobs/', '/messaging/', '/feedback'])(
    'ignores %s',
    (path) => expect(isFeedPath(path)).toBe(false),
  );
});

describe('isBadgeText', () => {
  it.each(['3', ' 12 ', '99+'])('matches "%s"', (text) => expect(isBadgeText(text)).toBe(true));
  it.each(['', 'Messaging', '3 new', '1st'])('ignores "%s"', (text) => expect(isBadgeText(text)).toBe(false));
});

describe('stripTitleCount', () => {
  it('removes only a leading count', () => {
    expect(stripTitleCount('(3) Feed | LinkedIn')).toBe('Feed | LinkedIn');
    expect(stripTitleCount('(99+) Feed | LinkedIn')).toBe('Feed | LinkedIn');
    expect(stripTitleCount('Feed (3) | LinkedIn')).toBe('Feed (3) | LinkedIn');
  });
});

describe('isPromotedLabel', () => {
  it.each(['Promoted', ' Sponsored ', 'Promoted by Acme', 'Mainostettu', ' Mainostettu '])('matches "%s"', (text) =>
    expect(isPromotedLabel(text)).toBe(true),
  );
  it.each([
    'I got promoted',
    'Promoted to Lead Designer',
    '',
    'Mainostettu tapahtuma järjestetään huomenna',
    'Paljon mainostettu uutuus',
    'mainostettu',
    'Mainostettua',
    'Mainos',
  ])('ignores "%s"', (text) => expect(isPromotedLabel(text)).toBe(false));
});
