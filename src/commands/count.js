import fs from 'fs'
import { Transform, Writable } from 'stream'
import { pipeline } from 'stream/promises'
import fsPromises from 'fs/promises'

export async function count(STATE, args) {

  try {
    if (args.input === undefined) throw new Error;
    await fsPromises.access(args.input);
  } catch (err) {
    console.error('Operation failed');
    return;
  }

  const readable = fs.createReadStream(args.input, { encoding: 'utf-8' })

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
      this.characters += chunk.toString().replace(/\r/g, '').length;
      this.lines += chunk.toString().replace(/\r/g, '').split('\n').length;
      this.words += chunk.toString().replace(/\r/g, '').split(' ').length;
      callback();
    },
    flush(callback) {
      this.push(`Lines: ${this.lines.toString()}\nWords: ${this.words.toString()}\nCharacters: ${this.characters.toString()}`);
      callback()
    }
  }) 

  await pipeline(readable, getCount, writable)
}
