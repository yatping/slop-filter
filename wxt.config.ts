import { defineConfig } from 'wxt';

export default defineConfig({
  srcDir: 'src',
  manifest: ({ browser }) => ({
    name: 'Slop Filter',
    description: 'Hide AI-generated content on YouTube and Facebook. Runs entirely in your browser.',
    homepage_url: 'https://github.com/yatping/slop-filter',
    permissions: ['storage', 'alarms'],
    ...(browser === 'firefox' && {
      browser_specific_settings: {
        gecko: {
          id: 'slop-filter@yatping.github.io',
          // Firefox's required declaration: the extension collects no user data.
          data_collection_permissions: { required: ['none'] },
        },
      },
    }),
  }),
});
