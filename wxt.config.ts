import { defineConfig } from 'wxt';

export default defineConfig({
  srcDir: 'src',
  manifest: {
    name: 'Slop Filter',
    description: 'Hide AI-generated content on YouTube. Runs entirely in your browser.',
    permissions: ['storage', 'alarms'],
  },
});
