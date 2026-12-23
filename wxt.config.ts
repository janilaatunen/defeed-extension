import { defineConfig } from 'wxt';

export default defineConfig({
  manifestVersion: 3,
  manifest: {
    name: 'Defeed',
    permissions: ['storage'],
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
        id: 'defeed@laatunen.fi',
        strict_min_version: '128.0',
        data_collection_permissions: { required: ['none'] },
      },
      gecko_android: {
        strict_min_version: '128.0',
      },
    },
  },
});
