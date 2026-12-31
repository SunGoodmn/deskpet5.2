import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = path.join(root, 'src');
const appDir = path.join(root, 'app');

function findPython() {
  if (process.env.PYTHON) return process.env.PYTHON;
  for (const cmd of process.platform === 'win32' ? ['python', 'python3'] : ['python3', 'python']) {
    try {
      execFileSync(cmd, ['--version'], { stdio: 'ignore' });
      return cmd;
    } catch {
      // try next
    }
  }
  throw new Error('Python 3 not found. Please install Python 3 or set PYTHON env var.');
}

const py = findPython();
execFileSync(py, ['gen_main.py'], { cwd: srcDir, stdio: 'inherit' });
execFileSync(py, ['build.py'], { cwd: srcDir, stdio: 'inherit' });

const jsToCheck = [
  'main.js',
  'world-sim.js',
  'world-view.js',
  'panel.js',
  'table.js',
  'snail-pet.js',
];

for (const file of jsToCheck) {
  execFileSync(process.execPath, ['--check', path.join(appDir, file)], { stdio: 'inherit' });
}

console.log('Build & syntax check passed.');
