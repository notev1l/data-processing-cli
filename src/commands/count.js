import fs from 'fs'
import { Transform, Writable } from 'stream'
import { pipeline } from 'stream/promises'
import fsPromises from 'fs/promises'
import { pathResolver } from '../utils/pathResolver.js';

export async function count(STATE, args) {

  let resolvedInput;

  try {
    if (args.input === undefined) throw new Error;
    resolvedInput = pathResolver(STATE, args.input)
    await fsPromises.access(resolvedInput);
  } catch (err) {
    console.error('Operation failed');
    return;
  }

  const readable = fs.createReadStream(resolvedInput, { encoding: 'utf-8' })

  const writable = new Writable({
    write(chunk, encoding, callback) {
      console.log(chunk.toString());
      callback()
    }
  })

  const getCount = new Transform({    
    construct(callback) {
      this.lines = 0;
      this.words = 0;
      this.characters = 0;
      callback();
    },
    transform(chunk, encoding, callback) {
      const text = chunk.toString().replace(/\r/g, '');
      this.characters += text.length;
      this.lines += text.split('\n').length;
      this.words += text.split(' ').length;
      callback();
    },
    flush(callback) {
      this.push(`Lines: ${this.lines.toString()}\nWords: ${this.words.toString()}\nCharacters: ${this.characters.toString()}`);
      callback()
    }
  }) 

  await pipeline(readable, getCount, writable)
}
