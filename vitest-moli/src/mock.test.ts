import { expect, test, vi } from 'vitest'
import { value } from './dep'

vi.mock('./dep', () => ({ value: () => 'mocked' }))

test('mock', () => {
  expect(value()).toBe('mocked')
})
