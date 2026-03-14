import fs from 'fs'
import fsPrmises from 'fs/promises'
import crypto from 'crypto'
import { pipeline } from 'stream/promises'
import { Transform } from 'stream'
import { pathResolver } from '../utils/pathResolver.js'

export async function hashCompare(STATE, args) {

    let resolvedInput;
    let resolvedHash;

    try {
        if (!args.input && !args.hash) {
            throw new Error;
        }
        resolvedInput = pathResolver(STATE, args.input);
        resolvedHash = pathResolver(STATE, args.hash);
        await fsPrmises.access(resolvedInput)
        await fsPrmises.access(resolvedHash)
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

    const readFile = fs.createReadStream(resolvedInput);
    const hash = crypto.createHash(args.algorithm);
    hash.setEncoding('hex');
    await pipeline(readFile, hash, format)

    const readHash = fs.createReadStream(resolvedHash);

    readHash.on('data', (data) => {
        console.log(data.toString() === chunks.join() ? 'OK' : 'MISMATCH');
    })    
}