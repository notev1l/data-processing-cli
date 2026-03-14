import { Transform } from 'stream'
import { pipeline } from 'stream/promises'
import fs from 'fs'
import fsPromises from 'fs/promises'
import path from 'path'
import { pathResolver } from '../utils/pathResolver.js'

export async function jsonToCsv(STATE, args) {

    let resolvedInput;
    let resolvedOutput;

    try {
        if (!args.output || !args.input) {
            throw new Error;
        }
        resolvedInput = pathResolver(STATE, args.input);
        resolvedOutput = pathResolver(STATE, args.output);
        await fsPromises.access(resolvedInput)
        if (path.extname(resolvedOutput) !== '.csv' || path.extname(resolvedInput) !== '.json') {
            throw new Error;
        }
    } catch (err) {
        console.error('Invalid input')
        return
    }

    const readable = fs.createReadStream(resolvedInput, {encoding: 'utf-8'})
    const writable = fs.createWriteStream(resolvedOutput)

    const convertFile = new Transform({
        transform(chunk, encoding, callback) {
            this.buffer = (this.buffer || '') + chunk.toString();
            callback()
        },
        flush(callback) {
            const data = JSON.parse(this.buffer);
            this.push(`${Object.keys(data[0]).join(',')}\n`);
            for (const obj of data) {
                this.push(`${Object.values(obj).join(',')}\n`);
            }
            callback();
        }
    })

    try {
        await pipeline(readable, convertFile, writable)
        console.log('JSON to CSV was converted successfully!');
    } catch (error) {
        console.error('Operation failed');
    }
}