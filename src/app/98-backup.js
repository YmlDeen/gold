;(() => {
  const btn = document.createElement('button');
  btn.textContent = '☁ สำรอง / กู้คืน';
  btn.style.cssText = 'display:block;width:100%;padding:12px;margin:8px 0';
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
  const place = () => {
    const h = [...document.querySelectorAll('summary')].find(e => e.textContent.includes('Data Transfer'));
    if (h) h.parentElement.append(btn); else setTimeout(place, 500);
  };
  place();
})();
