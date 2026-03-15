import path from 'path'
import fs from 'fs'
import fsPromises from 'fs/promises'
import crypto from 'crypto'
import { pathResolver } from '../utils/pathResolver.js'
import { pipeline } from 'stream/promises'

export async function decrypt(STATE, args) {
  let resolvedInput
  let resolvedOutput

  try {
    if (!args.input || !args.output || !args.password) {
      throw new Error()
    }
    resolvedInput = pathResolver(STATE, args.input)
    resolvedOutput = pathResolver(STATE, args.output)
    await fsPromises.access(resolvedInput)
  } catch (error) {
    console.error('Operation failed')
    return
  }

  const filehandle = await fsPromises.open(resolvedInput, 'r')

  const header = Buffer.alloc(28)
  await filehandle.read(header, 0, 28, 0)

  const authTag = Buffer.alloc(16)
  const { size } = await fsPromises.stat(resolvedInput)
  await filehandle.read(authTag, 0, 16, size - 16)

  await filehandle.close()

  const algorithm = 'aes-256-gcm'
  const salt = header.subarray(0, 16)
  const iv = header.subarray(16, 28)
  const key = crypto.scryptSync(args.password, salt, 32)
  const decipher = crypto.createDecipheriv(algorithm, key, iv)
  decipher.setAuthTag(authTag)

  const readable = fs.createReadStream(resolvedInput, {
    start: 28,
    end: size - 17,
  })
  const writable = fs.createWriteStream(resolvedOutput)

  try {
    await pipeline(readable, decipher, writable)
    console.log('Decryption successful')
  } catch (error) {
    console.error('Decryption failed')
  }
}