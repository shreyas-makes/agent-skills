#!/usr/bin/env node
const fs = require('fs')
const path = require('path')
const { execSync } = require('child_process')

function slug(text) {
  return String(text || 'item')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'item'
}

function extractFirstMermaid(markdown) {
  const m = markdown.match(/```mermaid\n([\s\S]*?)\n```/)
  if (!m) throw new Error('No mermaid block found')
  return m[1]
}

function parseMermaidFlowchart(mermaid) {
  const lines = mermaid.split('\n').map((s) => s.trim()).filter(Boolean)
  const nodes = {}
  const edges = []

  for (const line of lines) {
    let mm
    if ((mm = line.match(/^([A-Za-z0-9_]+)\["([^"]+)"\]$/))) {
      const id = mm[1]
      const label = mm[2].replace(new RegExp(`^${id}:\\s*`), '')
      nodes[id] = { id, label }
      continue
    }

    if ((mm = line.match(/^([A-Za-z0-9_]+)\s+(-\.->|-->)\s+([A-Za-z0-9_]+)$/))) {
      edges.push({ from: mm[1], to: mm[3], dashed: mm[2] === '-.->' })
    }
  }

  return { nodes, edges }
}

function inferInputFormat(raw, requestedFormat = 'auto') {
  if (requestedFormat && requestedFormat !== 'auto') return requestedFormat
  if (/```mermaid/.test(raw) || /^\s*flowchart\b/m.test(raw)) return 'mermaid'
  return 'text'
}

function parseFrontmatterLines(raw) {
  const metadata = {}
  const bodyLines = []

  for (const line of raw.split('\n')) {
    const match = line.match(/^\s*(type|title|subtitle)\s*:\s*(.+)\s*$/i)
    if (match) {
      metadata[match[1].toLowerCase()] = match[2].trim()
      continue
    }
    if (line.trim()) bodyLines.push(line.trim())
  }

  return { metadata, bodyLines }
}

function classifyTextDiagram(bodyLines, explicitType) {
  if (explicitType) return explicitType
  const arrowLines = bodyLines.filter((line) => /->/.test(line))
  if (arrowLines.length >= 2) {
    const sequenceLike = arrowLines.every((line) => /:\s*.+$/.test(line))
    return sequenceLike ? 'sequence' : 'flowchart'
  }
  return 'flowchart'
}

function parseArrowLine(line) {
  const match = line.match(/^(.+?)\s*(-\.->|-->)\s*(.+?)(?::\s*(.+))?$/)
  if (!match) return null
  return {
    from: match[1].trim(),
    style: match[2] === '-.->' ? 'dashed' : 'solid',
    to: match[3].trim(),
    label: match[4]?.trim() || '',
  }
}

function normalizeNodeId(label, taken) {
  const base = slug(label).replace(/-/g, '_') || 'node'
  let candidate = base
  let i = 2
  while (taken.has(candidate)) {
    candidate = `${base}_${i++}`
  }
  taken.add(candidate)
  return candidate
}

function buildFlowchartSpecFromText(raw, explicitType) {
  const { metadata, bodyLines } = parseFrontmatterLines(raw)
  const nodes = []
  const edges = []
  const taken = new Set()
  const idByLabel = new Map()

  function ensureNode(label) {
    const cleaned = label.replace(/^[*-]\s*/, '')
    if (!idByLabel.has(cleaned)) {
      const id = normalizeNodeId(cleaned, taken)
      idByLabel.set(cleaned, id)
      nodes.push({ id, label: cleaned })
    }
    return idByLabel.get(cleaned)
  }

  const arrowLines = bodyLines.map(parseArrowLine).filter(Boolean)
  if (arrowLines.length > 0) {
    for (const line of arrowLines) {
      const from = ensureNode(line.from)
      const to = ensureNode(line.to)
      edges.push({ from, to, label: line.label || undefined, style: line.style })
    }
  } else {
    let previousId = null
    for (const line of bodyLines) {
      const id = ensureNode(line)
      if (previousId) edges.push({ from: previousId, to: id, style: 'solid' })
      previousId = id
    }
  }

  return {
    type: explicitType === 'architecture' ? 'architecture' : 'flowchart',
    title: metadata.title || 'tldraw Diagram',
    subtitle: metadata.subtitle || null,
    nodes,
    edges,
    groups: [],
  }
}

function buildSequenceSpecFromText(raw) {
  const { metadata, bodyLines } = parseFrontmatterLines(raw)
  const actors = []
  const messages = []
  const actorIds = new Map()
  const taken = new Set()

  function ensureActor(label) {
    if (!actorIds.has(label)) {
      const id = normalizeNodeId(label, taken)
      actorIds.set(label, id)
      actors.push({ id, label })
    }
    return actorIds.get(label)
  }

  for (const line of bodyLines) {
    const arrow = parseArrowLine(line)
    if (!arrow) continue
    messages.push({
      from: ensureActor(arrow.from),
      to: ensureActor(arrow.to),
      label: arrow.label || `${arrow.from} to ${arrow.to}`,
      style: arrow.style,
    })
  }

  return {
    type: 'sequence',
    title: metadata.title || 'Sequence Diagram',
    subtitle: metadata.subtitle || null,
    actors,
    messages,
  }
}

function buildSemanticSpecFromText(raw) {
  const { metadata, bodyLines } = parseFrontmatterLines(raw)
  const type = classifyTextDiagram(bodyLines, metadata.type)
  if (type === 'sequence') return buildSequenceSpecFromText(raw)
  return buildFlowchartSpecFromText(raw, type)
}

function buildSemanticSpecFromMermaid(raw) {
  const mermaid = /```mermaid/.test(raw) ? extractFirstMermaid(raw) : raw
  const { nodes, edges } = parseMermaidFlowchart(mermaid)
  return {
    type: 'flowchart',
    title: 'Mermaid Diagram',
    subtitle: null,
    nodes: Object.values(nodes),
    edges: edges.map((edge) => ({
      from: edge.from,
      to: edge.to,
      style: edge.dashed ? 'dashed' : 'solid',
    })),
    groups: [],
  }
}

function buildSemanticSpec(raw, inputFormat = 'auto') {
  const resolvedFormat = inferInputFormat(raw, inputFormat)
  return resolvedFormat === 'mermaid'
    ? buildSemanticSpecFromMermaid(raw)
    : buildSemanticSpecFromText(raw)
}

function buildSpreadLayout(nodeIds) {
  const positions = {}
  const laneX = {
    U: 120,
    N: 600,
    S: 1120,
    B: 1750,
    A: 300,
  }

  const yById = {
    U1: 120, U2: 230, U3: 340, U4: 450, U5: 780, U6: 900, U7: 1010, U8: 1120, U9: 1230, U10: 300,
    N1: 120, N2: 230, N3: 340, N4: 450, N5: 560, N6: 670, N7: 780, N8: 900, N9: 1010, N10: 1120, N11: 1230,
    N12: 560, N13: 670, N14: 780, N15: 1340, N16: 420, N17: 900, N18: 1010,
    S1: 560, S2: 780, S3: 1120, S4: 1010, S5: 1120, S6: 1230, S7: 1340,
  }

  for (const id of nodeIds) {
    let x
    if (id === 'U10' || id === 'N16') x = laneX.A
    else if (['N12', 'N13', 'N14', 'N17', 'N18', 'S5', 'S6', 'S7'].includes(id)) x = laneX.B
    else if (id.startsWith('S')) x = laneX.S
    else if (id.startsWith('N')) x = laneX.N
    else x = laneX.U

    const y = yById[id] ?? 150 + Object.keys(positions).length * 70
    positions[id] = [x, y]
  }

  return positions
}

function buildMermaidLikeLayout(nodeIds) {
  const predefined = {
    U10: [30, 300], N16: [30, 460],
    N14: [360, 220], N17: [300, 640], N12: [620, 640], N13: [300, 860], N18: [620, 860], S6: [860, 860], S5: [300, 1060], S7: [620, 1060],
    U9: [1180, 90], U4: [1520, 90], U3: [1860, 90], U2: [2200, 90], U1: [2540, 90],
    N15: [1180, 260], N4: [1520, 260], N3: [1860, 260], N2: [2200, 260], N1: [2540, 260],
    N5: [1800, 450], S1: [1380, 620], N11: [1800, 620], N6: [2120, 620], N7: [1800, 790], N8: [1800, 960],
    U5: [1380, 960], U6: [1640, 960], U8: [2060, 960], U7: [2400, 960], S2: [2740, 960],
    N9: [1560, 1160], N10: [1980, 1260], S4: [1680, 1380], S3: [2720, 1380],
  }
  const positions = {}
  let fallbackY = 200
  for (const id of nodeIds) {
    if (predefined[id]) positions[id] = predefined[id]
    else {
      positions[id] = [3000, fallbackY]
      fallbackY += 90
    }
  }
  return positions
}

function buildBreadboardLayout(nodeIds) {
  const positions = {}
  const laneX = {
    U: 120,
    N: 560,
    S: 980,
    A: 1360,
    B: 1760,
  }
  const yById = {
    U1: 160, U2: 260, U3: 360, U4: 460, U5: 700, U6: 860, U7: 960, U8: 1060, U9: 1160, U10: 1160,
    N1: 160, N2: 260, N3: 360, N4: 460, N5: 560, N6: 660, N7: 760, N8: 860, N9: 960, N10: 1060, N11: 1160, N15: 1260, N16: 1260,
    S1: 560, S2: 760, S3: 860, S4: 960,
    N12: 560, N13: 660, N14: 760, N17: 1160, N18: 1260,
    S5: 1360, S6: 1460, S7: 1560,
  }
  for (const id of nodeIds) {
    let x
    if (id === 'U10' || id === 'N16') x = laneX.A
    else if (['N12', 'N13', 'N14', 'N17', 'N18', 'S5', 'S6', 'S7'].includes(id)) x = laneX.B
    else if (id.startsWith('S')) x = laneX.S
    else if (id.startsWith('N')) x = laneX.N
    else x = laneX.U
    positions[id] = [x, yById[id] ?? 170 + Object.keys(positions).length * 70]
  }
  return positions
}

function buildLayout(layout, nodeIds) {
  if (layout === 'custom') return {}
  if (layout === 'mermaid-like') return buildMermaidLikeLayout(nodeIds)
  if (layout === 'breadboard') return buildBreadboardLayout(nodeIds)
  return buildSpreadLayout(nodeIds)
}

function parseLayoutSpec(layoutArg) {
  if (!layoutArg) return { type: 'spread' }
  if (layoutArg.startsWith('custom:')) {
    return { type: 'custom', file: layoutArg.slice('custom:'.length) }
  }
  return { type: layoutArg }
}

function loadCustomLayoutFile(filePath) {
  const raw = fs.readFileSync(path.resolve(filePath), 'utf8')
  const parsed = JSON.parse(raw)
  const map = parsed.positions && typeof parsed.positions === 'object' ? parsed.positions : parsed
  const out = {}
  for (const [id, coords] of Object.entries(map)) {
    if (!Array.isArray(coords) || coords.length < 2) continue
    const x = Number(coords[0])
    const y = Number(coords[1])
    if (Number.isFinite(x) && Number.isFinite(y)) out[id] = [x, y]
  }
  return out
}

function mergePositions(basePositions, overridePositions) {
  return { ...basePositions, ...overridePositions }
}

function buildActionsPayload({ nodes, edges, positions }) {
  const actions = [{ _type: 'clear' }]

  function style(id) {
    if (id.startsWith('U')) return { color: 'blue', fill: 'none' }
    if (id.startsWith('S')) return { color: 'green', fill: 'none' }
    return { color: 'black', fill: 'none' }
  }

  const nodeIds = Object.keys(nodes).filter((id) => positions[id])
  for (const id of nodeIds) {
    const st = style(id)
    const [x, y] = positions[id]
    actions.push({
      _type: 'create',
      shape: {
        _type: 'rectangle',
        shapeId: id,
        x,
        y,
        w: 260,
        h: 74,
        color: st.color,
        fill: st.fill,
        text: nodes[id].label,
      },
    })
  }

  let i = 1
  const edgeIds = []
  for (const edge of edges) {
    if (!nodes[edge.from] || !nodes[edge.to]) continue
    const edgeId = `edge_${i++}`
    edgeIds.push(edgeId)
    actions.push({
      _type: 'create',
      shape: {
        _type: 'arrow',
        shapeId: edgeId,
        fromId: edge.from,
        toId: edge.to,
        color: 'grey',
        kind: 'elbow',
        bend: 0,
      },
    })

    if (edge.label) {
      const [fromX, fromY] = positions[edge.from]
      const [toX, toY] = positions[edge.to]
      actions.push({
        _type: 'create',
        shape: {
          _type: 'text',
          shapeId: `${edgeId}_label`,
          x: Math.round((fromX + toX) / 2),
          y: Math.round((fromY + toY) / 2) - 20,
          text: edge.label,
          color: 'black',
        },
      })
    }
  }

  actions.push({ _type: 'sendToBack', shapeIds: edgeIds })
  actions.push({ _type: 'bringToFront', shapeIds: nodeIds })
  return { actions }
}

function buildSequenceActionsPayload(spec) {
  const actions = [{ _type: 'clear' }]
  const actorIds = spec.actors.map((actor) => actor.id)
  const actorX = new Map()

  spec.actors.forEach((actor, index) => {
    const x = 120 + index * 320
    actorX.set(actor.id, x)
    actions.push({
      _type: 'create',
      shape: {
        _type: 'rectangle',
        shapeId: actor.id,
        x,
        y: 80,
        w: 220,
        h: 64,
        color: 'blue',
        fill: 'none',
        text: actor.label,
      },
    })
  })

  spec.messages.forEach((message, index) => {
    const edgeId = `message_${index + 1}`
    actions.push({
      _type: 'create',
      shape: {
        _type: 'arrow',
        shapeId: edgeId,
        fromId: message.from,
        toId: message.to,
        color: 'grey',
        kind: 'straight',
        bend: 0,
      },
    })
    actions.push({
      _type: 'create',
      shape: {
        _type: 'text',
        shapeId: `${edgeId}_label`,
        x: Math.round((actorX.get(message.from) + actorX.get(message.to)) / 2),
        y: 220 + index * 120,
        text: message.label,
        color: 'black',
      },
    })
  })

  actions.push({ _type: 'sendToBack', shapeIds: actorIds })
  actions.push({ _type: 'bringToFront', shapeIds: actorIds })
  return { actions }
}

function buildActionsPayloadFromSpec(spec, layout) {
  if (spec.type === 'sequence') return buildSequenceActionsPayload(spec)

  const nodes = Object.fromEntries((spec.nodes || []).map((node) => [node.id, node]))
  const nodeIds = Object.keys(nodes)
  const layoutSpec = parseLayoutSpec(layout)
  const basePositions = buildSpreadLayout(nodeIds)
  const positions = layoutSpec.type === 'custom'
    ? mergePositions(basePositions, loadCustomLayoutFile(layoutSpec.file))
    : buildLayout(layoutSpec.type, nodeIds)
  return buildActionsPayload({ nodes, edges: spec.edges || [], positions })
}

function parseArgs(argv) {
  const out = {
    input: null,
    inputFormat: 'auto',
    port: 7236,
    docId: null,
    apply: false,
    actionsOut: '/tmp/tldraw_actions.json',
    snapshotOut: '/tmp/tldraw_snapshot.json',
    pullSnapshot: false,
    layout: 'spread',
  }

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === '--input') out.input = argv[++i]
    else if (a === '--input-format') out.inputFormat = argv[++i]
    else if (a === '--port') out.port = Number(argv[++i])
    else if (a === '--doc-id') out.docId = argv[++i]
    else if (a === '--apply') out.apply = true
    else if (a === '--actions-out') out.actionsOut = argv[++i]
    else if (a === '--snapshot-out') out.snapshotOut = argv[++i]
    else if (a === '--pull-snapshot') out.pullSnapshot = true
    else if (a === '--layout') out.layout = argv[++i]
    else if (a === '--help') out.help = true
  }

  return out
}

function curlJson(url) {
  const raw = execSync(`curl -sS ${url}`, { encoding: 'utf8' })
  return JSON.parse(raw)
}

function postJson(url, bodyPath) {
  const cmd = `curl -sS -X POST ${url} -H "Content-Type: application/json" --data-binary @${bodyPath}`
  return JSON.parse(execSync(cmd, { encoding: 'utf8' }))
}

function postExecCode(url, code) {
  const payload = JSON.stringify({ code })
  const escaped = payload.replace(/'/g, "'\\''")
  const cmd = `curl -sS -X POST ${url} -H "Content-Type: application/json" --data '${escaped}'`
  return JSON.parse(execSync(cmd, { encoding: 'utf8' }))
}

function getActiveDocId(port, explicitDocId) {
  if (explicitDocId) return explicitDocId
  const docs = curlJson(`http://127.0.0.1:${port}/api/doc`)
  if (!docs.docs || docs.docs.length === 0) {
    throw new Error('No open tldraw docs found. Open a canvas window in tldraw desktop or pass --doc-id.')
  }
  return docs.docs[0].id
}

function pullSnapshot({ port, docId, snapshotOut }) {
  const result = postExecCode(
    `http://127.0.0.1:${port}/api/doc/${docId}/exec`,
    'return editor.store.getStoreSnapshot()'
  )
  if (!result.success) {
    const reason = result.error || 'unknown error'
    throw new Error(`Snapshot pull failed for doc ${docId}: ${reason}`)
  }
  fs.writeFileSync(snapshotOut, JSON.stringify(result.result, null, 2))
  return snapshotOut
}

function main() {
  const args = parseArgs(process.argv.slice(2))

  if (args.help) {
    console.log([
      'Usage:',
      '  --input <file>',
      '  --input-format <auto|mermaid|text> (default auto)',
      '  --actions-out <json-file> (default /tmp/tldraw_actions.json)',
      '  --apply (apply actions to local tldraw via curl)',
      '  --port <port> (default 7236)',
      '  --doc-id <doc-id> (optional)',
      '  --snapshot-out <json-file> (default /tmp/tldraw_snapshot.json)',
      '  --pull-snapshot (fetch current canvas snapshot only)',
      '  --layout <spread|mermaid-like|breadboard|custom:/abs/path.json> (default spread)',
    ].join('\n'))
    return
  }

  if (args.pullSnapshot) {
    const docId = getActiveDocId(args.port, args.docId)
    const outPath = pullSnapshot({ port: args.port, docId, snapshotOut: args.snapshotOut })
    console.log(JSON.stringify({ mode: 'pull-snapshot', docId, snapshotOut: outPath }, null, 2))
    return
  }

  if (!args.input) {
    throw new Error('Missing required --input when not using --pull-snapshot')
  }

  const raw = fs.readFileSync(path.resolve(args.input), 'utf8')
  const inputFormat = inferInputFormat(raw, args.inputFormat)
  const spec = buildSemanticSpec(raw, inputFormat)
  const payload = buildActionsPayloadFromSpec(spec, args.layout)

  fs.writeFileSync(args.actionsOut, JSON.stringify(payload, null, 2))

  let applied = false
  let docId = null
  if (args.apply) {
    docId = getActiveDocId(args.port, args.docId)
    const res = postJson(`http://127.0.0.1:${args.port}/api/doc/${docId}/actions`, args.actionsOut)
    if (!res.results) throw new Error('Apply failed')
    applied = true
    pullSnapshot({ port: args.port, docId, snapshotOut: args.snapshotOut })
  }

  console.log(JSON.stringify({
    mode: 'diagram-to-actions',
    input: path.resolve(args.input),
    inputFormat,
    actionsOut: path.resolve(args.actionsOut),
    applied,
    docId,
    snapshotOut: applied ? path.resolve(args.snapshotOut) : null,
    layout: args.layout,
    diagramType: spec.type,
    nodeCount: spec.type === 'sequence' ? spec.actors.length : spec.nodes.length,
    edgeCount: spec.type === 'sequence' ? spec.messages.length : spec.edges.length,
  }, null, 2))
}

if (require.main === module) {
  main()
}

module.exports = {
  extractFirstMermaid,
  parseMermaidFlowchart,
  inferInputFormat,
  parseFrontmatterLines,
  classifyTextDiagram,
  buildFlowchartSpecFromText,
  buildSequenceSpecFromText,
  buildSemanticSpecFromText,
  buildSemanticSpecFromMermaid,
  buildSemanticSpec,
  buildSpreadLayout,
  buildMermaidLikeLayout,
  buildBreadboardLayout,
  buildLayout,
  parseLayoutSpec,
  loadCustomLayoutFile,
  mergePositions,
  buildActionsPayload,
  buildActionsPayloadFromSpec,
  parseArgs,
}
