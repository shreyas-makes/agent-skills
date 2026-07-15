#!/usr/bin/env node

import fs from "node:fs/promises";
import path from "node:path";

const COLORS = {
  ui: { fill: "#a5d8ff", stroke: "#4a9eed", zone: "#dbe4ff", text: "#2563eb" },
  logic: { fill: "#d0bfff", stroke: "#8b5cf6", zone: "#e5dbff", text: "#6d28d9" },
  data: { fill: "#c3fae8", stroke: "#22c55e", zone: "#d3f9d8", text: "#15803d" },
  success: { fill: "#b2f2bb", stroke: "#22c55e", zone: "#d3f9d8", text: "#15803d" },
  warning: { fill: "#ffd8a8", stroke: "#f59e0b", zone: "#fff3bf", text: "#9a6700" },
  error: { fill: "#ffc9c9", stroke: "#ef4444", zone: "#ffe3e3", text: "#c92a2a" },
  neutral: { fill: "#f1f3f5", stroke: "#495057", zone: "#f8f9fa", text: "#343a40" },
};

function usage() {
  console.error(
    "Usage: node excalidraw_cli.js --spec <spec.json> --output <diagram.excalidraw> [--pretty]",
  );
  process.exit(1);
}

function parseArgs(argv) {
  const args = { pretty: false };
  for (let i = 2; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === "--spec") args.spec = argv[++i];
    else if (token === "--output") args.output = argv[++i];
    else if (token === "--pretty") args.pretty = true;
    else if (token === "--print-example") args.printExample = argv[++i] || "flowchart";
    else usage();
  }
  return args;
}

function slug(text) {
  return String(text || "item")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "item";
}

function hashSeed(input) {
  let h = 2166136261;
  const text = String(input);
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h >>> 0) || 1;
}

function nonce(seed) {
  return (Math.imul(seed, 48271) % 2147483647) || 1;
}

function defaultsForKind(kind) {
  return COLORS[kind] || COLORS.neutral;
}

function shapeType(value) {
  return value === "diamond" ? "diamond" : "rectangle";
}

function textWidth(text, fontSize) {
  return Math.max(120, Math.ceil(String(text).length * fontSize * 0.56));
}

function wrapExcalidraw(elements) {
  return {
    type: "excalidraw",
    version: 2,
    source: "https://github.com/shreyas/excalidraw-diagrams-skill",
    elements,
    appState: {
      gridSize: null,
      viewBackgroundColor: "#ffffff",
    },
    files: {},
    extraMetadata: {
      generatedBy: "excalidraw-diagrams-skill",
      exportDate: Date.now(),
    },
  };
}

function baseElement(type, id, x, y, width, height, extras = {}) {
  const seed = hashSeed(id);
  return {
    id,
    type,
    x,
    y,
    width,
    height,
    angle: 0,
    strokeColor: "#1e1e1e",
    backgroundColor: "transparent",
    fillStyle: "solid",
    strokeWidth: 2,
    strokeStyle: "solid",
    roughness: 1,
    opacity: 100,
    groupIds: [],
    frameId: null,
    roundness: null,
    seed,
    version: 1,
    versionNonce: nonce(seed),
    isDeleted: false,
    boundElements: [],
    updated: Date.now(),
    link: null,
    locked: false,
    ...extras,
  };
}

function makeText(id, text, x, y, fontSize, strokeColor = "#1e1e1e") {
  const seed = hashSeed(id);
  return {
    id,
    type: "text",
    x,
    y,
    width: textWidth(text, fontSize),
    height: Math.ceil(fontSize * 1.3),
    angle: 0,
    strokeColor,
    backgroundColor: "transparent",
    fillStyle: "solid",
    strokeWidth: 2,
    strokeStyle: "solid",
    roughness: 1,
    opacity: 100,
    groupIds: [],
    frameId: null,
    roundness: null,
    seed,
    version: 1,
    versionNonce: nonce(seed),
    isDeleted: false,
    boundElements: [],
    updated: Date.now(),
    link: null,
    locked: false,
    text,
    fontSize,
    fontFamily: 1,
    textAlign: "left",
    verticalAlign: "top",
    containerId: null,
    originalText: text,
    lineHeight: 1.25,
    baseline: Math.ceil(fontSize * 1.1),
  };
}

function makeLabelText(id, text, box, fontSize, strokeColor = "#1e1e1e") {
  const lines = String(text).split("\n");
  const widest = Math.max(...lines.map((line) => textWidth(line, fontSize)));
  const lineHeightPx = Math.ceil(fontSize * 1.3);
  const totalHeight = Math.max(lineHeightPx, lineHeightPx * lines.length);
  const x = box.x + Math.max(12, Math.floor((box.width - widest) / 2));
  const y = box.y + Math.max(10, Math.floor((box.height - totalHeight) / 2));
  const el = makeText(id, lines.join("\n"), x, y, fontSize, strokeColor);
  el.width = widest;
  el.height = totalHeight;
  el.containerId = box.id;
  return el;
}

function makeNode(node, x, y, width = 180, height = 72) {
  const palette = defaultsForKind(node.kind);
  const type = shapeType(node.shape);
  const shape = baseElement(type, node.id, x, y, width, height, {
    backgroundColor: palette.fill,
    strokeColor: palette.stroke,
    roundness: type === "rectangle" ? { type: 3 } : null,
  });
  const label = makeLabelText(`${node.id}_label`, node.label, shape, 18, "#1e1e1e");
  shape.boundElements = [{ type: "text", id: label.id }];
  return [shape, label];
}

function makeArrow(id, fromPoint, toPoint, opts = {}) {
  const seed = hashSeed(id);
  const x = fromPoint.x;
  const y = fromPoint.y;
  const width = toPoint.x - fromPoint.x;
  const height = toPoint.y - fromPoint.y;
  return {
    id,
    type: "arrow",
    x,
    y,
    width,
    height,
    angle: 0,
    strokeColor: opts.strokeColor || "#1e1e1e",
    backgroundColor: "transparent",
    fillStyle: "solid",
    strokeWidth: 2,
    strokeStyle: opts.strokeStyle || "solid",
    roughness: 1,
    opacity: 100,
    groupIds: [],
    frameId: null,
    roundness: null,
    seed,
    version: 1,
    versionNonce: nonce(seed),
    isDeleted: false,
    boundElements: [],
    updated: Date.now(),
    link: null,
    locked: false,
    points: [[0, 0], [width, height]],
    lastCommittedPoint: null,
    startBinding: null,
    endBinding: null,
    startArrowhead: null,
    endArrowhead: "arrow",
  };
}

function layerNodes(nodes, edges) {
  const incoming = new Map(nodes.map((node) => [node.id, 0]));
  const children = new Map(nodes.map((node) => [node.id, []]));
  for (const edge of edges) {
    if (!incoming.has(edge.to) || !children.has(edge.from)) continue;
    incoming.set(edge.to, incoming.get(edge.to) + 1);
    children.get(edge.from).push(edge.to);
  }
  const level = new Map();
  const queue = [];
  for (const node of nodes) {
    if ((incoming.get(node.id) || 0) === 0) {
      level.set(node.id, 0);
      queue.push(node.id);
    }
  }
  if (queue.length === 0 && nodes[0]) {
    level.set(nodes[0].id, 0);
    queue.push(nodes[0].id);
  }
  while (queue.length > 0) {
    const current = queue.shift();
    const currentLevel = level.get(current) || 0;
    for (const next of children.get(current) || []) {
      const nextLevel = currentLevel + 1;
      if (!level.has(next) || nextLevel > level.get(next)) {
        level.set(next, nextLevel);
        queue.push(next);
      }
    }
  }
  for (const node of nodes) {
    if (!level.has(node.id)) level.set(node.id, 0);
  }
  return level;
}

function titleElements(spec) {
  const elements = [];
  if (spec.title) elements.push(makeText("title", spec.title, 220, 20, 28));
  if (spec.subtitle) elements.push(makeText("subtitle", spec.subtitle, 220, 56, 16, "#757575"));
  return elements;
}

function buildFlowchart(spec) {
  const nodes = Array.isArray(spec.nodes) ? spec.nodes : [];
  const edges = Array.isArray(spec.edges) ? spec.edges : [];
  const levels = layerNodes(nodes, edges);
  const columns = new Map();
  for (const node of nodes) {
    const level = levels.get(node.id) || 0;
    if (!columns.has(level)) columns.set(level, []);
    columns.get(level).push(node);
  }
  const orderedLevels = [...columns.keys()].sort((a, b) => a - b);
  const nodeBoxes = new Map();
  const elements = titleElements(spec);
  const startX = 80;
  const colGap = 260;
  const startY = 140;
  const rowGap = 120;

  for (const level of orderedLevels) {
    const columnNodes = columns.get(level);
    columnNodes.forEach((node, index) => {
      const x = startX + level * colGap;
      const y = startY + index * rowGap;
      nodeBoxes.set(node.id, { id: node.id, x, y, width: 180, height: 72 });
      elements.push(...makeNode(node, x, y));
    });
  }

  edges.forEach((edge, index) => {
    const from = nodeBoxes.get(edge.from);
    const to = nodeBoxes.get(edge.to);
    if (!from || !to) return;
    const fromPoint = { x: from.x + from.width, y: from.y + from.height / 2 };
    const toPoint = { x: to.x, y: to.y + to.height / 2 };
    if (to.x <= from.x) {
      fromPoint.x = from.x + from.width / 2;
      fromPoint.y = from.y + from.height;
      toPoint.x = to.x + to.width / 2;
      toPoint.y = to.y;
    }
    const arrow = makeArrow(`edge_${index + 1}`, fromPoint, toPoint, {
      strokeColor: edge.style === "dashed" ? "#ef4444" : "#1e1e1e",
      strokeStyle: edge.style === "dashed" ? "dashed" : "solid",
    });
    elements.push(arrow);
    if (edge.label) {
      elements.push(
        makeText(
          `edge_${index + 1}_label`,
          edge.label,
          Math.floor((fromPoint.x + toPoint.x) / 2) - 30,
          Math.floor((fromPoint.y + toPoint.y) / 2) - 22,
          16,
          "#495057",
        ),
      );
    }
  });

  return elements;
}

function buildArchitecture(spec) {
  const groups = Array.isArray(spec.groups) ? spec.groups : [];
  const nodes = Array.isArray(spec.nodes) ? spec.nodes : [];
  const edges = Array.isArray(spec.edges) ? spec.edges : [];
  const usableGroups = groups.length > 0
    ? groups
    : [...new Set(nodes.map((node) => node.group || "default"))].map((id) => ({
        id,
        label: id === "default" ? "System" : id,
        kind: "neutral",
      }));

  const elements = titleElements(spec);
  const nodeBoxes = new Map();
  const startX = 40;
  const startY = 110;
  const zoneWidth = 220;
  const zoneHeight = 420;
  const zoneGap = 30;

  usableGroups.forEach((group, groupIndex) => {
    const palette = defaultsForKind(group.kind);
    const zoneX = startX + groupIndex * (zoneWidth + zoneGap);
    const zone = baseElement("rectangle", `group_${group.id}`, zoneX, startY, zoneWidth, zoneHeight, {
      backgroundColor: palette.zone,
      strokeColor: palette.stroke,
      strokeWidth: 1,
      opacity: 30,
      roundness: { type: 3 },
    });
    elements.push(zone);
    elements.push(makeText(`group_${group.id}_label`, group.label, zoneX + 20, startY + 14, 18, palette.text));

    const groupNodes = nodes.filter((node) => (node.group || "default") === group.id);
    groupNodes.forEach((node, nodeIndex) => {
      const x = zoneX + 20;
      const y = startY + 70 + nodeIndex * 110;
      nodeBoxes.set(node.id, { id: node.id, x, y, width: 180, height: 72 });
      elements.push(...makeNode(node, x, y));
    });
  });

  edges.forEach((edge, index) => {
    const from = nodeBoxes.get(edge.from);
    const to = nodeBoxes.get(edge.to);
    if (!from || !to) return;
    const fromPoint = { x: from.x + from.width, y: from.y + from.height / 2 };
    const toPoint = { x: to.x, y: to.y + to.height / 2 };
    const arrow = makeArrow(`arch_edge_${index + 1}`, fromPoint, toPoint, {
      strokeStyle: edge.style === "dashed" ? "dashed" : "solid",
      strokeColor: "#1e1e1e",
    });
    elements.push(arrow);
    if (edge.label) {
      elements.push(
        makeText(
          `arch_edge_${index + 1}_label`,
          edge.label,
          Math.floor((fromPoint.x + toPoint.x) / 2) - 35,
          Math.floor((fromPoint.y + toPoint.y) / 2) - 22,
          16,
          "#495057",
        ),
      );
    }
  });

  return elements;
}

function buildSequence(spec) {
  const actors = Array.isArray(spec.actors) ? spec.actors : [];
  const messages = Array.isArray(spec.messages) ? spec.messages : [];
  const elements = titleElements(spec);
  const actorBoxes = new Map();
  const startX = 70;
  const topY = 90;
  const colGap = 180;
  const lineTop = 140;
  const lineHeight = Math.max(320, messages.length * 80 + 100);

  actors.forEach((actor, index) => {
    const x = startX + index * colGap;
    const palette = defaultsForKind(actor.kind);
    const head = baseElement("rectangle", actor.id, x, topY, 130, 46, {
      backgroundColor: palette.fill,
      strokeColor: palette.stroke,
      roundness: { type: 3 },
    });
    const headLabel = makeLabelText(`${actor.id}_label`, actor.label, head, 18, "#1e1e1e");
    head.boundElements = [{ type: "text", id: headLabel.id }];
    const lifeline = makeArrow(`${actor.id}_lifeline`, { x: x + 65, y: lineTop }, { x: x + 65, y: lineTop + lineHeight }, {
      strokeStyle: "dashed",
      strokeColor: "#adb5bd",
    });
    lifeline.endArrowhead = null;
    elements.push(head, headLabel, lifeline);
    actorBoxes.set(actor.id, { x, centerX: x + 65 });
  });

  messages.forEach((message, index) => {
    const from = actorBoxes.get(message.from);
    const to = actorBoxes.get(message.to);
    if (!from || !to) return;
    const y = lineTop + 30 + index * 80;
    const arrow = makeArrow(`msg_${index + 1}`, { x: from.centerX, y }, { x: to.centerX, y }, {
      strokeStyle: message.style === "dashed" ? "dashed" : "solid",
      strokeColor: message.style === "dashed" ? "#f59e0b" : "#1e1e1e",
    });
    elements.push(arrow);
    elements.push(
      makeText(
        `msg_${index + 1}_label`,
        message.label,
        Math.min(from.centerX, to.centerX) + 10,
        y - 24,
        16,
        "#495057",
      ),
    );
  });

  return elements;
}

function buildDiagram(spec) {
  if (!spec || typeof spec !== "object") throw new Error("Spec must be a JSON object.");
  if (spec.type === "architecture") return buildArchitecture(spec);
  if (spec.type === "sequence") return buildSequence(spec);
  return buildFlowchart(spec);
}

function exampleSpec(kind) {
  if (kind === "sequence") {
    return {
      type: "sequence",
      title: "OAuth Login",
      actors: [
        { id: "user", label: "User", kind: "ui" },
        { id: "app", label: "App", kind: "logic" },
        { id: "provider", label: "OAuth Provider", kind: "warning" },
      ],
      messages: [
        { from: "user", to: "app", label: "Click Sign In" },
        { from: "app", to: "provider", label: "Redirect for auth" },
        { from: "provider", to: "app", label: "Callback with code", style: "dashed" },
        { from: "app", to: "user", label: "Session established" },
      ],
    };
  }
  if (kind === "architecture") {
    return {
      type: "architecture",
      title: "System Architecture",
      groups: [
        { id: "client", label: "Client", kind: "ui" },
        { id: "backend", label: "Backend", kind: "logic" },
        { id: "data", label: "Data", kind: "data" },
      ],
      nodes: [
        { id: "web", label: "Web App", group: "client", kind: "ui" },
        { id: "api", label: "API", group: "backend", kind: "logic" },
        { id: "jobs", label: "Worker", group: "backend", kind: "warning" },
        { id: "db", label: "Postgres", group: "data", kind: "data" },
      ],
      edges: [
        { from: "web", to: "api", label: "HTTPS" },
        { from: "api", to: "db", label: "queries" },
        { from: "api", to: "jobs", label: "enqueue" },
      ],
    };
  }
  return {
    type: "flowchart",
    title: "Web App Auth Flow",
    subtitle: "Login, verification, and session access",
    nodes: [
      { id: "login", label: "Login Form", kind: "ui" },
      { id: "verify", label: "Valid credentials?", kind: "logic", shape: "diamond" },
      { id: "session", label: "Issue Session", kind: "data" },
      { id: "app", label: "App Access", kind: "success" },
      { id: "fail", label: "Show Error", kind: "error" },
    ],
    edges: [
      { from: "login", to: "verify", label: "submit" },
      { from: "verify", to: "session", label: "yes" },
      { from: "verify", to: "fail", label: "no", style: "dashed" },
      { from: "session", to: "app", label: "set cookie" },
    ],
  };
}

async function main() {
  const args = parseArgs(process.argv);
  if (args.printExample) {
    process.stdout.write(`${JSON.stringify(exampleSpec(args.printExample), null, 2)}\n`);
    return;
  }
  if (!args.spec || !args.output) usage();

  const spec = JSON.parse(await fs.readFile(args.spec, "utf8"));
  if (!spec.title) {
    const fallback = path.basename(args.output, path.extname(args.output));
    spec.title = fallback.split(/[-_]/).map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" ");
  }

  const elements = buildDiagram(spec);
  const payload = wrapExcalidraw(elements);

  await fs.mkdir(path.dirname(args.output), { recursive: true });
  const json = args.pretty ? JSON.stringify(payload, null, 2) : JSON.stringify(payload, null, 2);
  await fs.writeFile(args.output, `${json}\n`, "utf8");

  process.stdout.write(
    JSON.stringify(
      {
        ok: true,
        outputPath: path.resolve(args.output),
        elementCount: payload.elements.length,
        diagramType: spec.type || "flowchart",
        title: spec.title,
        slug: slug(spec.title),
      },
      null,
      2,
    ) + "\n",
  );
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
