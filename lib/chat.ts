import { createPublicKey, verify } from 'node:crypto'

import { signInText } from './signin'
export type { Message } from './signin'

const ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'

function base58(text: string) {
  let value = BigInt(0)
  for (const ch of text) {
    const i = ALPHABET.indexOf(ch)
    if (i < 0) throw new Error('bad base58')
    value = value * BigInt(58) + BigInt(i)
  }
  let hex = value.toString(16)
  if (hex.length % 2) hex = `0${hex}`
  const zeros = text.length - text.replace(/^1+/, '').length
  return Buffer.concat([Buffer.alloc(zeros), value ? Buffer.from(hex, 'hex') : Buffer.alloc(0)])
}

/** Proof that the sender controls the wallet: an ed25519 signature, valid for a day. */
export function signedBy(address: string, time: number, signature: string) {
  const age = Date.now() - time
  if (!(age > -300_000 && age < 86_400_000)) return false
  return verified(address, signInText(address, time), signature)
}

export function verified(address: string, message: string, signature: string) {
  try {
    const raw = base58(address)
    if (raw.length !== 32) return false
    const key = createPublicKey({ key: Buffer.concat([Buffer.from('302a300506032b6570032100', 'hex'), raw]), format: 'der', type: 'spki' })
    return verify(null, Buffer.from(message), key, Buffer.from(signature, 'base64'))
  } catch {
    return false
  }
}

/** Links, domains and address-like strings are refused: they are how fake CAs get spread. */
export const isUnsafe = (text: string) =>
  /https?:|www\.|t\.me|\b[a-z0-9-]+\s*(\.|\(dot\)|\[\.\])\s*(com|io|fun|pro|xyz|net|org|me|app|gg|finance)\b|[1-9A-HJ-NP-Za-km-z]{28,}/i.test(text)
