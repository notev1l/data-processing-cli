import { Transform } from 'stream'
import { pipeline } from 'stream/promises'
import fs from 'fs'
import fsPromises from 'fs/promises'
import path from 'path'

export async function csvToJson(STATE, args) {

  try {
    await fsPromises.access(args.input)
    if (!args.output || path.extname(args.output) !== '.json' || path.extname(args.input) !== '.csv') {
      throw new Error;
    }
  } catch (err) {
    console.error('Operation failed')
    return
  }

  const readable = fs.createReadStream(args.input, { encoding: 'utf-8' })
  const writable = fs.createWriteStream(args.output)

  const convertFile = new Transform({
    transform(chunk, encoding, callback) {
      const header = chunk.toString().split('\r\n')[0].split(',')
      const data = chunk.toString().split('\r\n').slice(1)

      for (const line of data) {
        let lineObj = {}
        for (const [index, value] of line.split(',').entries()) {
          lineObj[header[index]] = value
        }
        this.result.push(lineObj)
      }
      callback()
    },
    flush(callback) {
      this.push(JSON.stringify(this.result))
      callback()
    },
  })

  convertFile.result = []

  try {
    await pipeline(readable, convertFile, writable)
    console.log('CSV to JSON was converted successfully!');
  } catch (err) {
    console.error('Operation failed');
  }
}
