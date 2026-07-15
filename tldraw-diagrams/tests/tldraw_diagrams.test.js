const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const os = require('os')
const path = require('path')

const {
  extractFirstMermaid,
  parseMermaidFlowchart,
  inferInputFormat,
  classifyTextDiagram,
  buildSemanticSpecFromText,
  buildSemanticSpec,
  buildSpreadLayout,
  buildLayout,
  buildActionsPayloadFromSpec,
  parseArgs,
  parseLayoutSpec,
  loadCustomLayoutFile,
  mergePositions,
} = require('../scripts/tldraw_diagrams.js')

test('extracts first mermaid block', () => {
  const input = 'x\n```mermaid\nflowchart TB\nA["A"] --> B["B"]\n```\ny'
  const m = extractFirstMermaid(input)
  assert.match(m, /flowchart TB/)
})

test('parses nodes and edges including dashed', () => {
  const mermaid = [
    'flowchart TB',
    'A["alpha"]',
    'B["beta"]',
    'C["gamma"]',
    'A --> B',
    'B -.-> C',
  ].join('\n')

  const parsed = parseMermaidFlowchart(mermaid)
  assert.equal(Object.keys(parsed.nodes).length, 3)
  assert.equal(parsed.edges.length, 2)
  assert.equal(parsed.edges[1].dashed, true)
})

test('builds deterministic spread layout for known ids', () => {
  const ids = ['U1', 'U2', 'N1', 'N2', 'S1', 'N12', 'U10']
  const pos = buildSpreadLayout(ids)
  assert.ok(pos.U1)
  assert.ok(pos.N12)
  assert.ok(pos.S1)
  assert.ok(pos.U10)
  assert.ok(pos.U1[0] < pos.N1[0])
})

test('actions payload includes clear, boxes, and arrows', () => {
  const spec = {
    type: 'flowchart',
    nodes: [
      { id: 'U1', label: 'foo' },
      { id: 'N1', label: 'bar' },
    ],
    edges: [{ from: 'U1', to: 'N1' }],
  }

  const payload = buildActionsPayloadFromSpec(spec, 'spread')
  const actions = payload.actions
  assert.equal(actions[0]._type, 'clear')
  assert.ok(actions.some((a) => a._type === 'create' && a.shape.shapeId === 'U1'))
  assert.ok(actions.some((a) => a._type === 'create' && a.shape.shapeId === 'edge_1'))
})

test('buildLayout supports mermaid-like and breadboard', () => {
  const ids = ['U1', 'N1', 'S1', 'N12', 'U10']
  const mermaidLike = buildLayout('mermaid-like', ids)
  const breadboard = buildLayout('breadboard', ids)

  assert.ok(mermaidLike.U1)
  assert.ok(breadboard.U1)
  assert.notDeepEqual(mermaidLike.U1, breadboard.U1)
})

test('parseArgs accepts layout and input-format options', () => {
  const args = parseArgs(['--input', 'shaping.md', '--input-format', 'text', '--layout', 'breadboard', '--apply'])
  assert.equal(args.input, 'shaping.md')
  assert.equal(args.inputFormat, 'text')
  assert.equal(args.layout, 'breadboard')
  assert.equal(args.apply, true)
})

test('inferInputFormat detects mermaid and text', () => {
  assert.equal(inferInputFormat('```mermaid\nflowchart TD\nA-->B\n```', 'auto'), 'mermaid')
  assert.equal(inferInputFormat('title: Checkout\nUser submits order', 'auto'), 'text')
})

test('classifyTextDiagram defaults sequence when arrow lines are labeled', () => {
  const type = classifyTextDiagram([
    'Client --> API: POST /login',
    'API --> DB: SELECT user',
  ])
  assert.equal(type, 'sequence')
})

test('buildSemanticSpecFromText supports text flowchart and sequence', () => {
  const flowchart = buildSemanticSpecFromText('title: Deploy\nBuild\nShip\nVerify')
  assert.equal(flowchart.type, 'flowchart')
  assert.equal(flowchart.nodes.length, 3)

  const sequence = buildSemanticSpecFromText([
    'title: Login',
    'Client --> API: POST /login',
    'API --> DB: SELECT user',
  ].join('\n'))
  assert.equal(sequence.type, 'sequence')
  assert.equal(sequence.actors.length, 3)
  assert.equal(sequence.messages.length, 2)
})

test('buildSemanticSpec auto-detects Mermaid and text sources', () => {
  const mermaid = buildSemanticSpec('```mermaid\nflowchart TD\nA[One]\nB[Two]\nA --> B\n```', 'auto')
  assert.equal(mermaid.type, 'flowchart')

  const text = buildSemanticSpec('title: Flow\nStart\nRun\nDone', 'auto')
  assert.equal(text.type, 'flowchart')
})

test('parseLayoutSpec parses custom layout syntax', () => {
  const spec = parseLayoutSpec('custom:/tmp/layout.json')
  assert.equal(spec.type, 'custom')
  assert.equal(spec.file, '/tmp/layout.json')
})

test('loadCustomLayoutFile loads positions map', () => {
  const tmp = path.join(os.tmpdir(), 'layout-test.json')
  fs.writeFileSync(tmp, JSON.stringify({ U1: [10, 20], N1: [30, 40] }))
  const loaded = loadCustomLayoutFile(tmp)
  assert.deepEqual(loaded.U1, [10, 20])
  assert.deepEqual(loaded.N1, [30, 40])
})

test('mergePositions keeps base and overrides provided ids only', () => {
  const base = { U1: [1, 2], N1: [3, 4], S1: [5, 6] }
  const override = { N1: [30, 40] }
  const merged = mergePositions(base, override)
  assert.deepEqual(merged.U1, [1, 2])
  assert.deepEqual(merged.N1, [30, 40])
  assert.deepEqual(merged.S1, [5, 6])
})
