import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const target = process.argv[2] || 'all';
if (!['mac', 'win', 'all'].includes(target)) {
  console.error('Usage: node scripts/pack.mjs [mac|win|all]');
  process.exit(1);
}

// 1. Ensure fresh build
execFileSync(process.execPath, [path.join(root, 'scripts', 'build.mjs')], {
  cwd: root,
  stdio: 'inherit',
});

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

const outDir = path.join(root, 'out');
fs.mkdirSync(outDir, { recursive: true });

const extraArgs = [];
const zipCache = process.env.EZ || process.env.ELECTRON_ZIP_DIR;
if (zipCache && fs.existsSync(zipCache)) {
  extraArgs.push(`--electron-zip-dir=${zipCache}`);
}

function runPackager(args) {
  execFileSync(packagerBin, args, {
    cwd: root,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
}

function zipFolder(sourceDir, itemName, outZipPath) {
  if (fs.existsSync(outZipPath)) fs.unlinkSync(outZipPath);
  if (process.platform === 'win32') {
    const srcPath = path.join(sourceDir, itemName);
    execFileSync(
      'powershell',
      [
        '-NoProfile',
        '-Command',
        `Compress-Archive -Path '${srcPath}' -DestinationPath '${outZipPath}' -Force`,
      ],
      { stdio: 'inherit' },
    );
  } else {
    execFileSync('zip', ['-qry', outZipPath, itemName], {
      cwd: sourceDir,
      stdio: 'inherit',
    });
  }
}

if (target === 'mac' || target === 'all') {
  runPackager([
    'app',
    'DeskPet5',
    `--electron-version=${electronVer}`,
    `--app-version=${version}`,
    '--out=out',
    '--asar',
    '--overwrite',
    '--platform=darwin',
    '--arch=arm64',
    '--icon=assets/icons/icon.icns',
    '--app-bundle-id=local.deskpet5',
    '--extend-info=assets/macos/Info.extra.xml',
    ...extraArgs,
  ]);

  const macOutDir = path.join(outDir, 'DeskPet5-darwin-arm64');
  const appBundle = path.join(macOutDir, 'DeskPet5.app');
  const rcodesign = path.join(root, 'tool', 'rc', 'rcodesign');
  if (fs.existsSync(rcodesign)) {
    try {
      execFileSync(rcodesign, ['sign', appBundle], { stdio: 'ignore' });
    } catch {
      // optional
    }
  } else if (process.platform === 'darwin') {
    try {
      execFileSync('codesign', ['--force', '--deep', '--sign', '-', appBundle], { stdio: 'ignore' });
    } catch {
      // optional
    }
  }

  const macZip = path.join(outDir, `DeskPet5-${version}-mac-arm64.zip`);
  zipFolder(macOutDir, 'DeskPet5.app', macZip);
  console.log('Packed:', macZip);
}

if (target === 'win' || target === 'all') {
  runPackager([
    'app',
    'DeskPet5',
    `--electron-version=${electronVer}`,
    `--app-version=${version}`,
    '--out=out',
    '--asar',
    '--overwrite',
    '--platform=win32',
    '--arch=x64',
    '--icon=assets/icons/icon.ico',
    ...extraArgs,
  ]);

  const winZip = path.join(outDir, `DeskPet5-${version}-win-x64.zip`);
  zipFolder(outDir, 'DeskPet5-win32-x64', winZip);
  console.log('Packed:', winZip);
}
