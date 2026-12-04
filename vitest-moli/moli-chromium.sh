#!/bin/sh
# Playwright spawns this as "chromium" with Chromium flags, which Moli rejects.
exec "${MOLI_BIN:-moli}" serve --remote-debugging-pipe --realtime
