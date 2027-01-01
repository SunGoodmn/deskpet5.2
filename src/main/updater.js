// Lightweight GitHub Releases update checker (zero external runtime dependencies).
const { app, dialog, net, shell } = require('electron');

const REPO = 'SunGoodmn/deskpet5.2';
const RELEASES_API = `https://api.github.com/repos/${REPO}/releases/latest`;
const RELEASES_URL = `https://github.com/${REPO}/releases/latest`;

function parseVersion(v) {
  return String(v || '')
    .replace(/^v/i, '')
    .split('.')
    .map(n => parseInt(n, 10) || 0)
    .slice(0, 3);
}

function isNewerVersion(latest, current) {
  const a = parseVersion(latest);
  const b = parseVersion(current);
  for (let i = 0; i < 3; i++) {
    if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) > (b[i] || 0);
  }
  return false;
}

async function checkForUpdates() {
  const current = app.getVersion();
  try {
    const res = await net.fetch(RELEASES_API, {
      headers: { 'User-Agent': `DeskPet5/${current}` },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const latest = String(data.tag_name || '').replace(/^v/i, '');
    const url = data.html_url || RELEASES_URL;

    if (latest && isNewerVersion(latest, current)) {
      const r = await dialog.showMessageBox({
        type: 'info',
        buttons: ['前往下载', '稍后再说'],
        defaultId: 0,
        cancelId: 1,
        title: '发现新版本',
        message: `DeskPet ${latest} 已发布（当前版本 ${current}）`,
        detail: '点击“前往下载”打开 GitHub Releases 页面获取最新安装包。',
      });
      if (r.response === 0) shell.openExternal(url);
    } else {
      await dialog.showMessageBox({
        type: 'info',
        buttons: ['好'],
        title: '检查更新',
        message: `当前已是最新版本（v${current}）`,
      });
    }
  } catch (err) {
    const r = await dialog.showMessageBox({
      type: 'warning',
      buttons: ['打开 Releases 页面', '取消'],
      defaultId: 0,
      cancelId: 1,
      title: '检查更新失败',
      message: '暂时无法连接到 GitHub 检查更新。',
      detail: String(err && err.message ? err.message : err),
    });
    if (r.response === 0) shell.openExternal(RELEASES_URL);
  }
}

module.exports = { parseVersion, isNewerVersion, checkForUpdates };
