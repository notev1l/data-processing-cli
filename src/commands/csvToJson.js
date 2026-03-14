import { Transform } from 'stream'
import { pipeline } from 'stream/promises'
import fs from 'fs'
import fsPromises from 'fs/promises'
import path from 'path'
import { pathResolver } from '../utils/pathResolver.js'

export async function csvToJson(STATE, args) {

  let resolvedInput;
  let resolvedOutput;

  try {
    if (!args.output || !args.input) {
      throw new Error;
    }
    resolvedInput = pathResolver(STATE, args.input);
    resolvedOutput = pathResolver(STATE, args.output);
    await fsPromises.access(resolvedInput)
    if (path.extname(resolvedOutput) !== '.json' || path.extname(resolvedInput) !== '.csv') {
      throw new Error;
    }
  } catch (err) {
    console.error('Operation failed')
    return
  }

  const readable = fs.createReadStream(resolvedInput, { encoding: 'utf-8' })
  const writable = fs.createWriteStream(resolvedOutput)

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
