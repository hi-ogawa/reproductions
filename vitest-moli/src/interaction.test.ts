import { expect, test } from 'vitest'
import { page, userEvent } from 'vitest/browser'

test('click updates status', async () => {
  document.body.innerHTML = `<button>Save</button><p role="status"></p>`
  document.querySelector('button')!.addEventListener('click', () => {
    document.querySelector('p')!.textContent = 'Saved'
  })
  await page.getByRole('button', { name: 'Save' }).click()
  await expect.element(page.getByRole('status')).toHaveTextContent('Saved')
})

test('fill input', async () => {
  document.body.innerHTML = `<label>Name <input /></label>`
  await userEvent.fill(page.getByLabelText('Name'), 'moli')
  expect(document.querySelector('input')!.value).toBe('moli')
})

test('keyboard', async () => {
  document.body.innerHTML = `<input />`
  const input = document.querySelector('input')!
  input.focus()
  await userEvent.keyboard('abc')
  expect(input.value).toBe('abc')
})
