const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: __dirname,
  outputDir: './test-results',
  fullyParallel: true,
  workers: 4,
  reporter: 'list',
  timeout: 20000,
  use: {
    channel: 'msedge', // instalirani Edge, preglednik se ne preuzima
    viewport: { width: 1440, height: 900 },
  },
});
