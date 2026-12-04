import { expect, test } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import './style.css'

test('flex layout geometry', () => {
  document.body.innerHTML = `<div style="display:flex;width:300px"><div style="flex:1;height:10px"></div><div style="width:100px;height:10px"></div></div>`
  const [a, b] = [...document.querySelectorAll('div > div')].map(e => e.getBoundingClientRect())
  expect([a.width, b.width, b.left - a.left]).toEqual([200, 100, 200])
})

test('vite css import applies', () => {
  document.body.innerHTML = `<p class="spike">x</p>`
  expect(getComputedStyle(document.querySelector('p')!).color).toBe('rgb(0, 128, 0)')
})

test('toBeVisible / display:none', async () => {
  document.body.innerHTML = `<p>shown</p><p style="display:none">hidden</p>`
  await expect.element(page.getByText('shown')).toBeVisible()
  await expect.element(page.getByText('hidden')).not.toBeVisible()
})

test('hover', async () => {
  document.body.innerHTML = `<button>h</button>`
  let hovered = false
  document.querySelector('button')!.addEventListener('pointerenter', () => { hovered = true })
  await userEvent.hover(page.getByRole('button'))
  expect(hovered).toBe(true)
})

test('canvas 2d', () => {
  const c = document.createElement('canvas')
  const ctx = c.getContext('2d')!
  ctx.fillStyle = 'red'
  ctx.fillRect(0, 0, 1, 1)
  expect([...ctx.getImageData(0, 0, 1, 1).data]).toEqual([255, 0, 0, 255])
})

test('web worker', async () => {
  const w = new Worker(URL.createObjectURL(new Blob(['onmessage = e => postMessage(e.data * 2)'])))
  const r = await new Promise(res => { w.onmessage = e => res(e.data); w.postMessage(21) })
  expect(r).toBe(42)
})

test('requestAnimationFrame', async () => {
  await new Promise(r => requestAnimationFrame(r))
})

test('matchMedia / viewport', () => {
  expect([innerWidth, innerHeight]).toEqual([414, 896])
  expect(matchMedia('(min-width: 400px)').matches).toBe(true)
})

test('text measuring', () => {
  document.body.innerHTML = `<span style="font: 16px sans-serif">hello world</span>`
  const w = document.querySelector('span')!.getBoundingClientRect().width
  console.error('text width', w)
  expect(w).toBeGreaterThan(50)
})
