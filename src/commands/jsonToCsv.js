import { Transform } from 'stream'
import { pipeline } from 'stream/promises'
import fs from 'fs'
import fsPromises from 'fs/promises'
import path from 'path'
import { pathResolver } from '../utils/pathResolver.js'

export async function jsonToCsv(STATE, args) {
  const input = pathResolver(STATE, args.input)
  const output = pathResolver(STATE, args.output)

  try {
    if (!input || !output) throw new Error()
    await fsPromises.access(input)
    if (path.extname(output) !== '.csv' || path.extname(input) !== '.json') {
      throw new Error()
    }
  } catch (err) {
    console.error('Invalid input')
    return
  }

  const readable = fs.createReadStream(input, { encoding: 'utf-8' })
  const writable = fs.createWriteStream(output)

  const convertFile = new Transform({
    transform(chunk, encoding, callback) {
      this.buffer = (this.buffer || '') + chunk.toString()
      callback()
    },
    flush(callback) {
      const data = JSON.parse(this.buffer)
      this.push(`${Object.keys(data[0]).join(',')}\n`)
      for (const obj of data) {
        this.push(`${Object.values(obj).join(',')}\n`)
      }
      callback()
    },
  })

  try {
    await pipeline(readable, convertFile, writable)
    console.log('JSON to CSV was converted successfully!')
  } catch (error) {
    console.error('Operation failed')
  }
}
