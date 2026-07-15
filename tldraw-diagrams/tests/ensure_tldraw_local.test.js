const test = require('node:test')
const assert = require('node:assert/strict')

const {
  candidateAppPaths,
  parseArgs: parseEnsureArgs,
  resolveInstalledAppPath,
} = require('../scripts/ensure_tldraw_local.js')

const {
  buildEnsureArgs,
  buildSnapshotArgs,
  parseArgs: parseRunArgs,
} = require('../scripts/run_tldraw_diagrams.js')

test('ensure parser accepts launch flags', () => {
  const args = parseEnsureArgs(['--port', '9000', '--open-app', '--wait-ms', '4000'])
  assert.equal(args.port, 9000)
  assert.equal(args.openApp, true)
  assert.equal(args.waitMs, 4000)
})

test('candidate app paths include system and user Applications', () => {
  const paths = candidateAppPaths('/Users/example')
  assert.ok(paths.includes('/Applications/tldraw.app'))
  assert.ok(paths.includes('/Users/example/Applications/tldraw.app'))
})

test('resolveInstalledAppPath returns null when explicit path is missing', () => {
  assert.equal(resolveInstalledAppPath('/definitely/not/here.app', '/Users/example'), null)
})

test('runner parser accepts end-to-end flags', () => {
  const args = parseRunArgs(['--input', 'shaping.md', '--input-format', 'text', '--layout', 'breadboard', '--open-app', '--snapshot-out', '/tmp/out.json'])
  assert.equal(args.input, 'shaping.md')
  assert.equal(args.inputFormat, 'text')
  assert.equal(args.layout, 'breadboard')
  assert.equal(args.openApp, true)
  assert.equal(args.snapshotOut, '/tmp/out.json')
})

test('runner builds snapshot args for apply flow', () => {
  const built = buildSnapshotArgs({
    input: 'shaping.md',
    inputFormat: 'text',
    port: 7236,
    docId: null,
    layout: 'spread',
    actionsOut: '/tmp/actions.json',
    snapshotOut: '/tmp/snapshot.json',
    pullSnapshot: false,
  })

  assert.deepEqual(built, [
    '--port', '7236',
    '--input', 'shaping.md',
    '--input-format', 'text',
    '--layout', 'spread',
    '--apply',
    '--actions-out', '/tmp/actions.json',
    '--snapshot-out', '/tmp/snapshot.json',
  ])
})

test('runner builds snapshot args for pull mode', () => {
  const built = buildSnapshotArgs({
    input: null,
    port: 7236,
    docId: 'doc-123',
    snapshotOut: '/tmp/snapshot.json',
    pullSnapshot: true,
  })

  assert.deepEqual(built, [
    '--port', '7236',
    '--doc-id', 'doc-123',
    '--pull-snapshot',
    '--snapshot-out', '/tmp/snapshot.json',
  ])
})

test('runner builds ensure args for local bootstrap', () => {
  const built = buildEnsureArgs({
    port: 8123,
    openApp: true,
    waitMs: 9000,
    appPath: '/Applications/tldraw.app',
  })

  assert.equal(built.port, 8123)
  assert.equal(built.openApp, true)
  assert.equal(built.waitMs, 9000)
  assert.equal(built.appPath, '/Applications/tldraw.app')
})
