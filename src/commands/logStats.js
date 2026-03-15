import os from 'os'
import fs from 'fs'
import fsPromises from 'fs/promises'
import path from 'path'
import { pathResolver } from '../utils/pathResolver.js'
import { Worker } from 'worker_threads'

export async function logStats(STATE, args) {
  const input = pathResolver(STATE, args.input)
  const output = pathResolver(STATE, args.output)

  try {
    if (!input || !output || path.extname(output) !== '.json') throw new Error()
    await fsPromises.access(input)
  } catch (error) {
    console.error('Operation failed')
    return
  }

  const numberOfThreads = os.cpus().length
  const { size } = await fsPromises.stat(input)
  const chunkSize = Math.ceil(size / numberOfThreads)

  const readable = fs.createReadStream(input, { highWaterMark: chunkSize })
  const promises = []
  let buffer = ''

  for await (const chunk of readable) {
    const result = await createWorker({ chunk: chunk.toString(), buffer })
    buffer = result.buffer
    promises.push(result)
  }

  const results = await Promise.all(promises)

  const logs = {
    total: 0,
    levels: {},
    status: {},
    topPaths: [],
    avgResponseTimeMs: 0,
  }

  let totalResponseTime = 0

  for (const chunk of results) {
    logs.total += chunk.total
    
    for (const [key, value] of Object.entries(chunk.levels)) {
      logs.levels[key] = (logs.levels[key] || 0) + Number(value)
    }

    for (const [key, value] of Object.entries(chunk.status)) {
      logs.status[key] = (logs.status[key] || 0) + Number(value)
    }

    for (const obj of chunk.topPaths) {
      const existing = logs.topPaths.find((p) => p.path === obj.path)
      if (existing) {
        existing.count += obj.count
      } else {
        logs.topPaths.push({ ...obj })
      }
    }

    totalResponseTime += chunk.avgResponseTimeMs
  }

  logs.avgResponseTimeMs = totalResponseTime / results.length

  const writable = fs.createWriteStream(output);
  writable.write(JSON.stringify(logs, null, 2))

  function createWorker(workerData) {
    return new Promise((resolve, reject) => {
      const worker = new Worker('./src/workers/logWorker.js', { workerData })

      worker.on('message', resolve)
      worker.on('error', reject)
      worker.on('exit', (code) => {
        if (code !== 0) {
          reject(`Worker stopped with exit code: ${code}`)
        }
      })
    })
  }
}
