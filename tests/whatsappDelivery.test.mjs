import { createHmac } from 'node:crypto'
import { createRequire } from 'node:module'
import assert from 'node:assert/strict'
import test from 'node:test'

const require = createRequire(import.meta.url)
const { validSignature, mergeDelivery } = require('../functions/whatsappDelivery.js')

test('webhook signature validates the exact raw request body and secret', () => {
  const body = Buffer.from('{"object":"whatsapp_business_account"}')
  const signature = `sha256=${createHmac('sha256', 'secret').update(body).digest('hex')}`
  assert.equal(validSignature(body, signature, 'secret'), true)
  assert.equal(validSignature(Buffer.from('{}'), signature, 'secret'), false)
  assert.equal(validSignature(body, signature, 'wrong'), false)
  assert.equal(validSignature(body, 'sha256=1234', 'secret'), false)
})

test('out-of-order notifications do not overwrite delivered or read statuses', () => {
  const sent = { status: 'sent', timestamp: 1 }
  const delivered = { status: 'delivered', timestamp: 2 }
  const read = { status: 'read', timestamp: 3 }
  const failed = { status: 'failed', timestamp: 4, errorCode: 131026 }
  assert.equal(mergeDelivery(sent, delivered), delivered)
  assert.equal(mergeDelivery(delivered, sent), delivered)
  assert.equal(mergeDelivery(delivered, failed), delivered)
  assert.equal(mergeDelivery(delivered, read), read)
  assert.equal(mergeDelivery(read, failed), read)
  assert.equal(mergeDelivery(sent, failed), failed)
  assert.equal(mergeDelivery(failed, sent), failed)
  assert.equal(mergeDelivery(failed, delivered), delivered)
})
