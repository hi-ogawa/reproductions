import { playwright } from '@vitest/browser-playwright'
import { chromium } from 'playwright'
import { defineConfig } from 'vitest/config'

// MODE=launch (default): the provider launches Moli through moli-chromium.sh
// MODE=server: connect to the Playwright server started by launch-server.mjs
// MODE=cdp: connect over CDP to a running `moli serve --realtime`
// MODE=chromium: Playwright's own Chromium, for comparison
const mode = process.env.MODE ?? 'launch'

if (mode === 'cdp') {
  // the provider only calls `chromium.connect`, which speaks Playwright's own protocol
  chromium.connect = ((wsEndpoint: string, options: any) =>
    chromium.connectOverCDP(wsEndpoint, { timeout: options?.timeout })) as any
}

export default defineConfig({
  test: {
    include: process.env.BENCH ? ['bench/*.test.ts'] : ['src/*.test.ts'],
    browser: {
      enabled: true,
      headless: true,
      provider: playwright({
        launchOptions:
          mode === 'launch'
            ? { executablePath: new URL('./moli-chromium.sh', import.meta.url).pathname }
            : undefined,
        connectOptions:
          mode === 'cdp'
            ? { wsEndpoint: 'http://127.0.0.1:9222' }
            : mode === 'server'
              ? { wsEndpoint: 'ws://127.0.0.1:9333/moli' }
              : undefined,
      }),
      instances: [{ browser: 'chromium' }],
    },
  },
})
