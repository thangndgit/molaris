import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

/**
 * Prefer Playwright's bundled Chromium in CI (`npx playwright install chromium`).
 * Set `MOLARIS_TEST_CHANNEL=chrome` to launch system Google Chrome when the
 * Playwright browser download is unavailable locally.
 */
const channel = process.env.MOLARIS_TEST_CHANNEL;

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts', 'tests/**/*.test.ts'],
    browser: {
      enabled: true,
      provider: playwright(
        channel ? { launchOptions: { channel } } : undefined,
      ),
      headless: true,
      instances: [{ browser: 'chromium' }],
    },
  },
});
