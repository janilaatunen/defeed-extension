# AGENTS.md

Defeed: MV3 browser extension (Firefox, Zen, Firefox Android, Chrome) that hides distracting site elements. WXT + TypeScript, no UI framework. MIT licensed.

## Verify

Run after every change:

```bash
npm run compile && npm test && npm run build && npm run build:firefox
```

Run one test file with `npx vitest run <path>`. Keep tests next to the code as `<name>.test.ts`.

Test site rules by loading `.output/chrome-mv3` in Playwright Chromium. If a site is unreachable or needs a login, serve stub markup via `context.route()` and report the live site as unverified.

## Sites and features

- Put each site in `sites/<site>/` (`features.ts` + `<site>.css`) and register it in `sites/index.ts`.
- Put hiding rules in the site's CSS file. Use JS in `entrypoints/<site>.content.ts` only for what CSS cannot do (matching text, clicking).
- Key every rule off `html[data-defeed-<kebab-feature-id>]`; `lib/apply.ts` sets the attributes.
- Start every content script with `runSite()` (`lib/run.ts`); it owns settings, attributes and the page observer.
- Call `isPageOpening()` first in `main()`, before any `await`, and pass it to `pauseBeforeOpening()` (`lib/pause.ts`) after `runSite()`. Firefox runs content scripts in already open tabs on install and update; never navigate those away.
- List the site's URLs under `pause.html` in `wxt.config.ts`. Add the site's sign-in paths to `SIGN_IN_PATH` so logins are never interrupted.
- Never rename a feature `id`; it is the stored settings key (`lib/settings.ts`).
- Prefer custom element tag names (`ytd-*`, `ytm-*`, `shreddit-*`) over class names. LinkedIn's class names are hashed; use ids, `componentkey` and `data-*` there.
- Cover desktop (`www.youtube.com`) and mobile (`m.youtube.com`) for every YouTube feature.

## Privacy

- Ask before adding a permission, a new host or any network request. The manifest declares that no data is collected (`data_collection_permissions`), and the README promises it.
- Keep visit times in `local:` storage; only settings go in `sync:`. Save nothing about private windows to disk (Mozilla policy); use `session:` through the background script (`lib/visits.ts`).

## README

- Update `README.md` in the same change as the behavior it describes.
- In the "Checked" columns, write "Live" only for what was checked on the real site; otherwise write "Test page".

## Releases

- Never upload to AMO or change the version unless asked; a listed version is public.

## Licensing

- Never copy code from MPL, GPL, AGPL or unlicensed projects; use them as reference only.
- Credit selector sources in the header comment of the site CSS file and in the README.

## Fixed values

- Keep `browser_specific_settings.gecko.id` = `defeed@defeed-extension`; changing it breaks signing and updates.
- Edit `assets/icon.svg`, then re-export `public/icon/{16,32,48,96,128}.png`; never edit the PNGs directly.
- Take colors from `lib/theme.css`. Keep UI neutral grey; use #DEFEED only for the icon, master switch and pause countdown.
- AMO API keys live in `.env` (gitignored).
