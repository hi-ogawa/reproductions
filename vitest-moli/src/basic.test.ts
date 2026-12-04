import { expect, test } from 'vitest'
import { cdp, page } from 'vitest/browser'

test('dom', () => {
  document.body.innerHTML = '<button>hello</button>'
  expect(document.querySelector('button')!.textContent).toBe('hello')
  console.error('userAgent =', navigator.userAgent)
})

test('screenshot', async () => {
  document.body.innerHTML = '<h1 style="color: red">screenshot</h1>'
  const path = await page.screenshot({ path: '__screenshots__/basic.png' })
  expect(path).toBeTruthy()
})

test('cdp', async () => {
  const result = await cdp().send('Runtime.evaluate', { expression: '1 + 1' })
  expect(result.result.value).toBe(2)
})
