import { createRequire } from 'node:module'
import test from 'node:test'
import assert from 'node:assert/strict'

const { createExchangeDraw } = createRequire(import.meta.url)('../functions/exchangeDraw.js')

test('each participant gives to a different person and every person receives once', () => {
  for (let count = 2; count <= 30; count += 1) {
    const participants = Array.from({ length: count }, (_, index) => ({ id: index }))
    for (let attempt = 0; attempt < 25; attempt += 1) {
      const draw = createExchangeDraw(participants)
      assert.equal(draw.length, count)
      assert.equal(new Set(draw.map(({ participant }) => participant.id)).size, count)
      assert.equal(new Set(draw.map(({ recipient }) => recipient.id)).size, count)
      assert.ok(draw.every(({ participant, recipient }) => participant.id !== recipient.id))
      assert.deepEqual(participants.map(({ id }) => id), Array.from({ length: count }, (_, index) => index))
    }
  }
})

test('a draw requires at least two people', () => {
  assert.throws(() => createExchangeDraw([]))
  assert.throws(() => createExchangeDraw([{ id: 1 }]))
})
