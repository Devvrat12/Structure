const express = require('express');
const cors = require('cors');
const archiver = require('archiver');
const { Readable } = require('stream');

const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));

// Parse JSON structure
function parseJSON(obj, prefix = '') {
  const paths = [];
  for (const [k, v] of Object.entries(obj)) {
    const p = prefix ? `${prefix}/${k}` : k;
    const isFile = k.includes('.') || v === null || v === '' || v === undefined;
    if (!isFile && v && typeof v === 'object' && Object.keys(v).length > 0) {
      paths.push({ path: p + '/', type: 'folder' });
      paths.push(...parseJSON(v, p));
    } else if (!isFile && v && typeof v === 'object') {
      paths.push({ path: p + '/', type: 'folder' });
    } else {
      paths.push({ path: p, type: 'file', content: typeof v === 'string' ? v : '' });
    }
  }
  return paths;
}

// Parse YAML (lightweight)
function parseYAML(raw) {
  const lines = raw.split('\n').filter(l => !/^\s*#/.test(l));
  const root = {};
  const stack = [{ indent: -1, obj: root }];
  for (const line of lines) {
    if (!line.trim()) continue;
    const indent = line.search(/\S/);
    const content = line.trim();
    const colonIdx = content.indexOf(':');
    let key, val;
    if (colonIdx === -1) { key = content; val = null; }
    else { key = content.slice(0, colonIdx).trim(); val = content.slice(colonIdx + 1).trim() || null; }
    while (stack.length > 1 && stack[stack.length - 1].indent >= indent) stack.pop();
    const parent = stack[stack.length - 1].obj;
    if (val) { parent[key] = val; }
    else { parent[key] = {}; stack.push({ indent, obj: parent[key] }); }
  }
  return parseJSON(root);
}

// Parse indented text
function parseText(raw) {
  const root = {};
  const lines = raw.split('\n').filter(l => l.trim());
  const stack = [{ indent: -1, obj: root }];
  for (const line of lines) {
    const indent = line.search(/\S/);
    const name = line.trim().replace(/\/$/, '');
    const isDir = line.trim().endsWith('/');
    while (stack.length > 1 && stack[stack.length - 1].indent >= indent) stack.pop();
    const parent = stack[stack.length - 1].obj;
    if (isDir) { parent[name] = {}; stack.push({ indent, obj: parent[name] }); }
    else { parent[name] = ''; }
  }
  return parseJSON(root);
}

// POST /parse — returns file tree
app.post('/parse', (req, res) => {
  const { input, format } = req.body;
  if (!input) return res.status(400).json({ error: 'No input provided' });
  try {
    let items;
    if (format === 'json') items = parseJSON(JSON.parse(input));
    else if (format === 'yaml') items = parseYAML(input);
    else items = parseText(input);
    res.json({ items });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// POST /generate — returns zip
app.post('/generate', (req, res) => {
  const { items } = req.body;
  if (!items || !items.length) return res.status(400).json({ error: 'No items' });

  const rootName = items[0]?.path.split('/')[0] || 'project';
  res.setHeader('Content-Disposition', `attachment; filename="${rootName}.zip"`);
  res.setHeader('Content-Type', 'application/zip');

  const archive = archiver('zip', { zlib: { level: 6 } });
  archive.pipe(res);

  for (const item of items) {
    if (item.type === 'file') {
      archive.append(item.content || '', { name: item.path });
    } else {
      archive.append('', { name: item.path });
    }
  }

  archive.finalize();
});

app.get('/health', (_, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Structure API running on :${PORT}`));
