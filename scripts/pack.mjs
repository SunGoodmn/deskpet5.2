import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const target = args.find(a => !a.startsWith('-')) || 'all';
const useLegacy = args.includes('--legacy');

if (!['mac', 'win', 'linux', 'all'].includes(target)) {
  console.error('Usage: node scripts/pack.mjs [mac|win|linux|all] [--legacy]');
  process.exit(1);
}

// 1. Always build fresh app/
execFileSync(process.execPath, [path.join(root, 'scripts', 'build.mjs')], {
  cwd: root,
  stdio: 'inherit',
});

const outDir = path.join(root, 'out');
fs.mkdirSync(outDir, { recursive: true });

if (!useLegacy) {
  const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx';
  const configPath = path.join(root, 'scripts', 'electron-builder.yml');
  const flags = [];
  if (target === 'mac' || target === 'all') flags.push('--mac', '--arm64');
  if (target === 'win' || target === 'all') flags.push('--win', '--x64');
  if (target === 'linux' || target === 'all') flags.push('--linux', '--x64');

  const env = { ...process.env };
  if (!env.CSC_LINK && !env.WIN_CSC_LINK) {
    env.CSC_IDENTITY_AUTO_DISCOVERY = 'false';
  }

  execFileSync(
    npx,
    ['--yes', 'electron-builder@26.0.12', '--config', configPath, ...flags, '--publish', 'never'],
    {
      cwd: root,
      env,
      stdio: 'inherit',
      shell: process.platform === 'win32',
    },
  );
  console.log('electron-builder packaging complete. Outputs in out/.');
  process.exit(0);
}

// Legacy @electron/packager fallback (--legacy)
const appPkg = JSON.parse(fs.readFileSync(path.join(root, 'app', 'package.json'), 'utf8'));
const toolPkg = JSON.parse(fs.readFileSync(path.join(root, 'tool', 'package.json'), 'utf8'));
const version = appPkg.version;
const electronVer = String(toolPkg.dependencies.electron).replace(/^[^\d]*/, '');
const packagerBin = path.join(
  root,
  'tool',
  'node_modules',
  '.bin',
  process.platform === 'win32' ? 'electron-packager.cmd' : 'electron-packager',
);

if (!fs.existsSync(packagerBin)) {
  console.error('electron-packager not found. Run `npm run setup:tools` first.');
  process.exit(1);
}

const extraArgs = [];
const zipCache = process.env.EZ || process.env.ELECTRON_ZIP_DIR;
if (zipCache && fs.existsSync(zipCache)) extraArgs.push(`--electron-zip-dir=${zipCache}`);

function runPackager(pArgs) {
  execFileSync(packagerBin, pArgs, { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' });
}

function zipFolder(sourceDir, itemName, outZipPath) {
  if (fs.existsSync(outZipPath)) fs.unlinkSync(outZipPath);
  if (process.platform === 'win32') {
    const srcPath = path.join(sourceDir, itemName);
    execFileSync(
      'powershell',
      ['-NoProfile', '-Command', `Compress-Archive -Path '${srcPath}' -DestinationPath '${outZipPath}' -Force`],
      { stdio: 'inherit' },
    );
  } else {
    execFileSync('zip', ['-qry', outZipPath, itemName], { cwd: sourceDir, stdio: 'inherit' });
  }
}

if (target === 'mac' || target === 'all') {
  runPackager([
    'app', 'DeskPet5', `--electron-version=${electronVer}`, `--app-version=${version}`,
    '--out=out', '--asar', '--overwrite', '--platform=darwin', '--arch=arm64',
    '--icon=assets/icons/icon.icns', '--app-bundle-id=local.deskpet5',
    '--extend-info=assets/macos/Info.extra.xml', ...extraArgs,
  ]);
  const macZip = path.join(outDir, `DeskPet5-${version}-mac-arm64.zip`);
  zipFolder(path.join(outDir, 'DeskPet5-darwin-arm64'), 'DeskPet5.app', macZip);
}
if (target === 'win' || target === 'all') {
  runPackager([
    'app', 'DeskPet5', `--electron-version=${electronVer}`, `--app-version=${version}`,
    '--out=out', '--asar', '--overwrite', '--platform=win32', '--arch=x64',
    '--icon=assets/icons/icon.ico', ...extraArgs,
  ]);
  const winZip = path.join(outDir, `DeskPet5-${version}-win-x64.zip`);
  zipFolder(outDir, 'DeskPet5-win32-x64', winZip);
}
if (target === 'linux' || target === 'all') {
  runPackager([
    'app', 'DeskPet5', `--electron-version=${electronVer}`, `--app-version=${version}`,
    '--out=out', '--asar', '--overwrite', '--platform=linux', '--arch=x64', ...extraArgs,
  ]);
  const linuxZip = path.join(outDir, `DeskPet5-${version}-linux-x64.zip`);
  zipFolder(outDir, 'DeskPet5-linux-x64', linuxZip);
}
