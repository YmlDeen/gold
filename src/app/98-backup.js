;(() => {
  const btn = document.createElement('button');
  btn.textContent = '☁';
  btn.style.cssText = 'position:fixed;left:8px;top:45%;z-index:50;padding:8px 10px;opacity:.6';
  const run = async (path, token) => {
    const r = await (await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Gold': '1' }, body: JSON.stringify({ token }) })).json();
    if (r.need) {
      const t = (prompt('ใส่ GitHub token') || '').trim();
      if (t) await run(path, t);
      return;
    }
    alert(r.msg);
    if (r.ok && path === '/api/restore') setTimeout(() => location.reload(), 1000);
  };
  btn.onclick = () => {
    const c = prompt('พิมพ์ 1 = สำรอง, 2 = กู้คืน (ทับเส้นในเครื่อง)');
    const path = { 1: '/api/backup', 2: '/api/restore' }[c];
    if (path) run(path).catch(e => alert(e.message));
  };
  document.body.append(btn);
})();
