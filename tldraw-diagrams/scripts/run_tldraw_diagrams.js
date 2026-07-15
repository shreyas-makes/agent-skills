#!/usr/bin/env node
const path = require('path')
const { spawnSync } = require('child_process')
const { parseArgs: parseEnsureArgs, ensureLocalTldraw } = require('./ensure_tldraw_local.js')

function parseArgs(argv) {
  const out = {
    input: null,
    inputFormat: 'auto',
    port: 7236,
    docId: null,
    openApp: false,
    waitMs: 15000,
    appPath: null,
    layout: 'spread',
    actionsOut: '/tmp/tldraw_actions.json',
    snapshotOut: '/tmp/tldraw_snapshot.json',
    pullSnapshot: false,
  }

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === '--input') out.input = argv[++i]
    else if (a === '--input-format') out.inputFormat = argv[++i]
    else if (a === '--port') out.port = Number(argv[++i])
    else if (a === '--doc-id') out.docId = argv[++i]
    else if (a === '--open-app') out.openApp = true
    else if (a === '--wait-ms') out.waitMs = Number(argv[++i])
    else if (a === '--app-path') out.appPath = argv[++i]
    else if (a === '--layout') out.layout = argv[++i]
    else if (a === '--actions-out') out.actionsOut = argv[++i]
    else if (a === '--snapshot-out') out.snapshotOut = argv[++i]
    else if (a === '--pull-snapshot') out.pullSnapshot = true
    else if (a === '--help') out.help = true
  }

  return out
}

function buildSnapshotArgs(args) {
  const out = ['--port', String(args.port)]
  if (args.docId) out.push('--doc-id', args.docId)

  if (args.pullSnapshot) {
    out.push('--pull-snapshot', '--snapshot-out', args.snapshotOut)
    return out
  }

  if (!args.input) {
    throw new Error('Missing required --input when not using --pull-snapshot')
  }

  out.push(
    '--input', args.input,
    '--input-format', args.inputFormat,
    '--layout', args.layout,
    '--apply',
    '--actions-out', args.actionsOut,
    '--snapshot-out', args.snapshotOut
  )
  return out
}

function buildEnsureArgs(args) {
  return parseEnsureArgs([
    '--port', String(args.port),
    ...(args.openApp ? ['--open-app'] : []),
    '--wait-ms', String(args.waitMs),
    ...(args.appPath ? ['--app-path', args.appPath] : []),
  ])
}

async function main() {
  const args = parseArgs(process.argv.slice(2))

  if (args.help) {
    console.log([
      'Usage:',
      '  --input <file>',
      '  --input-format <auto|mermaid|text> (default auto)',
      '  --open-app',
      '  --wait-ms <milliseconds> (default 15000)',
      '  --layout <spread|mermaid-like|breadboard|custom:/abs/path.json>',
      '  --actions-out <json-file>',
      '  --snapshot-out <json-file>',
      '  --pull-snapshot',
    ].join('\n'))
    return
  }

  const ensureResult = await ensureLocalTldraw(buildEnsureArgs(args))
  if (!ensureResult.ok) {
    throw new Error('tldraw API is ready, but there are no open docs. Open or create a canvas window and rerun.')
  }

  const scriptPath = path.join(__dirname, 'tldraw_diagrams.js')
  const child = spawnSync(process.execPath, [scriptPath, ...buildSnapshotArgs(args)], {
    encoding: 'utf8',
    stdio: 'inherit',
  })

  if (child.status !== 0) {
    process.exit(child.status ?? 1)
  }
}

if (require.main === module) {
  main().catch((error) => {
    console.error(error.message)
    process.exit(1)
  })
}

module.exports = {
  buildEnsureArgs,
  buildSnapshotArgs,
  parseArgs,
}
