/* easy-drag */
;(() => {
  if (!kc) return;
  const REACH = 24;
  const ids = new Set();
  const make = kc.createOverlay.bind(kc);
  kc.createOverlay = (conf, pane) => {
    const id = make(conf, pane);
    [].concat(id).forEach(x => x && ids.add(x));
    return id;
  };

  const overlays = () => {
    const out = [];
    ids.forEach(id => {
      const o = kc.getOverlayById(id);
      if (o) out.push(o);
      else ids.delete(id);
    });
    return out;
  };

  const flat = ['horizontalStraightLine', 'planLine', 'zoneBand'];

  const find = (x, y) => {
    const list = overlays();
    let best = null, tap = null, off = false, oid = null;
    const offer = (d, tx, ty, rank) => {
      if (d > REACH) return;
      const cur = off ? tap : best;
      if (cur && !(rank < cur.rank || (rank === cur.rank && d < cur.d))) return;
      const c = { d, x: tx, y: ty, rank, off, id: oid };
      if (off) tap = c; else best = c;
    };
    list.forEach(o => {
      if (o.currentStep !== undefined && o.currentStep !== -1) return;
      if (o.visible === false || (o.lock && !o.gActive)) return;
      oid = o.id;
      off = !!o.gActive && !o.gActive();
      const points = o.points.map(p => kc.convertToPixel(p, { paneId: 'candle_pane', absolute: true }));
      if (flat.includes(o.name)) {
        points.forEach(p => offer(Math.abs(p.y - y), x, p.y, 1));
        return;
      }
      points.forEach(p => offer(Math.hypot(p.x - x, p.y - y), p.x, p.y, 0));
      const pairs = points.slice(1).map((p, i) => [points[i], p]);
      if (o.name === 'rect' && points.length === 2) {
        const [a, b] = points;
        pairs.length = 0;
        pairs.push([a, { x: b.x, y: a.y }], [{ x: b.x, y: a.y }, b], [b, { x: a.x, y: b.y }], [{ x: a.x, y: b.y }, a]);
      }
      pairs.forEach(([a, b]) => {
        let dx = b.x - a.x, dy = b.y - a.y;
        const length = dx * dx + dy * dy;
        if (!length) return;
        let k = ((x - a.x) * dx + (y - a.y) * dy) / length;
        k = o.name === 'rayLine' ? Math.max(0, k) : Math.max(0, Math.min(1, k));
        const tx = a.x + k * dx, ty = a.y + k * dy;
        offer(Math.hypot(tx - x, ty - y), tx, ty, 1);
      });
    });
    return best || tap;
  };

  const chart = $('chart');
  let grab = null, pick = null;
  const PANE = { paneId: 'candle_pane', absolute: true };

  const rectHandle = q => {
    const list = overlays();
    let best = null;
    list.forEach(o => {
      if (o.currentStep !== undefined && o.currentStep !== -1) return;
      if (o.lock || o.visible === false || (o.gActive && !o.gActive())) return;
      if (o.name === 'note') {
        const t = kc.convertToPixel(o.points[0], PANE), w = String(o.extendData || '').length * 9 + 48;
        if (Math.abs(q.x - t.x) <= w / 2 && q.y >= t.y - 40 && q.y <= t.y + 22) best = { id: o.id, i: 0, j: 0, d: 0, dx: t.x - q.x, dy: t.y - q.y, start: q, moved: false };
        return;
      }
      if (o.name !== 'rect' || o.points.length !== 2) return;
      const p = o.points.map(v => kc.convertToPixel(v, PANE));
      [[0, 0], [0, 1], [1, 0], [1, 1], [0, null], [1, null]].forEach(([i, j]) => {
        const x = p[i].x, y = j === null ? (p[0].y + p[1].y) / 2 : p[j].y, d = Math.hypot(x - q.x, y - q.y);
        if (d <= REACH && (!best || d < best.d)) best = { id: o.id, i, j, d, dx: x - q.x, dy: y - q.y, start: q, moved: false };
      });
    });
    return best;
  };
  const moveRect = (h, q) => {
    const o = kc.getOverlayById(h.id);
    if (!o || (!h.moved && Math.hypot(q.x - h.start.x, q.y - h.start.y) < 4)) return;
    h.moved = true;
    const r = kc.convertFromPixel([{ x: q.x + h.dx, y: q.y + h.dy }], PANE)[0];
    const points = o.points.map(p => ({ ...p }));
    if (r.dataIndex !== undefined) { points[h.i].dataIndex = r.dataIndex; delete points[h.i].timestamp; }
    if (h.j !== null && r.value !== undefined) points[h.j].value = r.value;
    window.gLoupeAt={...points[h.i],value:points[h.j===null?h.i:h.j].value};
    kc.overrideOverlay({ id: h.id, points });
  };

  const at = t => {
    const r = chart.getBoundingClientRect();
    return { x: t.clientX - r.left, y: t.clientY - r.top, pageX: t.pageX, pageY: t.pageY };
  };
  const shifted = q => ({ x: q.x + grab.dx, y: q.y + grab.dy, pageX: q.pageX + grab.dx, pageY: q.pageY + grab.dy });
  const block = e => {
    e.stopImmediatePropagation();
    if (e.cancelable) e.preventDefault();
  };
  const release = q => {
    const end = shifted(q); const id = grab.id; if (!grab.moved && id) setTimeout(() => { const o = kc.getOverlayById(id); if (o && o.onSelected) o.onSelected({ overlay: o }); }, 0);
    if (kc._chartEvent.mouseUpEvent) kc._chartEvent.mouseUpEvent(end);
    if (!grab.moved && kc._chartEvent.mouseClickEvent) kc._chartEvent.mouseClickEvent(end);
    grab = null;
    window.gGrab = false;
  };

  window.addEventListener('touchstart', e => {
    pick = null;
    if (grab || e.touches.length !== 1 || !chart.contains(e.target) || e.target.closest('#tools')) return;
    const bad = overlays().filter(o => o.currentStep !== undefined && o.currentStep !== -1);
    if (bad.length) say('ค้าง: ' + bad.map(o => o.name + ' ' + o.points.length + (o.id === window.gPendingId ? ' (pending)' : '')).join(', '));
    const q = at(e.touches[0]);
    const main = kc.getDom('candle_pane', 'main');
    if (!main || e.touches[0].clientX > main.getBoundingClientRect().right) return;
    const handle = rectHandle(q);
    if (handle) { grab = { handle }; window.gGrab = true; block(e); return; }
    const hit = find(q.x, q.y);
    if (!hit) return;
    if (window.gPending && window.gPending()) window.gCancel?.();
    if (hit.off) {
      pick = { id: hit.id, x: hit.x, y: hit.y, pageX: q.pageX + hit.x - q.x, pageY: q.pageY + hit.y - q.y, start: q };
      return;
    }
    grab = { id: hit.id, dx: hit.x - q.x, dy: hit.y - q.y, start: q, last: q, moved: false };
    window.gGrab = true;
    block(e);
    kc._chartEvent.mouseDownEvent(shifted(q));
  }, { capture: true, passive: false });

  window.addEventListener('touchmove', e => {
    if (pick) {
      const m = at(e.touches[0]);
      if (Math.hypot(m.x - pick.start.x, m.y - pick.start.y) > 8) pick = null;
    }
    if (!grab) return;
    block(e);
    const q = at(e.touches[0]);
    if (grab.handle) return moveRect(grab.handle, q);
    grab.last = q;
    if (!grab.moved && Math.hypot(q.x - grab.start.x, q.y - grab.start.y) < 4) return;
    grab.moved = true;
    kc._chartEvent.pressedMouseMoveEvent(shifted(q));
  }, { capture: true, passive: false });

  ['touchend', 'touchcancel'].forEach(name => window.addEventListener(name, e => {
    if (pick) {
      const t = pick;
      pick = null;
      if (name === 'touchend') setTimeout(() => {
        kc._chartEvent.mouseClickEvent(t);
        const o = kc.getOverlayById(t.id);
        if (o && o.onSelected) o.onSelected({ overlay: o });
      }, 0);
    }
    if (!grab) return;
    block(e);
    if (!grab.handle) return release(grab.last);
    const h = grab.handle, o = kc.getOverlayById(h.id);
    grab = null;
    window.gGrab = false;
    if (o && h.moved) o.onPressedMoveEnd({ overlay: o });
    else if (o && o.onSelected) o.onSelected({ overlay: o });
  }, { capture: true, passive: false }));
})();

