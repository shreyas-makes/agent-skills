#!/usr/bin/env node
const fs = require('fs')
const os = require('os')
const path = require('path')
const http = require('http')
const { spawnSync } = require('child_process')

function parseArgs(argv) {
  const out = {
    port: 7236,
    openApp: false,
    waitMs: 15000,
    appPath: null,
  }

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === '--port') out.port = Number(argv[++i])
    else if (a === '--open-app') out.openApp = true
    else if (a === '--wait-ms') out.waitMs = Number(argv[++i])
    else if (a === '--app-path') out.appPath = argv[++i]
    else if (a === '--help') out.help = true
  }

  return out
}

function candidateAppPaths(homeDir = os.homedir()) {
  return [
    '/Applications/tldraw.app',
    '/Applications/Tldraw.app',
    '/Applications/TLDraw.app',
    path.join(homeDir, 'Applications', 'tldraw.app'),
    path.join(homeDir, 'Applications', 'Tldraw.app'),
    path.join(homeDir, 'Applications', 'TLDraw.app'),
  ]
}

function resolveInstalledAppPath(explicitPath, homeDir = os.homedir()) {
  if (explicitPath) return fs.existsSync(explicitPath) ? explicitPath : null
  return candidateAppPaths(homeDir).find((p) => fs.existsSync(p)) ?? null
}

function httpJson({ method = 'GET', port, pathname, timeoutMs = 1500 }) {
  return new Promise((resolve, reject) => {
    const req = http.request({
      host: '127.0.0.1',
      port,
      path: pathname,
      method,
      timeout: timeoutMs,
    }, (res) => {
      let data = ''
      res.setEncoding('utf8')
      res.on('data', (chunk) => { data += chunk })
      res.on('end', () => {
        if (res.statusCode < 200 || res.statusCode >= 300) {
          reject(new Error(`HTTP ${res.statusCode} for ${pathname}`))
          return
        }
        try {
          resolve(JSON.parse(data))
        } catch (error) {
          reject(new Error(`Invalid JSON from ${pathname}: ${error.message}`))
        }
      })
    })

    req.on('error', reject)
    req.on('timeout', () => req.destroy(new Error(`Timed out calling ${pathname}`)))
    req.end()
  })
}

async function isApiReady(port) {
  try {
    await httpJson({ port, pathname: '/api/doc' })
    return true
  } catch {
    return false
  }
}

async function listDocs(port) {
  const result = await httpJson({ port, pathname: '/api/doc' })
  return Array.isArray(result.docs) ? result.docs : []
}

function openTldrawApp({ appPath }) {
  const result = spawnSync('open', [appPath], { encoding: 'utf8' })
  if (result.status !== 0) {
    const details = (result.stderr || result.stdout || 'open failed').trim()
    throw new Error(`Unable to open tldraw app: ${details}`)
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function waitForApi(port, waitMs) {
  const deadline = Date.now() + waitMs
  while (Date.now() < deadline) {
    if (await isApiReady(port)) return true
    await sleep(500)
  }
  return false
}

async function ensureLocalTldraw(args) {
  const platform = process.platform
  const installedAppPath = resolveInstalledAppPath(args.appPath)

  if (await isApiReady(args.port)) {
    const docs = await listDocs(args.port)
    return {
      ok: docs.length > 0,
      apiReady: true,
      appLaunched: false,
      port: args.port,
      installedAppPath,
      docCount: docs.length,
      docIds: docs.map((doc) => doc.id),
      reason: docs.length > 0 ? null : 'api-ready-no-docs',
    }
  }

  if (!args.openApp) {
    throw new Error(`tldraw API is not reachable on port ${args.port}. Rerun with --open-app or start the app manually.`)
  }

  if (platform !== 'darwin') {
    throw new Error(`Auto-launch is only implemented for macOS. Current platform: ${platform}.`)
  }

  if (!installedAppPath) {
    throw new Error('tldraw desktop app was not found on this Mac. Install the macOS tldraw desktop app, then rerun.')
  }

  openTldrawApp({ appPath: installedAppPath })

  const ready = await waitForApi(args.port, args.waitMs)
  if (!ready) {
    throw new Error(`tldraw app opened but API did not become ready on port ${args.port} within ${args.waitMs}ms.`)
  }

  const docs = await listDocs(args.port)
  return {
    ok: docs.length > 0,
    apiReady: true,
    appLaunched: true,
    port: args.port,
    installedAppPath,
    docCount: docs.length,
    docIds: docs.map((doc) => doc.id),
    reason: docs.length > 0 ? null : 'api-ready-no-docs',
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2))

  if (args.help) {
    console.log([
      'Usage:',
      '  --port <port> (default 7236)',
      '  --open-app',
      '  --wait-ms <milliseconds> (default 15000)',
      '  --app-path </Applications/tldraw.app>',
    ].join('\n'))
    return
  }

  const result = await ensureLocalTldraw(args)
  if (!result.ok) {
    throw new Error('tldraw API is ready, but there are no open docs. Open or create a canvas window and rerun.')
  }
  console.log(JSON.stringify(result, null, 2))
}

if (require.main === module) {
  main().catch((error) => {
    console.error(error.message)
    process.exit(1)
  })
}

module.exports = {
  candidateAppPaths,
  ensureLocalTldraw,
  isApiReady,
  listDocs,
  parseArgs,
  resolveInstalledAppPath,
  waitForApi,
}
