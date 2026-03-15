import readline from 'readline'
import { Readable } from 'stream'
import { parentPort, workerData } from 'worker_threads'

async function logWorker() {
  const rl = readline.createInterface({
    input: Readable.from(workerData.chunk),
  })

  const res = {
    total: 0,
    levels: { INFO: 0, WARN: 0, ERROR: 0 },
    status: { '2xx': 0, '3xx': 0, '4xx': 0, '5xx': 0 },
    topPaths: [
      { path: '/api/users', count: 0 },
      { path: '/api/orders', count: 0 },
      { path: '/api/payments', count: 0 },
      { path: '/api/search', count: 0 },
      { path: '/api/login', count: 0 },
      { path: '/api/logout', count: 0 },
      { path: '/api/health', count: 0 },
    ],
    avgResponseTimeMs: 0,
  }

  let totalResponseTime = 0
  let numberOfLines = 0
  let lastline = ''
  let isFirstLine = true

  await new Promise((resolve, reject) => {
    rl.on('line', (line) => {
      if (isFirstLine) {
        isFirstLine = false
        line = workerData.buffer + line
      }
      lastline = line

      const isValid =
        /^2026-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z (INFO|WARN|ERROR) \w+-service \d+ \d+ (GET|POST|PUT|DELETE) \/api\/(users|orders|payments|search|login|logout|health)(\/:\w+)?$/.test(
          line,
        )
      if (!isValid) return

      numberOfLines++
      const data = line.split(' ')
      res.levels[data[1]] += 1
      res.status[`${data[3].slice(0, 1)}xx`] += 1
      const topPath = res.topPaths.find(
        (p) => p.path === data[6].replace('/:id', ''),
      )
      topPath.count += 1
      totalResponseTime += Number(data[4])
    })

    rl.on('close', () => {
      res.total = numberOfLines
      res.avgResponseTimeMs = parseInt(totalResponseTime / numberOfLines)
      resolve({ ...res, buffer: lastline })
    })

    rl.on('error', reject)
  })

  parentPort.postMessage({ ...res, buffer: lastline })
}
await logWorker()
