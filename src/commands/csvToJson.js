import { Transform } from 'stream'
import { pipeline } from 'stream/promises'
import fs from 'fs'
import fsPromises from 'fs/promises'
import path from 'path'
import { pathResolver } from '../utils/pathResolver.js'

export async function csvToJson(STATE, args) {

  const input = pathResolver(STATE, args.input);
  const output = pathResolver(STATE, args.output);

  try {
    if (!input || !output) {
      throw new Error;
    }
    await fsPromises.access(input)
    if (path.extname(output) !== '.json' || path.extname(input) !== '.csv') {
      throw new Error;
    }
  } catch (err) {
    console.error('Operation failed')
    return
  }

  const readable = fs.createReadStream(input, { encoding: 'utf-8' })
  const writable = fs.createWriteStream(output)

  let buffer = '';
  const convertFile = new Transform({
    transform(chunk, encoding, callback) {
      buffer += chunk.toString();
      callback();
    },
    flush(callback) {
      const header = buffer.split('\n')[0].split(',')
      const data = buffer.split('\n').slice(1)
      const result = [];
      
      for (const line of data) {
        if (!line) continue;
        let lineObj = {}
        for (const [index, value] of line.split(',').entries()) {
          lineObj[header[index]] = value
        }
        result.push(lineObj)
      }

      this.push(JSON.stringify(result))
      callback()
    },
  })

  try {
    await pipeline(readable, convertFile, writable)
    console.log('CSV to JSON was converted successfully!');
  } catch (err) {
    console.error('Operation failed');
  }
}
