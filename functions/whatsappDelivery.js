const { createHmac, timingSafeEqual } = require('node:crypto')

function validSignature(rawBody, signature, secret) {
  if (!Buffer.isBuffer(rawBody) || !secret || !/^sha256=[a-f0-9]{64}$/i.test(signature || '')) return false
  const received = Buffer.from(signature.slice(7), 'hex')
  const expected = createHmac('sha256', secret).update(rawBody).digest()
  return received.length === expected.length && timingSafeEqual(received, expected)
}

function mergeDelivery(previous, incoming) {
  const rank = { sent: 1, delivered: 2, read: 3 }
  if (!['sent', 'delivered', 'read', 'failed'].includes(incoming.status)) return previous
  if (!previous?.status) return incoming
  if (previous.status === 'read') return previous
  if (incoming.status === 'read') return incoming
  if (previous.status === 'delivered') return previous
  if (incoming.status === 'delivered') return incoming
  if (previous.status === 'failed' || incoming.status === 'failed') {
    return incoming.timestamp >= previous.timestamp ? incoming : previous
  }
  return rank[incoming.status] >= rank[previous.status] ? incoming : previous
}

module.exports = { validSignature, mergeDelivery }
