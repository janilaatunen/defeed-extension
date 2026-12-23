<p align="center"><img src="assets/icon.svg" width="96" alt="Defeed icon"></p>

# Defeed

My own browser extension that hides the distracting parts of websites: Shorts, home feeds, comments, autoplay, recommended videos. It also asks you to pause before opening a site. It replaces Unhook, and covers YouTube, Reddit and LinkedIn.

## Short version

- **Status:** pre-alpha. YouTube is partly tested on the live site; Reddit and LinkedIn are not tested live yet. Everything is on by default; change it from the toolbar popup.
- **Try it:** `npm install && npm run dev:firefox` opens Firefox with the extension loaded.
- **Before committing:** `npm run compile && npm test && npm run build && npm run build:firefox`
- **Fix a broken rule:** edit `sites/<site>/<site>.css`, for example `sites/youtube/youtube.css`.

## What works

"Live" means checked on the real site, logged out, on desktop. "Test page" means checked only on a stand-in page. Live checks were done in Chromium. In Firefox (desktop), the main features were checked on test pages only.

**Pause before opening** (one switch for all sites): opening a site first shows "Open Reddit?" with **Never mind** (works right away) and **Continue** (unlocks after 5 seconds).
- **How often:** once per visit, per site and device. A visit ends 15 minutes after you last used the site.
- **When it stays out of the way:** tabs that are already open, sign-in pages, and email verification or password reset links.
- **Checked:** live on YouTube in Chromium. Test pages for all three sites in Firefox and Chromium.

| YouTube | Checked |
|---|---|
| Hide Shorts everywhere: shelves, tiles, nav, tabs, filter chips, and any other link to a Short | Live: search (desktop and mobile), nav, channel tab, chip. Test page: tiles in home, subscriptions, history, playlists and notifications (need a login) |
| Block Shorts links (direct load, link click, in-app navigation, Shorts tabs of channels, hashtags and subscriptions) → "Shorts blocked" page | Live, except direct load (test page) |
| Autoplay off: switches YouTube's toggle off | Live |
| Hide end screen suggestions: the grid and cards at the end of a video | Test page |
| Hide related videos next to the player (playlist and live chat stay) | Live |
| Hide home feed: the whole home page | Test page (needs a login) |
| Hide Playables (games): on home and in the side menu | Test page, built from live markup |
| Hide posts on home: community posts, polls, quizzes, images | Test page, built from live markup |
| Hide mixes and playlists on home | Test page (needs a login) |
| Hide news and other shelves on home | Test page (needs a login) |
| Hide topic chips on home | Test page (needs a login) |
| Hide comments | Test page |
| Hide ads on the page: feed, search, next to the player, merch. Not video ads inside the player | Test page (YouTube showed no ads when tested live) |

**Home page with videos only:** under Home page, turn "Hide the whole feed" off and leave the other switches on. While it's on, the whole page is hidden and those switches make no difference there.

| Reddit (new design only, not old.reddit.com) | Checked |
|---|---|
| Hide Home, Popular, All and News feeds. Subreddits, posts and search stay | Test page |
| Hide recommendations: right column on those feeds, "Recent posts" everywhere | Test page |
| Hide more posts under a post | Test page, the least certain rule |
| Hide ads and promoted posts in feeds and comments | Test page |

| LinkedIn | Checked |
|---|---|
| Hide home feed ("For you" and "Network" tabs). "Start a post" stays | Test page |
| Hide news and suggestions: the right column on the home page | Test page |
| Hide notification badges: red counts in the top bar and the "(3)" in the tab title | Test page |
| Hide ads and promoted posts. Posts in the feed only if LinkedIn is in English. Promoted job listings stay | Test page |

The popup has a separate switch for every feature on every site, one pause switch for all sites, and a master on/off. Click a heading (All sites, YouTube, Reddit, LinkedIn) to fold that section. On YouTube, related switches also share an all on/off switch (Shorts, Home page, Video page). It shows a short bar in the middle when only some are on, and clicking it then turns them all on. It follows light/dark mode.

**Known quirk:** if a YouTube search returns only Shorts, the results look empty and YouTube keeps loading more in the background.

## Browsers

| Browser | How |
|---|---|
| Firefox desktop | Main target |
| Zen | Same build as Firefox (Zen is Firefox underneath) |
| Firefox for Android | Same build; needs signing first (see [Signing](#signing)) |
| Chrome / Chromium | Separate build from the same code |

## Cheat sheet

```bash
npm install            # install; also generates .wxt/ (WXT's TypeScript types)
npm run dev:firefox    # Firefox with the extension, reloads on save
npm run dev            # same in Chrome
npm test               # unit tests (Vitest)
npm run compile        # type check only
npm run build:firefox  # build → .output/firefox-mv3
npm run build          # build → .output/chrome-mv3
npm run zip:firefox    # build + zip the extension and its source, no upload
npm run sign:firefox   # build + sign through AMO → signed .xpi in .output (see Signing)
```

**Load a build by hand.**
- **Firefox:** `about:debugging` → This Firefox → Load Temporary Add-on → `.output/firefox-mv3/manifest.json`. It's removed when Firefox restarts. If a site isn't affected at all, check `about:addons` → Defeed → Permissions: Firefox lets you allow or block each site, and may not allow sites added by an update until you turn them on.
- **Chrome:** `chrome://extensions` → Developer mode → Load unpacked → `.output/chrome-mv3`.

## Signing

Firefox only keeps an extension installed for good if Mozilla has signed it. Signing happens through **AMO** (addons.mozilla.org, Mozilla's add-on site). An **unlisted** upload is signed without getting a public page. Zen is Firefox underneath, so the same file should work there.

**Status:** the command is set up, but no version has been signed yet.

**Once: create the keys**
1. Sign in at [addons.mozilla.org](https://addons.mozilla.org) with a Mozilla account.
2. Open [Manage API Keys](https://addons.mozilla.org/en-US/developers/addon/api/key/) and generate credentials. You get a **JWT issuer** (the key) and a **JWT secret**. Save both in your password manager.
3. Create a file called `.env` in the repo root with these two lines. Git ignores it; never commit it.

   ```
   WEB_EXT_API_KEY=<JWT issuer>
   WEB_EXT_API_SECRET=<JWT secret>
   ```

**Every time: sign a version**
1. Raise the version, except for the very first upload: `npm version patch --no-git-tag-version`. AMO refuses a version number it has already seen, even if that version was deleted, and Firefox uses the number to tell which build is newer.
2. Run the checks from [Short version](#short-version).
3. Run `npm run sign:firefox`. It builds, uploads the build and its source code (Mozilla requires the source because the build is bundled), waits, and saves the signed `.xpi` file in `.output/`. If it times out waiting for approval, it prints the page where you can download the file later. Don't raise the version for that.
4. Commit the new version number.

**Install the signed file**
- **Firefox and Zen:** open `about:addons`, click the cog, choose **Install Add-on From File**, pick the `.xpi`, and click Add.
- **Firefox for Android:**
  1. Copy the `.xpi` to the phone.
  2. Open Settings → About Firefox and tap the Firefox logo five times. This unlocks a hidden menu item.
  3. Go back to Settings, choose **Install Extension from File**, pick the `.xpi`, and click Add.

**Updates are manual.** Signed unlisted builds don't update by themselves here, so install each new `.xpi` over the old one. Automatic updates would need a hosted update file (`update_url`).

**Rebuild from source (for Mozilla reviewers):** run `npm ci && npm run build:firefox` (tested with Node 22). The result is in `.output/firefox-mv3`.

**Docs used:** [`web-ext sign`](https://extensionworkshop.com/documentation/develop/web-ext-command-reference), [API keys](https://mozilla.github.io/addons-server/topics/api/auth.html), [source code submission](https://extensionworkshop.com/documentation/publish/source-code-submission/), [version numbers](https://blog.mozilla.org/addons/2016/03/09/amo-updates-on-version-number-re-use/), [installing the file](https://extensionworkshop.com/documentation/publish/install-self-distributed/), [updates](https://extensionworkshop.com/documentation/manage/updating-your-extension/), [WXT publishing](https://wxt.dev/guide/essentials/publishing).

## How it works

- **Hiding:** for each feature that's on, the extension puts an attribute on the page's `<html>` element (for example `data-defeed-comments`). The site's CSS file hides elements only while that attribute is there. CSS applies instantly and keeps working as YouTube redraws the page.
- **What CSS can't do:** each site has a small **content script**, code the extension runs inside that site's pages: `entrypoints/<site>.content.ts`. It handles things like recognising a page by its address, finding a "Shorts" chip or "Promoted" label by its text, clicking autoplay off, and sending Shorts links to the "Shorts blocked" page (`entrypoints/blocked/`).
- **Settings:** one object holds a master on/off switch, the pause switch, and on/off per feature. It's saved to `storage.sync`, the browser's synced extension storage. A feature added in a later version starts at its default.
- **Stack:** [WXT](https://wxt.dev), a framework that builds one codebase for Firefox and Chrome, with TypeScript. **MV3** (Manifest V3) is the current extension format both browsers use.

## Where things are

```
sites/<site>/features.ts    feature list: id, label, default, popup group
sites/<site>/<site>.css     the hiding rules (selectors)
sites/youtube/shorts.ts     which URLs count as Shorts
sites/reddit/pages.ts       which URLs are feeds or posts
sites/linkedin/rules.ts     which URLs are feeds, what counts as a badge or "Promoted"
sites/index.ts              list of all sites
lib/pause.ts                when to pause, and which sign-in pages to skip
lib/visits.ts               how long a visit lasts (15 minutes)
entrypoints/pause/          the pause page and its 5-second wait
entrypoints/                content scripts, Shorts blocked page, popup, background script (stub)
lib/theme.css               colors for the popup and pages, light and dark
lib/                        settings storage and the code every site shares
assets/icon.svg             icon source; PNGs in public/icon/ are exported from it
```

**Add a site:** create `sites/<site>/` with `features.ts` and `<site>.css`, add it to `sites/index.ts`, then add an `entrypoints/<site>.content.ts` that matches the site's URLs and calls `runSite` and `pauseBeforeOpening`. Add the URLs to the `pause.html` entry in `wxt.config.ts` too. The popup picks it up by itself.

## Icon

An abstract D with its middle slice missing: a feed with something taken out. #DEFEED (pale mint) on near-black.

## Colors

Neutral greys that follow the browser's light or dark mode, set in `lib/theme.css`. #DEFEED is a rare highlight, used only for the icon, the master switch and the countdown on the pause page.

## Credits and license

MIT, see [LICENSE](LICENSE). The selectors were written with these as reference only, no code copied:
- **YouTube:** [ublock-hide-yt-shorts](https://github.com/gijsdev/ublock-hide-yt-shorts), [Remove YouTube Suggestions](https://github.com/lawrencehook/remove-youtube-suggestions), [EasyList](https://github.com/easylist/easylist) (ads).
- **Reddit and LinkedIn:** [News Feed Eradicator lists](https://github.com/jordwest/news-feed-eradicator-lists), [EasyList](https://github.com/easylist/easylist), [uBlock Origin uAssets](https://github.com/uBlockOrigin/uAssets), [AdGuard Base](https://github.com/AdguardTeam/FiltersRegistry).
- **LinkedIn badges:** [LinkedOut](https://github.com/jackieoliver/linkedout).
