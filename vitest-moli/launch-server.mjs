// Playwright server that launches Moli through the wrapper.
// Vitest connects to it with MODE=server.
import { chromium } from 'playwright'
const server = await chromium.launchServer({
  executablePath: new URL('./moli-chromium.sh', import.meta.url).pathname,
  host: '127.0.0.1',
  port: 9333,
  wsPath: '/moli',
})
console.log(server.wsEndpoint())
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => server.close().then(() => process.exit(0)))
}
