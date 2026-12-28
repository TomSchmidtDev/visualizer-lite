// packages/api/src/services/machineHttp.ts
import http from 'node:http'
import https from 'node:https'

export interface MachineResponse {
  ok: boolean
  status: number
  json(): Promise<unknown>
  text(): Promise<string>
}

const MAX_REDIRECTS = 5

/**
 * GET a URL on the espresso machine's tablet.
 *
 * Deliberately not `fetch`: depending on the Node version (e.g. 22), fetch adds a
 * `Sec-Fetch-Mode` header that callers cannot remove. Decaid treats any request carrying a
 * `Sec-Fetch-*` header as coming from a browser and answers 403 when it can't
 * tie it to one of its own pages. node:http sends no such headers.
 */
export async function machineGet(url: string, opts: { signal: AbortSignal }): Promise<MachineResponse> {
  let target = new URL(url)
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const { status, location, body } = await requestOnce(target, opts.signal)
    if (status >= 300 && status < 400 && location) {
      target = new URL(location, target)
      continue
    }
    return {
      ok: status >= 200 && status < 300,
      status,
      json: async () => JSON.parse(body),
      text: async () => body,
    }
  }
  throw new Error(`Too many redirects for ${url}`)
}

function requestOnce(
  url: URL,
  signal: AbortSignal,
): Promise<{ status: number; location?: string; body: string }> {
  return new Promise((resolve, reject) => {
    // Surface the abort reason (e.g. TimeoutError) instead of a generic AbortError
    const fail = (err: Error) => reject(signal.aborted ? signal.reason : err)
    const client = url.protocol === 'https:' ? https : http
    // agent: false — one connection per request, so a keep-alive socket the
    // tablet has already closed can't fail a later request with ECONNRESET
    const req = client.get(url, { signal, agent: false, headers: { Accept: '*/*' } }, res => {
      const chunks: Buffer[] = []
      res.on('data', (chunk: Buffer) => chunks.push(chunk))
      res.on('error', fail)
      res.on('end', () => resolve({
        status: res.statusCode ?? 0,
        location: res.headers.location,
        body: Buffer.concat(chunks).toString('utf8'),
      }))
    })
    req.on('error', fail)
  })
}
