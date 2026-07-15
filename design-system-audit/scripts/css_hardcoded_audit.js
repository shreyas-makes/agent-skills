#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const root = process.argv[2] ? path.resolve(process.argv[2]) : process.cwd();
const ignore = new Set(['.git', 'node_modules', 'dist', '.astro', 'build', 'coverage']);
const styleExt = new Set(['.css', '.scss', '.sass']);

const buckets = {
  hex_colors: [],
  rgb_colors: [],
  spacing_units: [],
  raw_font_sizes: [],
  raw_font_weights: [],
  border_radii: [],
  z_index: [],
  box_shadow: [],
  transition_duration: []
};

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!ignore.has(entry.name)) walk(full, out);
      continue;
    }
    if (styleExt.has(path.extname(entry.name).toLowerCase())) out.push(full);
  }
  return out;
}

function push(bucket, file, line, value) {
  buckets[bucket].push({ file: path.relative(root, file), line, value });
}

const files = walk(root);
const fileCounts = new Map();

for (const file of files) {
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
  let inFontFace = false;
  for (let i = 0; i < lines.length; i += 1) {
    const raw = lines[i].replace(/\/\*.*?\*\//g, '');
    if (/@font-face\b/.test(raw)) inFontFace = true;
    if (inFontFace && raw.includes('}')) {
      inFontFace = false;
      continue;
    }
    const decl = raw.match(/([a-zA-Z-]+)\s*:\s*([^;]+);/);
    if (!decl) continue;

    const prop = decl[1].toLowerCase();
    const value = decl[2].trim();
    if (prop.startsWith('--')) continue;
    if (inFontFace) continue;
    if (/var\(/.test(value)) continue;

    const before = totalCount();

    for (const m of value.match(/#(?:[0-9a-fA-F]{3,8})\b/g) || []) push('hex_colors', file, i + 1, m);
    for (const m of value.match(/rgba?\([^\)]+\)/g) || []) push('rgb_colors', file, i + 1, m);

    if (/^(margin|margin-|padding|padding-|gap|row-gap|column-gap)$/.test(prop)) {
      for (const m of value.match(/-?\d*\.?\d+(?:px|rem|em)\b/g) || []) push('spacing_units', file, i + 1, m);
    }
    if (prop === 'font-size') {
      for (const m of value.match(/-?\d*\.?\d+(?:px|rem|em)\b/g) || []) push('raw_font_sizes', file, i + 1, m);
    }
    if (prop === 'font-weight') {
      for (const m of value.match(/\b\d{3}\b/g) || []) push('raw_font_weights', file, i + 1, m);
    }
    if (/radius/.test(prop)) {
      for (const m of value.match(/-?\d*\.?\d+px\b/g) || []) push('border_radii', file, i + 1, m);
    }
    if (prop === 'z-index' && /-?\d+/.test(value)) push('z_index', file, i + 1, value);
    if (prop === 'box-shadow' && value !== 'none') push('box_shadow', file, i + 1, value);
    if ((prop === 'transition' || prop === 'transition-duration')) {
      for (const m of value.match(/\b\d*\.?\d+(?:ms|s)\b/g) || []) push('transition_duration', file, i + 1, m);
    }

    const after = totalCount();
    if (after > before) {
      const rel = path.relative(root, file);
      fileCounts.set(rel, (fileCounts.get(rel) || 0) + (after - before));
    }
  }
}

function totalCount() {
  return Object.values(buckets).reduce((n, arr) => n + arr.length, 0);
}

const summary = Object.fromEntries(Object.entries(buckets).map(([k, v]) => [k, v.length]));
const hotspots = [...fileCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([file, count]) => ({ file, count }));

console.log(JSON.stringify({ root, files_scanned: files.length, totals: summary, hotspots }, null, 2));
