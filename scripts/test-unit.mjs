import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const unitDir = path.join(root, 'tests', 'unit');
const files = fs
  .readdirSync(unitDir)
  .filter(f => f.endsWith('.test.mjs'))
  .sort()
  .map(f => path.join(unitDir, f));

execFileSync(process.execPath, ['--test', ...files], { cwd: root, stdio: 'inherit' });
