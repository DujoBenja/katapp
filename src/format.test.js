import { test } from 'node:test'
import assert from 'node:assert/strict'
import { formatEUR } from './format.js'

// Intl puts a no-break space before the euro sign; compare with a plain space.
const plain = (s) => s.replace(/\s/g, ' ')

test('formatEUR uses the Croatian format: decimal comma, two decimals, euro sign last', () => {
  assert.equal(plain(formatEUR(19.9)), '19,90 €')
  assert.equal(plain(formatEUR(12)), '12,00 €')
})

test('formatEUR groups thousands with a dot', () => {
  assert.equal(plain(formatEUR(1234.5)), '1.234,50 €')
})

test('formatEUR accepts numeric strings', () => {
  assert.equal(plain(formatEUR('7.5')), '7,50 €')
})

test('formatEUR falls back to zero for missing or non-numeric values', () => {
  for (const value of [null, undefined, '', 'abc', NaN]) {
    assert.equal(plain(formatEUR(value)), '0,00 €')
  }
})
