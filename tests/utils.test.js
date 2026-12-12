import { test } from 'node:test'
import assert from 'node:assert/strict'
import { formatCardInput, luhn, maskNumber, shortDate, signed } from '../src/utils.js'

test('luhn accepts valid and rejects invalid numbers', () => {
  assert.equal(luhn('4242424242424242'), true)
  assert.equal(luhn('4242424242424241'), false)
})

test('card input is grouped by 4 and capped at 16 digits', () => {
  assert.equal(formatCardInput('4242a4242 42424242 9999'), '4242 4242 4242 4242')
})

test('money helpers', () => {
  assert.equal(signed(-2500), '-$2,500')
  assert.equal(signed(750), '+$750')
  assert.equal(maskNumber('3778452188901234'), '3778 **** **** 1234')
})

test('short date uses 12-hour time', () => {
  assert.equal(shortDate('2026-12-11T00:30'), '11 Dec, 12.30 AM')
  assert.equal(shortDate('2026-12-08T15:29'), '8 Dec, 03.29 PM')
})
