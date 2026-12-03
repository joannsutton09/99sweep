import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const ignoreDirs = new Set([
  'node_modules',
  '.next',
  '.git',
  'playwright-report',
  'test-results',
  '.agents',
  '.github',
]);
const codeExts = new Set(['.ts', '.tsx', '.js', '.mjs', '.css', '.sql', '.json']);

function walk(dir, list = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ignoreDirs.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'public' || entry.name === 'html') continue;
      walk(full, list);
    } else {
      const ext = path.extname(entry.name).toLowerCase();
      if (codeExts.has(ext) || entry.name.endsWith('.md')) {
        list.push(path.relative(root, full).split(path.sep).join('/'));
      }
    }
  }
  return list;
}

const allFiles = walk(root);
const fileSet = new Set(allFiles);

function resolveImport(fromFile, spec) {
  let base = null;
  if (spec.startsWith('@/')) {
    base = 'src/' + spec.slice(2);
  } else if (spec.startsWith('./') || spec.startsWith('../')) {
    const dir = path.posix.dirname(fromFile);
    base = path.posix.normalize(path.posix.join(dir, spec));
  } else {
    return null; // external package
  }

  const candidates = [
    base,
    base + '.ts',
    base + '.tsx',
    base + '.js',
    base + '.mjs',
    base + '.css',
    base + '/index.ts',
    base + '/index.tsx',
  ];
  for (const c of candidates) {
    if (fileSet.has(c)) return c;
  }
  return null;
}

function categorize(p) {
  if (p.startsWith('src/app/api/')) return 'api';
  if (p.startsWith('src/app/')) return 'app';
  if (p.startsWith('src/components/')) return 'components';
  if (p.startsWith('src/content/') || p.startsWith('src/data/')) return 'content';
  if (p.startsWith('src/lib/')) return 'lib';
  if (p.startsWith('src/config/') || p.startsWith('src/styles/') || p === 'src/middleware.ts') return 'config';
  if (p.startsWith('src/__tests__/') || p.startsWith('e2e/')) return 'tests';
  if (p.startsWith('supabase/')) return 'supabase';
  if (p.startsWith('scripts/')) return 'scripts';
  if (p.startsWith('docs/')) return 'docs';
  return 'root';
}

function extractPurpose(content, filePath) {
  // Check top JSDoc or // comment
  const jsdoc = content.match(/^\/\*\*([\s\S]*?)\*\//);
  if (jsdoc) {
    const lines = jsdoc[1]
      .split('\n')
      .map((l) => l.replace(/^\s*\*\s?/, '').trim())
      .filter((l) => l && !l.startsWith('@'));
    if (lines.length > 0) return lines.slice(0, 2).join(' — ');
  }
  const slashComments = content.match(/^(?:\/\/.*\r?\n)+/);
  if (slashComments) {
    const text = slashComments[0]
      .split(/\r?\n/)
      .map((l) => l.replace(/^\/\/\s?/, '').trim())
      .filter(Boolean)
      .slice(0, 2)
      .join(' — ');
    if (text) return text;
  }
  const sqlComments = content.match(/^(?:--.*\r?\n)+/);
  if (sqlComments) {
    const text = sqlComments[0]
      .split(/\r?\n/)
      .map((l) => l.replace(/^--\s?/, '').trim())
      .filter(Boolean)
      .slice(0, 2)
      .join(' — ');
    if (text) return text;
  }
  if (filePath.endsWith('/page.tsx')) return 'Next.js App Router page component';
  if (filePath.endsWith('/layout.tsx')) return 'Next.js App Router layout wrapper';
  if (filePath.endsWith('/route.ts')) return 'Next.js App Router API / route handler';
  return 'Project source / configuration file';
}

function extractExports(content) {
  const exps = new Set();
  const patterns = [
    /export\s+(?:async\s+)?function\s+([A-Za-z0-9_]+)/g,
    /export\s+(?:const|let|var)\s+([A-Za-z0-9_]+)/g,
    /export\s+(?:interface|type|class|enum)\s+([A-Za-z0-9_]+)/g,
  ];
  for (const re of patterns) {
    let m;
    while ((m = re.exec(content)) !== null) {
      exps.add(m[1]);
    }
  }
  if (/export\s+default\b/.test(content)) exps.add('default');
  return [...exps].slice(0, 12);
}

function extractImports(content, fromFile) {
  const internal = [];
  const external = new Set();
  const re = /import\s+(?:type\s+)?([\s\S]*?)\s+from\s+['"]([^'"]+)['"]/g;
  let m;
  while ((m = re.exec(content)) !== null) {
    const specifiers = m[1].replace(/\s+/g, ' ').trim();
    const source = m[2];
    const resolved = resolveImport(fromFile, source);
    if (resolved) {
      internal.push({ target: resolved, specifiers: specifiers.slice(0, 80) });
    } else if (!source.startsWith('.') && !source.startsWith('@/')) {
      external.add(source);
    }
  }
  // Side-effect CSS imports like import './tokens.css'
  const sideRe = /import\s+['"]([^'"]+)['"]/g;
  while ((m = sideRe.exec(content)) !== null) {
    const resolved = resolveImport(fromFile, m[1]);
    if (resolved) internal.push({ target: resolved, specifiers: '(side-effect)' });
  }
  return { internal, external: [...external] };
}

const nodes = [];
const nodeMap = new Map();

for (const filePath of allFiles) {
  const full = path.join(root, filePath);
  const content = fs.readFileSync(full, 'utf8');
  const lines = content.split(/\r?\n/).length;
  const bytes = Buffer.byteLength(content, 'utf8');
  const { internal, external } = extractImports(content, filePath);

  const node = {
    id: filePath,
    name: path.posix.basename(filePath),
    category: categorize(filePath),
    lines,
    bytes,
    purpose: extractPurpose(content, filePath),
    exports: extractExports(content),
    imports: internal,
    externalDeps: external,
    importedBy: [],
  };
  nodes.push(node);
  nodeMap.set(filePath, node);
}

// Compute backward links (importedBy)
for (const node of nodes) {
  for (const imp of node.imports) {
    const targetNode = nodeMap.get(imp.target);
    if (targetNode) {
      targetNode.importedBy.push({
        source: node.id,
        specifiers: imp.specifiers,
      });
    }
  }
}

// Parse SQL tables & Foreign Keys
const sqlFiles = allFiles.filter((f) => f.endsWith('.sql'));
const tables = [];
for (const sqlFile of sqlFiles) {
  const content = fs.readFileSync(path.join(root, sqlFile), 'utf8');
  const tableRe = /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?(?:public\.)?([a-z0-9_]+)\s*\(([\s\S]*?)\);/gi;
  let m;
  while ((m = tableRe.exec(content)) !== null) {
    const tableName = m[1];
    const body = m[2];
    const fks = [];
    const fkRe = /([a-z0-9_]+)\s+[^,\n]*?REFERENCES\s+([a-z0-9_.]+)\s*\(([a-z0-9_]+)\)/gi;
    let fm;
    while ((fm = fkRe.exec(body)) !== null) {
      fks.push({
        column: fm[1],
        referencesTable: fm[2].replace(/^public\./, ''),
        referencesColumn: fm[3],
      });
    }
    const colLines = body
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith('--') && !l.startsWith('UNIQUE') && !l.startsWith('PRIMARY') && !l.startsWith('CHECK') && !l.startsWith('CONSTRAINT'));
    tables.push({
      name: tableName,
      file: sqlFile,
      columnCount: colLines.length,
      foreignKeys: fks,
      referencedBy: [],
    });
  }
}

const tableMap = new Map(tables.map((t) => [t.name, t]));
for (const t of tables) {
  for (const fk of t.foreignKeys) {
    const target = tableMap.get(fk.referencesTable);
    if (target) {
      target.referencedBy.push({
        table: t.name,
        column: fk.column,
        referencesColumn: fk.referencesColumn,
      });
    }
  }
}

const outDir = path.join(root, 'docs', 'html');
fs.mkdirSync(outDir, { recursive: true });
const payload = {
  generatedAt: new Date().toISOString(),
  totalFiles: nodes.length,
  nodes,
  tables,
};
fs.writeFileSync(
  path.join(outDir, 'data.js'),
  'window.__PROJECT_DATA__ = ' + JSON.stringify(payload) + ';\n',
  'utf8'
);

console.log(`Generated docs/html/data.js: ${nodes.length} files, ${tables.length} SQL tables.`);
