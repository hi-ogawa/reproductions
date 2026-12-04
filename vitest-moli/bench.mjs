// Runs 20 copies of src/interaction.test.ts on Chromium and on Moli,
// serial and parallel, and prints wall time and peak browser RSS.
import { execFileSync, spawn } from 'node:child_process'
import fs from 'node:fs'

const FILES = 20
fs.rmSync('bench', { recursive: true, force: true })
fs.mkdirSync('bench')
const source = fs.readFileSync('src/interaction.test.ts', 'utf8')
for (let i = 0; i < FILES; i++) {
  fs.writeFileSync(`bench/interaction-${i}.test.ts`, source)
}

// Summed RSS of all browser processes, so shared pages are counted more than once.
const browserPattern = {
  chromium: /ms-playwright/,
  launch: /moli serve/,
}

function sampleRss(pattern) {
  const out = execFileSync('ps', ['-axo', 'rss=,command='], { encoding: 'utf8' })
  let kb = 0
  for (const line of out.split('\n')) {
    const match = line.trim().match(/^(\d+)\s+(.*)$/)
    if (match && pattern.test(match[2])) kb += Number(match[1])
  }
  return kb
}

function run(mode, parallel) {
  return new Promise((resolve, reject) => {
    const start = performance.now()
    let peakKb = 0
    const timer = setInterval(() => {
      peakKb = Math.max(peakKb, sampleRss(browserPattern[mode]))
    }, 50)
    const child = spawn(
      'pnpm',
      ['vitest', 'run', 'bench', `--fileParallelism=${parallel}`],
      { env: { ...process.env, MODE: mode, BENCH: '1' }, stdio: 'ignore' },
    )
    child.on('exit', (code) => {
      clearInterval(timer)
      if (code !== 0) return reject(new Error(`${mode} parallel=${parallel} exited with ${code}`))
      resolve({ wall: (performance.now() - start) / 1000, peakMb: Math.round(peakKb / 1024) })
    })
  })
}

const rows = []
for (const parallel of [false, true]) {
  for (const mode of ['chromium', 'launch']) {
    await run(mode, parallel) // warm up
    const { wall, peakMb } = await run(mode, parallel)
    rows.push(`| ${mode === 'launch' ? 'Moli' : 'Chromium'} | ${parallel ? 'parallel' : 'serial'} | ${wall.toFixed(2)}s | ${peakMb}MB |`)
  }
}
console.log('| Browser | Files | Wall time | Peak browser RSS |')
console.log('| --- | --- | ---: | ---: |')
console.log(rows.join('\n'))
