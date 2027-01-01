// Electron main process entrypoint: lifecycle, tray, pet switcher, and test hooks.
const path = require('path');
const { app, Tray, Menu, screen, nativeImage } = require('electron');
const { cfg, save, migrateLegacy42, loadSettings } = require('./config');
const { mac, appRoot, all } = require('./window');
const { createPanelController } = require('./panel');
const { createWorld } = require('./world');
const { createSnail } = require('./snail');
const { checkForUpdates } = require('./updater');

migrateLegacy42();

if (!app.requestSingleInstanceLock()) app.quit();
if (mac) {
  app.dock.hide();
} else {
  Menu.setApplicationMenu(null);
  app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion');
}

let tray = null;
let pet = null;

const login = () => {
  try { return app.getLoginItemSettings().openAtLogin; } catch { return false; }
};

const refresh = () => {
  save();
  if (tray && mac) tray.setTitle(cfg.pet === 'world' ? '🥬' : '🐌');
};

const commonMenu = () => [
  { type: 'separator' },
  {
    label: '换桌宠',
    submenu: [
      { label: '七月流火', type: 'radio', checked: cfg.pet === 'world', click: () => swap('world') },
      { label: '茶壶蜗牛', type: 'radio', checked: cfg.pet === 'snail', click: () => swap('snail') },
    ],
  },
  {
    label: '开机自动打开',
    type: 'checkbox',
    checked: login(),
    click: () => app.setLoginItemSettings({ openAtLogin: !login() }),
  },
  { label: '检查更新…', click: () => checkForUpdates() },
  { label: '退出', click: () => app.quit() },
];

const panelCtrl = createPanelController({
  getPet: () => pet,
  swap: k => swap(k),
});

const KINDS = {
  world: () => createWorld({ panelCtrl, login, commonMenu }),
  snail: () => createSnail({ refresh, commonMenu }),
};

async function swap(k) {
  if (pet && cfg.pet === k) return refresh();
  if (pet) await pet.stop();
  cfg.pet = k;
  pet = KINDS[k]();
  refresh();
}

app.whenReady().then(() => {
  loadSettings(KINDS, all);

  tray = new Tray(
    mac
      ? nativeImage.createEmpty()
      : nativeImage.createFromPath(path.join(appRoot, 'tray.png')),
  );
  if (!mac) tray.setToolTip('DeskPet');
  const openTrayMenu = () => {
    if (pet) tray.popUpContextMenu(pet.menu());
  };
  tray.on('click', openTrayMenu);
  tray.on('right-click', openTrayMenu);

  swap(cfg.pet);

  let layoutTimer = null;
  for (const evt of ['display-metrics-changed', 'display-added', 'display-removed']) {
    screen.on(evt, () => {
      clearTimeout(layoutTimer);
      layoutTimer = setTimeout(() => {
        if (pet) pet.layout();
        refresh();
      }, 250);
    });
  }
});

let quitting = false;
app.on('before-quit', e => {
  if (quitting || !pet || !pet.flush) return;
  e.preventDefault();
  pet.flush().then(() => {
    quitting = true;
    app.quit();
  });
});

app.on('window-all-closed', () => {});

if (process.env.DESK_TEST) {
  global.__desk = {
    get pet() { return pet; },
    cfg,
    openPanel: page => panelCtrl.openPanel(page),
    get panel() { return panelCtrl.getPanel(); },
  };
}
