import fs from 'fs'
import path from 'path'
import crypto from 'crypto'
import fsPromises from 'fs/promises'
import { pipeline } from 'stream/promises'
import { pathResolver } from '../utils/pathResolver.js'

export async function encrypt(STATE, args) {
  let resolvedInput;
  let resolvedOutput;

  try {
    if (!args.input || !args.output || !args.password) {
      throw new Error()
    }
    resolvedInput = pathResolver(STATE, args.input)
    resolvedOutput = pathResolver(STATE, args.output)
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

  try {
    await pipeline(readable, cipher, writable, {end: false})
    writable.write(cipher.getAuthTag())
    writable.end()
    console.log('Encryption successful');
  } catch (error) {
    console.error('Encryption failed');
  }
}