import fs from 'fs'
import path from 'path'
import crypto from 'crypto'
import fsPromises from 'fs/promises'
import { pipeline } from 'stream/promises'
import { pathResolver } from '../utils/pathResolver.js'

export async function encrypt(STATE, args) {
  let resolvedInput = pathResolver(STATE, args.input)
  let resolvedOutput = pathResolver(STATE, args.output)

  try {
    if (!args.input || !args.output || !args.password) {
      throw new Error()
    }
    await fsPromises.access(resolvedInput)
    if (path.extname(args.output) !== '.enc') {
      throw new Error()
    }
  } catch (error) {
    console.error('Operation failed')
    return
  }

  const readable = fs.createReadStream(resolvedInput)
  const writable = fs.createWriteStream(resolvedOutput)

  const algorithm = 'aes-256-gcm'
  const salt = crypto.randomBytes(16)
  const iv = crypto.randomBytes(12)
  const key = crypto.scryptSync(args.password, salt, 32)
  const cipher = crypto.createCipheriv(algorithm, key, iv)

  writable.write(Buffer.concat([salt, iv]))

  await pipeline(readable, cipher, writable)

  writable.write(cipher.getAuthTag())
}
