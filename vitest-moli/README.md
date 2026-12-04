# Vitest browser mode on Moli

[Moli](https://github.com/lexmount/moli) is a headless browser written in Rust. It is its own engine, not Chromium. It uses V8 for JavaScript, Servo's Stylo for CSS, and Taffy and Parley for layout. It speaks CDP, so Vitest's Playwright provider can drive it as `chromium`. This example runs the same tests in four setups. See https://github.com/vitest-dev/vitest/discussions/12185 for context.

## How to run

Install Moli 1.1.30 or later and put `moli` on your `PATH`, or set `MOLI_BIN` to the binary.

```sh
pnpm i

# The provider launches Moli through ./moli-chromium.sh
pnpm test

# Playwright's own Chromium, for comparison
MODE=chromium pnpm test

# Playwright server that launches Moli, with a plain `connectOptions.wsEndpoint`
node launch-server.mjs
MODE=server pnpm test

# `moli serve` over CDP, which needs a `connectOverCDP` monkeypatch in the config
moli serve --realtime
MODE=cdp pnpm test

# Wall time and peak memory, Chromium against Moli
pnpm bench
```

## What works

All tests pass in all four setups. They cover DOM, `vi.mock`, `userEvent` (click, fill, keyboard, hover), `page.screenshot`, `cdp()`, a Vite CSS import, flex layout geometry, text width, canvas pixels, a Web Worker, `requestAnimationFrame`, and `matchMedia`. Layout geometry and text width match Chromium exactly. The screenshot is a correct render.

## What to watch for

- Moli rejects the Chromium flags that Playwright passes on launch, so `moli-chromium.sh` drops them and runs `moli serve --remote-debugging-pipe --realtime`.
- `--realtime` is required, and Moli marks it experimental. Moli's other layout modes break `userEvent` and `page.screenshot`:
  - The default mode has no real layout, so clicks time out with "element is not visible", and screenshots are not supported.
  - With `--lazy`, the layout is frozen on the first geometry read. Elements that a later test adds have no size, so `userEvent.fill` and `page.screenshot` time out with "element is not visible". Each test passes when it runs alone.
- Moli 1.1.29 passes the tests too, but the provider waits about 30 seconds for the browser to exit at shutdown. 1.1.30 exits right away.
- Moli reports itself as Chrome 156 on Windows in `navigator.userAgent`, whatever the host OS is.

## Performance

`pnpm bench` runs 20 copies of `src/interaction.test.ts`. Results on an Apple M4 Pro (12 cores):

| Browser | Files | Wall time | Peak browser RSS |
| --- | --- | ---: | ---: |
| Chromium | serial | 2.58s | 395MB |
| Moli | serial | 3.30s | 297MB |
| Chromium | parallel | 1.52s | 1757MB |
| Moli | parallel | 1.67s | 613MB |

- Wall time is about the same, and Moli is slightly slower. Most of the time goes to Vite transforms and module requests, which the browser engine does not change.
- Memory is where Moli wins. With parallel files, it uses about a third of Chromium's memory, During the parallel run, Chromium had 14 processes (11 of them renderers), and Moli had one.
- RSS is summed over the browser processes with `ps`, so pages that processes share are counted more than once. Treat the ratio as rough.

## Compared with Obscura

[Obscura](https://github.com/h4ckf0r0day/obscura) is another Rust headless browser with its own engine and a CDP server. Obscura v0.2.3 accepted every setup command that Playwright sent through `connectOverCDP`, but Vitest could not start any test on it, for two reasons:

- Its in-page `WebSocket` is a stub. It fires `open` but never connects. Vitest's page talks to the Vitest server over a WebSocket, so it waits forever.
- It skips module scripts inside iframes. Vitest runs each test file in an iframe whose entry is a module script.

Moli implements both, which is why it gets through. So a CDP server that accepts Playwright's commands is not enough on its own. The page also needs a real WebSocket, iframes, and ES modules.

## Wiring

Vitest's Playwright provider calls `chromium.connect()` for `connectOptions`, which speaks Playwright's own protocol, not CDP. So connecting to `moli serve` over CDP needs the monkeypatch in `vitest.config.ts`. Moli also supports `--remote-debugging-pipe`, which is how Playwright launches Chromium, so `launchOptions.executablePath` plus the wrapper works without any CDP connection. That makes the `launch` setup the simplest one for Moli. A first-class `connectOverCDP` option in the provider would still help browsers that only offer a CDP endpoint, such as Obscura or a remote `moli serve`.

Tested with Moli 1.1.30, Vitest 5.1.2, and Playwright 1.65.2 on macOS arm64.
