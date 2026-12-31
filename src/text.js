const t = document.getElementById('t'); cfg.text().then(v => { t.value = v; t.focus(); t.select(); }); t.addEventListener('input', () => cfg.setText(t.value));
