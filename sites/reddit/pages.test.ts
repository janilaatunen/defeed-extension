import { describe, expect, it } from 'vitest';
import { isFeedPath, isPostPath } from './pages';

describe('isFeedPath', () => {
  it.each(['/', '/best/', '/new', '/r/popular', '/r/popular/', '/r/all/top/', '/r/Popular/hot', '/news/'])(
    'matches %s',
    (path) => expect(isFeedPath(path)).toBe(true),
  );

  it.each(['/r/Suomi/', '/r/Suomi/new/', '/r/popularmemes', '/r/all/comments/1a/x/', '/search/', '/user/someone/', '/newest'])(
    'ignores %s',
    (path) => expect(isFeedPath(path)).toBe(false),
  );
});

describe('isPostPath', () => {
  it.each(['/r/Suomi/comments/1abc/title/', '/user/someone/comments/1abc/title/'])('matches %s', (path) =>
    expect(isPostPath(path)).toBe(true),
  );

  it.each(['/', '/r/Suomi/', '/user/someone/comments', '/r/comments/'])('ignores %s', (path) =>
    expect(isPostPath(path)).toBe(false),
  );
});
