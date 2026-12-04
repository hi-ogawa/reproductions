# Vitest browser mode on Moli

[Moli](https://github.com/lexmount/moli) is a headless browser written in Rust. It is its own engine, not Chromium, but it speaks CDP, so Vitest's Playwright provider can drive it as `chromium`. This example runs the same tests in four setups. See https://github.com/vitest-dev/vitest/discussions/12185 for context.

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
```

## Notes

- Moli rejects the Chromium flags that Playwright passes on launch, so `moli-chromium.sh` drops them and runs `moli serve --remote-debugging-pipe --realtime`.
- `--realtime` is required. Moli's other layout modes break `userEvent` and `page.screenshot`:
  - The default mode has no real layout, so clicks time out with "element is not visible", and screenshots are not supported.
  - With `--lazy`, the layout is frozen on the first geometry read. Elements that a later test adds have no size, so `userEvent.fill` and `page.screenshot` time out with "element is not visible".
- Moli 1.1.29 passes the tests too, but the provider waits about 30 seconds for the browser to exit at shutdown. 1.1.30 exits right away.
- Moli reports itself as Chrome 156 on Windows in `navigator.userAgent`, whatever the host OS is.
- With 20 test files on macOS arm64, wall time is about the same as Chromium. Peak memory with parallel files is about a third of Chromium's (604MB against 1772MB, measured roughly with `ps`).

Tested with Moli 1.1.30, Vitest 5.1.2, and Playwright 1.65.2 on macOS arm64.
