import fs from 'fs'
import fsPrmises from 'fs/promises'
import crypto from 'crypto'
import { pipeline } from 'stream/promises'
import { PassThrough, Transform } from 'stream'

export async function hash(STATE, args) {
    try {
        await fsPrmises.access(args.input)
        args.algorithm = args.algorithm ? args.algorithm : 'sha256';
        if (!['sha256', 'md5', 'sha512'].find(e => args.algorithm === e)) {
            throw new Error;
        }
    } catch (err) {
        console.error('Operation failed');
        return
    }

    const outputPath = `${args.input}.${args.algorithm}`;
    const readable = fs.createReadStream(args.input)
    let writable = [];
    const hash = crypto.createHash(args.algorithm);
    hash.setEncoding('hex');

    const format = new Transform({
        transform(chunk, encoding, callback) {
            this.push(`${args.algorithm}: ${chunk.toString()}`);
            callback()
        }
    })

    const pass = new PassThrough()
    pass.on('data', (chunk) => console.log(chunk.toString()))
    writable.push(pass);

    if (Object.hasOwn(args, 'save')) {
        writable.push(fs.createWriteStream(outputPath));
    }
    
    try {
        await pipeline(readable, hash, format, ...writable);
    } catch (err) {
        console.error('Operation failed');
    }
}