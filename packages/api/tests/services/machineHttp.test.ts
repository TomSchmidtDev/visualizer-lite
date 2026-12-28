// packages/api/tests/services/machineHttp.test.ts
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import http from 'node:http'
import type { AddressInfo } from 'node:net'
import { countMachineShots, detectMachineType } from '../../src/services/de1Service.js'
import { machineGet } from '../../src/services/machineHttp.js'

// Real HTTP server (no fetch stub) mimicking Decaid's admission policy: any
// request carrying a Sec-Fetch-* header is treated as a cross-site browser
// request and refused.
let server: http.Server
let base: string

beforeAll(async () => {
  server = http.createServer((req, res) => {
    if (Object.keys(req.headers).some(h => h.startsWith('sec-fetch-') || h === 'origin' || h === 'referer')) {
      res.writeHead(403, { 'content-type': 'application/json' })
      res.end('{"error":"This API does not accept browser requests started by another site"}')
    } else if (req.url?.startsWith('/api/v1/shots')) {
      res.writeHead(200, { 'content-type': 'application/json' })
      res.end(JSON.stringify({ items: [], total: 42, limit: 1, offset: 0, note: 'Röstung' }))
    } else if (req.url === '/redirect') {
      res.writeHead(302, { location: '/api/v1/shots' }).end()
    } else if (req.url === '/loop') {
      res.writeHead(302, { location: '/loop' }).end()
    } else if (req.url === '/stall') {
      res.writeHead(200)
      res.write('partial') // never ends
    } else {
      res.writeHead(404).end('{"error":"Route not found"}')
    }
  })
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve))
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
})

afterAll(async () => {
  server.closeAllConnections()
  await new Promise(resolve => server.close(resolve))
})

const signal = () => AbortSignal.timeout(2000)

describe('machine requests against a Decaid-like admission policy', () => {
  it('detects Decaid and counts shots without being refused as a browser', async () => {
    expect(await detectMachineType(base)).toBe('decaid')
    expect(await countMachineShots(base, 'decaid')).toBe(42)
  })
})

describe('machineGet', () => {
  it('decodes the body as UTF-8', async () => {
    const res = await machineGet(`${base}/api/v1/shots`, { signal: signal() })
    expect(await res.json()).toMatchObject({ note: 'Röstung' })
  })

  it('resolves with ok=false on HTTP errors', async () => {
    const res = await machineGet(`${base}/missing`, { signal: signal() })
    expect(res).toMatchObject({ ok: false, status: 404 })
  })

  it('follows redirects but not endlessly', async () => {
    expect((await machineGet(`${base}/redirect`, { signal: signal() })).status).toBe(200)
    await expect(machineGet(`${base}/loop`, { signal: signal() })).rejects.toThrow(/redirect/i)
  })

  it('rejects with the timeout reason when the body stalls', async () => {
    await expect(machineGet(`${base}/stall`, { signal: AbortSignal.timeout(100) }))
      .rejects.toMatchObject({ name: 'TimeoutError' })
  })

  it('rejects on connection failure', async () => {
    await expect(machineGet('http://127.0.0.1:1/', { signal: signal() })).rejects.toThrow(/ECONNREFUSED/)
  })
})
