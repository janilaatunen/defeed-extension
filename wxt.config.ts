import { defineConfig } from 'wxt';

export default defineConfig({
  manifestVersion: 3,
  manifest: ({ browser }) => ({
    name: 'Defeed',
    permissions: ['storage'],
    // Without this Chrome refuses to open the pause and blocked pages in incognito. Firefox has no such key.
    ...(browser === 'chrome' && { incognito: 'split' as const }),
    // Put the button in the toolbar instead of the extensions menu. Chrome has no such key.
    ...(browser === 'firefox' && { action: { default_area: 'navbar' as const } }),
    // Extension pages must be reachable from a site for its content script to navigate to them.
    web_accessible_resources: [
      {
        resources: ['blocked.html'],
        matches: ['*://www.youtube.com/*', '*://m.youtube.com/*'],
      },
      {
        resources: ['pause.html'],
        matches: [
          '*://www.youtube.com/*',
          '*://m.youtube.com/*',
          '*://www.reddit.com/*',
          '*://www.linkedin.com/*',
        ],
      },
    ],
    browser_specific_settings: {
      gecko: {
        id: 'defeed@defeed-extension',
        // The current ESR.
        strict_min_version: '153.0',
        data_collection_permissions: { required: ['none'] },
      },
      gecko_android: {
        strict_min_version: '153.0',
      },
    },
  }),
});
