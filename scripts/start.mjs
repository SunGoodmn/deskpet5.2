import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const appDir = path.join(root, 'app');
const binName = process.platform === 'win32' ? 'electron.cmd' : 'electron';
const electronBin = path.join(root, 'tool', 'node_modules', '.bin', binName);

if (!fs.existsSync(appDir)) {
  console.error('app/ not found. Run `npm run build` first.');
  process.exit(1);
}
if (!fs.existsSync(electronBin)) {
  console.error('Electron not installed. Run `npm run setup:tools` first.');
  process.exit(1);
}

const child = spawn(electronBin, [appDir], {
  cwd: root,
  stdio: 'inherit',
  shell: process.platform === 'win32',
});
child.on('exit', code => process.exit(code ?? 0));
