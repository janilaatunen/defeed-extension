<p align="center"><img src="assets/icon.svg" width="96" alt="Defeed icon"></p>

# Defeed

My own browser extension that hides the distracting parts of websites: Shorts, home feeds, comments, autoplay, recommended videos. It also asks you to pause before opening a site. It replaces Unhook, and covers YouTube, Reddit and LinkedIn.

## Short version

- **Status:** pre-alpha. YouTube is partly tested on the live site; Reddit and LinkedIn are not tested live yet. Everything is on by default; change it from the toolbar popup.
- **Try it:** in a clone of this repo, `npm install && npm run dev:firefox` opens Firefox with the extension loaded. Needs Node 22 (22.12 or newer) or 24.
- **Privacy:** no data collection or tracking (see [Privacy](#privacy)).
- **Before committing:** `npm run compile && npm test && npm run build && npm run build:firefox`
- **Fix a broken rule:** edit `sites/<site>/<site>.css`, for example `sites/youtube/youtube.css`.

## What works

"Live" means checked on the real site, logged out, on desktop. "Test page" means checked only on a stand-in page. Live checks were done in Chromium. In Firefox (desktop), the main features were checked on test pages only.

**Pause before opening** (one switch for all sites): opening a site first shows "Open Reddit?" with **Never mind** (works right away) and **Continue** (unlocks after 5 seconds with the page in view).
- **How often:** once per visit, per site and device. A visit ends 15 minutes after you last used the site.
- **When it stays out of the way:** tabs that are already open (also when Defeed is installed or updated), sign-in pages, and email verification or password reset links.
- **Checked:** live on YouTube in Chromium. Test pages for all three sites in Firefox and Chromium.

| YouTube | Checked |
|---|---|
| Hide Shorts everywhere: shelves, tiles, nav, tabs, filter chips, and any other link to a Short | Live: search (desktop and mobile), nav, channel tab, chip. Test page: tiles in home, subscriptions, history, playlists and notifications (need a login) |
| Block Shorts links (direct load, link click, in-app navigation, Shorts tabs of channels, hashtags and subscriptions) → "Shorts blocked" page | Live, except direct load and in-app navigation without a click (test page) |
| Autoplay off: switches YouTube's toggle off | Live |
| Hide end screen suggestions: the grid (also in fullscreen) and cards at the end of a video | Test page |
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
| Hide ads and promoted posts. Posts in the feed only if LinkedIn is in English or Finnish. Promoted job listings stay | Test page |

The popup has a separate switch for every feature on every site, one pause switch for all sites, and a master on/off that also turns off the pause. Click a heading (All sites, YouTube, Reddit, LinkedIn) to fold that section. On YouTube, related switches also share an all on/off switch (Shorts, Home page, Video page). It shows a short bar in the middle when only some are on, and clicking it then turns them all on. It follows light/dark mode. A contact address, defeed@emkel.xyz, is in small print at the very bottom.

**Known quirk:** if a YouTube search returns only Shorts, the results look empty and YouTube keeps loading more in the background.

## Browsers

| Browser | How |
|---|---|
| Firefox desktop | Main target. Needs Firefox 153 or newer, the current long-term support version (ESR) |
| Zen | Same build as Firefox (Zen is Firefox underneath) |
| Firefox for Android | Same build, not tested on a phone yet. Needs version 153 or newer; install from AMO once published (see [Publishing](#publishing)) |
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
npm run publish:firefox  # build + publish on AMO, publicly (see Publishing)
```

**Load a build by hand.**
- **Firefox:** `about:debugging` → This Firefox → Load Temporary Add-on → `.output/firefox-mv3/manifest.json`. It's removed when Firefox restarts. If a site isn't affected at all, check `about:addons` → Defeed → Permissions: Firefox lets you allow or block each site, and may not allow sites added by an update until you turn them on.
- **Chrome:** `chrome://extensions` → Developer mode → Load unpacked → `.output/chrome-mv3`.

## Publishing

Defeed is distributed through **AMO** (addons.mozilla.org, Mozilla's add-on site) as a **listed** add-on: it has a public page that anyone can find and install from. Mozilla signs it, Firefox updates it by itself, and Firefox Sync can install it on your other computers.

**Status:** the command is set up, but nothing has been published yet.

**Once: create the keys**
1. Sign in at [addons.mozilla.org](https://addons.mozilla.org) with a Mozilla account. Developers must turn on two-step authentication. Your display name there is public.
2. Open [Manage API Keys](https://addons.mozilla.org/en-US/developers/addon/api/key/) and generate credentials. You get a **JWT issuer** (the key) and a **JWT secret**. Save both in your password manager.
3. Create a file called `.env` in the repo root with these two lines. Git ignores it; never commit it.

   ```
   WEB_EXT_API_KEY=<JWT issuer>
   WEB_EXT_API_SECRET=<JWT secret>
   ```

**Every time: publish a version**
1. Raise the version, except for the very first upload: `npm version patch --no-git-tag-version`. AMO refuses a version number it has already seen, even if that version was deleted, and Firefox uses the number to find updates.
2. Run the checks from [Short version](#short-version).
3. Run `npm run publish:firefox`. It builds and uploads the extension, its source code (Mozilla requires it because the build is bundled) and the listing text from `amo-metadata.json`. It doesn't wait for approval; it prints a link where you can follow it.
4. Commit the new version number.

**Once, after the first upload: add the screenshots.** The command doesn't upload them. On the listing's edit page at addons.mozilla.org, add the images from `assets/listing/` in this order. Suggested captions:
1. `1-pause-page.png`: "Pause before opening a site. Continue unlocks after 5 seconds."
2. `2-popup-light.png`: "Every feature has its own switch."
3. `3-popup-dark.png`: "Follows your browser's light or dark mode."

They were captured in Chromium, so the font may differ slightly from Firefox. Retake them when the popup or pause page changes.

**Every time, after uploading: add a test login for the reviewers.** Mozilla asks for one when a feature needs an account, and LinkedIn does. The command sends the testing steps from `amo-metadata.json`, but this repo is public, so add the login by hand to that version's reviewer notes at addons.mozilla.org. Use a separate test account, never your own.

**Install it**
- **Firefox and Zen:** open Defeed's AMO page and click the install button. For your other computers, sign in to the same Mozilla account and turn on **Add-ons** in the browser's Sync settings.
- **Firefox for Android:** install it from the AMO page on the phone. Firefox Sync doesn't carry add-ons or their settings between desktop and Android, so set the switches there separately.

**Rebuild from source (for Mozilla reviewers):** run `npm ci && npm run build:firefox` (tested with Node 22). The result is in `.output/firefox-mv3`.

**Docs used:** [`web-ext sign`](https://extensionworkshop.com/documentation/develop/web-ext-command-reference), [API keys](https://mozilla.github.io/addons-server/topics/api/auth.html), [two-step authentication](https://blog.mozilla.org/addons/2021/03/11/two-factor-authentication-required-for-extension-developers), [listing categories](https://mozilla.github.io/addons-server/topics/api/categories.html) and [licenses](https://mozilla.github.io/addons-server/topics/api/licenses.html), [source code submission](https://extensionworkshop.com/documentation/publish/source-code-submission/), [version numbers](https://blog.mozilla.org/addons/2016/03/09/amo-updates-on-version-number-re-use/), [updates](https://extensionworkshop.com/documentation/manage/updating-your-extension/), [what Sync covers](https://support.mozilla.org/en-US/kb/how-do-i-choose-what-information-sync-firefox), [which add-ons Sync accepts](https://wiki.mozilla.org/Services/Sync/Addon_Sync), [settings sync on Android](https://extensionworkshop.com/documentation/develop/differences-between-desktop-and-android-extensions/).

## Privacy

- **No data collection:** Defeed has no server, analytics or tracking.
- **Permissions:** `storage`, to save your settings, and access to the YouTube, Reddit and LinkedIn pages it changes.
- **What it saves:** your switches, in the browser's synced extension storage, so your browser account may sync them between your devices. When you last used each site, and which popup sections are folded, stay on the device.
- **Private windows:** if you allow Defeed there, when you last used a site is kept in memory only and is gone when the browser closes.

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
lib/visits.ts               how long a visit lasts (15 minutes) and where it's remembered
lib/navigation.ts           in-app address changes (the browser's Navigation API)
entrypoints/pause/          the pause page and its 5-second wait
entrypoints/                content scripts, Shorts blocked page, popup, background script (visits in private windows)
lib/theme.css               colors for the popup and pages, light and dark
lib/                        settings storage and the code every site shares
assets/icon.svg             icon source; PNGs in public/icon/ are exported from it
assets/listing/             screenshots for the public AMO page; not part of the extension
```

**Add a site:** create `sites/<site>/` with `features.ts` and `<site>.css`, add it to `sites/index.ts`, then add an `entrypoints/<site>.content.ts` that matches the site's URLs and calls `runSite` and `pauseBeforeOpening`. Add the URLs to the `pause.html` entry in `wxt.config.ts` too, and check that `lib/pause.ts` skips the site's sign-in pages. The popup picks it up by itself.

## Icon

An abstract D with its middle slice missing: a feed with something taken out. #DEFEED (pale mint) on near-black.

## Colors

Neutral greys that follow the browser's light or dark mode, set in `lib/theme.css`. #DEFEED is a rare highlight, used only for the icon, the master switch and the countdown on the pause page.

## Credits and license

MIT, see [LICENSE](LICENSE). The selectors were written with these as reference only, no code copied:
- **YouTube:** [ublock-hide-yt-shorts](https://github.com/gijsdev/ublock-hide-yt-shorts), [Remove YouTube Suggestions](https://github.com/lawrencehook/remove-youtube-suggestions), [EasyList](https://github.com/easylist/easylist) (ads).
- **Reddit and LinkedIn:** [News Feed Eradicator lists](https://github.com/jordwest/news-feed-eradicator-lists), [EasyList](https://github.com/easylist/easylist), [uBlock Origin uAssets](https://github.com/uBlockOrigin/uAssets), [AdGuard Base](https://github.com/AdguardTeam/FiltersRegistry).
- **LinkedIn's Finnish "Mainostettu" label:** [FeedSponsorBlock](https://github.com/Hogwai/FeedSponsorBlock), [Hide n' Seek](https://github.com/damianmgarcia/Hide-n-Seek).
- **LinkedIn badges:** [LinkedOut](https://github.com/jackieoliver/linkedout).
