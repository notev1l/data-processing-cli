import fs, { write } from 'fs'
import fsPrmises from 'fs/promises'
import crypto from 'crypto'
import { pipeline } from 'stream/promises'
import { Transform } from 'stream'

export async function hashCompare(STATE, args) {
    try {
        await fsPrmises.access(args.input)
        await fsPrmises.access(args.hash)
        args.algorithm = args.algorithm ? args.algorithm : 'sha256';
        if (!['sha256', 'md5', 'sha512'].find(e => args.algorithm === e)) {
            throw new Error;
        }
    } catch (err) {
        console.error('Operation failed');
        return
    }

    let chunks = [];
    const format = new Transform({
        transform(chunk, encoding, callback) {
            chunks.push(`${args.algorithm}: ${chunk.toString()}`);
            callback()
        }
    })

    const readFile = fs.createReadStream(args.input);
    const hash = crypto.createHash(args.algorithm);
    hash.setEncoding('hex');
    await pipeline(readFile, hash, format)

    const readHash = fs.createReadStream(args.hash);

    readHash.on('data', (data) => {
        console.log(data.toString() === chunks.join() ? 'OK' : 'MISMATCH');
    })    
}