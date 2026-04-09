export function parseLocal(input, format) {
  if (format === 'json') return parseJSON(JSON.parse(input));
  if (format === 'yaml') return parseYAML(input);
  return parseText(input);
}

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

export async function generateZipLocal(items) {
  const { default: JSZip } = await import('jszip');
  const zip = new JSZip();
  for (const item of items) {
    if (item.type === 'file') zip.file(item.path, item.content || '');
    else zip.folder(item.path);
  }
  return zip.generateAsync({ type: 'blob' });
}
