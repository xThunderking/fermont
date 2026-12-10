const { randomInt } = require('node:crypto')

function createExchangeDraw(participants, randomIndex = randomInt) {
  if (participants.length < 2) throw new Error('At least two participants are required.')
  const shuffled = [...participants]
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swap = randomIndex(index + 1)
    ;[shuffled[index], shuffled[swap]] = [shuffled[swap], shuffled[index]]
  }
  return shuffled.map((participant, index) => ({
    participant,
    recipient: shuffled[(index + 1) % shuffled.length],
  }))
}

module.exports = { createExchangeDraw }
