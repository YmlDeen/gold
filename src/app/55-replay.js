/* bar-replay */
;(() => {
  const el = (tag, css, parent) => {
    const e = document.createElement(tag);
    if (css) e.style.cssText = css;
    if (parent) parent.append(e);
    return e;
  };
  const button = (parent, text, fn) => {
    const b = el('button', '', parent);
    b.textContent = text;
    b.onclick = fn;
    return b;
  };
  const bar = el('div', 'display:flex;flex-direction:column;gap:5px;max-height:52vh;overflow:auto;flex-shrink:0');
  bar.hidden = true;
  const info = el('div', 'font-size:13px;text-align:center;color:#f2c14e;white-space:pre-line', bar);
  const list = el('div', 'display:flex;flex-direction:column;gap:4px;max-height:100px;overflow:auto;flex-shrink:0', bar);
  const hint = el('div', 'font-size:13px;text-align:center;color:#f2c14e;min-height:18px;flex-shrink:0', bar);
  const tell = text => { hint.textContent = text; };
  const rows = [0, 1, 2, 3].map(() => {
    const r = el('div', 'flex-shrink:0', bar);
    r.className = 'seg';
    return r;
  });
  $('home').insertBefore(bar, $('tfbar'));
  info.style.cssText += ';flex:1;text-align:left;font-size:12px';
  info.hidden = true;
  $('mode').before(info);

  const SPEEDS = [[2000, '0.5x'], [1000, '1x'], [500, '2x'], [200, '5x'], [100, '10x']];
  const SPREADS = [0, 0.2, 0.5];
  let data = [], i = 0, timer = null, speed = 1, spread = 1;
  let orders = [], trades = [], selected = null, serial = 0;
  let lot = 0.01, auto = false, waiting = false, balance = 1000, startBalance = 1000;

  let history = [], session = [], showAll = false, focus = null, note = '';
  try { history = JSON.parse(localStorage.gold_trades) || []; } catch (e) {}
  const saveHistory = () => {
    try { localStorage.gold_trades = JSON.stringify(history.slice(-300)); } catch (e) {}
  };
  const BLUE = '#2f86ff', RED = '#ef5350';

  [['tradeMark', 3], ['tradeOpen', 2]].forEach(([name, totalStep]) => klinecharts.registerOverlay({
    name, totalStep, needDefaultPointFigure: false, needDefaultXAxisFigure: false, needDefaultYAxisFigure: false,
    createPointFigures: ({ coordinates: c, overlay: o }) => {
      if (!c.length) return [];
      const buy = o.extendData.buy;
      const arrow = (p, up) => {
        const d = up ? 1 : -1;
        const pts = [[0, 0], [8, 8], [4, 8], [4, 15], [-4, 15], [-4, 8], [-8, 8]];
        return {
          type: 'polygon', ignoreEvent: true,
          attrs: { coordinates: pts.map(q => ({ x: p.x + q[0], y: p.y + d * q[1] })) },
          styles: { style: 'stroke_fill', color: up ? BLUE : RED, borderColor: '#fff', borderSize: 1 }
        };
      };
      const out = [];
      if (c.length > 1) {
        out.push({ type: 'line', ignoreEvent: true, attrs: { coordinates: [c[0], c[1]] }, styles: { style: 'dashed', dashedValue: [4, 4], color: buy ? BLUE : RED } });
        out.push(arrow(c[1], !buy));
      }
      out.push(arrow(c[0], buy));
      return out;
    }
  }));

  const mark = (t, open) => kc.createOverlay({
    name: open ? 'tradeOpen' : 'tradeMark', groupId: 'marks', lock: true, extendData: { buy: t.buy },
    points: open ? [{ timestamp: t.te, value: t.e }] : [{ timestamp: t.te, value: t.e }, { timestamp: t.tx, value: t.x }]
  });

  const marks = () => {
    if (!kc) return;
    kc.removeOverlay({ groupId: 'marks' });
    const d = kc.getDataList();
    if (!d.length) return;
    const first = d[0].timestamp, last = window.gReplay ? clock : d[d.length - 1].timestamp + 1;
    const inside = t => t.te >= first && t.te < last;
    if (window.gReplay) {
      session.filter(t => inside(t) && t.tx < last).forEach(t => mark(t));
      orders.filter(o => !o.pending).forEach(o => mark(o, true));
    } else {
      (focus ? [focus] : showAll ? history : []).filter(inside).forEach(t => mark(t));
    }
  };

  const STEP = { '1min': 60, '5min': 300, '15min': 900, '30min': 1800, '1h': 3600, '4h': 14400, '132': 86400, '1week': 604800, '1month': 2678400, '3month': 7948800, '6month': 15811200, '12month': 31622400 };
  const stepOf = v => STEP[v] * 1000;
  let tf = '15min', clock = 0, loading = false, picking = false, token = 0;
  const busy = () => loading || picking;

  const unique = list => [...new Map(list.map(b => [b.timestamp, b])).values()].sort((a, b) => a.timestamp - b.timestamp);

  const fetchAt = async (v, at, ahead = 200 * stepOf(v)) => {
    const name = v === '132' ? '1day' : v;
    const shape = raw => raw.map(b => ({ timestamp: ts(b.datetime), open: +b.open + offset, high: +b.high + offset, low: +b.low + offset, close: +b.close + offset }))
      .filter(x => !/(min|[0-9]h)$/.test(v) || !closed(new Date(x.timestamp)) || (x.high - x.low >= 3 && !holiday(new Date(x.timestamp))));
    let old = [], recent = [];
    if (!/^(3|6|12)month$/.test(v)) {
      const before = new Date(at + ahead + 25200000).toISOString().slice(0, 19).replace('T', ' ');
      try { old = shape((await api('/api/old?tf=' + name + '&before=' + encodeURIComponent(before))).bars); } catch (e) {}
    }
    try {
      recent = shape(v === '132' ? (hist ? hist.bars : []) : (await api('/api/bars?tf=' + v + '&offline=1')).bars);
    } catch (e) {}
    old = unique(old);
    recent = unique(recent);
    if (!old.length) return recent;
    if (recent.length && old[old.length - 1].timestamp >= recent[0].timestamp) return unique([...old, ...recent]);
    return old;
  };

  const SINCE = { '1min': '2026-09-29', '5min': '2026-06-29', '15min': '2023-12-29', '30min': '2020-01-24', '1h': '2020-01-24', '4h': '2020-01-24', '132': '1970-01-05', '1week': '1970-01-05', '1month': '1970-01-01' };
  let extending = false;

  const extend = async () => {
    if (extending || !SINCE[tf]) return;
    extending = true;
    const mine = token, v = tf;
    try {
      const lastTime = data[data.length - 1].timestamp;
      for (let n = 1; n <= 8; n++) {
        const fresh = await fetchAt(v, lastTime, n * 1500 * stepOf(v));
        if (mine !== token || v !== tf || !window.gReplay || data[data.length - 1].timestamp !== lastTime) break;
        const more = fresh.filter(x => x.timestamp > lastTime);
        if (more.length) {
          data = data.concat(more);
          break;
        }
      }
    } finally {
      extending = false;
    }
  };

  const close = () => data[i - 1].close;
  const dirOf = o => o.buy ? 1 : -1;
  const exitPrice = (o, price) => price + (o.buy ? 0 : SPREADS[spread]);
  const profit = (o, price, size) => (price - o.e) * dirOf(o) * size * 100;
  const live = () => orders.filter(o => !o.pending);
  const floating = () => live().reduce((a, o) => a + profit(o, exitPrice(o, close()), o.lot), 0);
  const money = v => (v >= 0 ? '+$' : '-$') + Math.abs(v).toFixed(2);

  const settle = (o, price, size) => {
    const pl = profit(o, price, size);
    balance += pl;
    trades.push(pl);
    const record = { buy: o.buy, lot: size, e: o.e, x: price, te: o.te, tx: data[i - 1].timestamp, pl, tf: view, r: pl / (o.risk * size * 100) };
    history.push(record);
    session.push(record);
    saveHistory();
    o.lot = Math.round((o.lot - size) * 100) / 100;
    if (o.lot < 0.01) {
      orders = orders.filter(x => x !== o);
      if (selected === o) selected = orders[orders.length - 1] || null;
    }
  };

  const lines = () => {
    kc.removeOverlay({ groupId: 'replay' });
    const line = (o, key, name, color, movable) => {
      const conf = {
        name: 'planLine', groupId: 'replay', extendData: '#' + o.id + ' ' + name, lock: !movable,
        points: [{ value: o[key] }], styles: { line: { color, size: movable ? 2 : 1 } },
        onRightClick: () => true,
        onSelected: () => false
      };
      if (movable) {
        conf.onPressedMoveStart = () => { pause(); return false; };
        conf.onPressedMoveEnd = e => {
          const value = e.overlay.points[0].value;
          setTimeout(() => move(o, key, value), 0);
          return false;
        };
      }
      kc.createOverlay(conf);
    };
    orders.forEach(o => {
      const on = o === selected;
      line(o, 'e', (o.pending ? 'Pending ' : '') + (o.buy ? 'BUY' : 'SELL'), '#6d4fc2', on && o.pending);
      if (!on) return;
      line(o, 's', 'SL', '#b3261e', true);
      line(o, 't', 'TP', '#0b7a75', true);
    });
    marks();
  };

  const move = (o, key, value) => {
    if (!orders.includes(o)) return;
    if (key === 'e') {
      const shift = value - o.e;
      o.e = value;
      o.s += shift;
      o.t += shift;
      o.up = value > close();
    } else {
      const base = o.pending ? o.e : close();
      const side = (value - base) * dirOf(o);
      if (key === 's' ? side < 0 : side > 0) o[key] = value;
      else tell(key === 's' ? 'SL ต้องอยู่ฝั่งขาดทุน' : 'TP ต้องอยู่ฝั่งกำไร');
      if (o.pending) o.risk = Math.abs(o.e - o.s);
    }
    lines();
    paint();
  };

  const paint = () => {
    const f = floating();
    info.textContent = 'Balance $' + balance.toFixed(2) + ' · Floating ' + money(f) + '\n' + (tfs.find(b => b.dataset.v === tf)?.textContent || tf) + ' · ' + new Date(data[i - 1].timestamp).toLocaleString('th-TH', { day: 'numeric', month: 'short', year: '2-digit', hour: '2-digit', minute: '2-digit' });
    if (note) {
      tell(note);
      note = '';
    }
    sellButton.textContent = 'SELL ' + close().toFixed(2);
    buyButton.textContent = 'BUY ' + (close() + SPREADS[spread]).toFixed(2);
    list.textContent = '';
    orders.forEach(o => {
      const row = el('div', 'display:flex;gap:4px;flex-shrink:0', list);
      const pl = o.pending ? 0 : profit(o, exitPrice(o, close()), o.lot);
      const b = button(row, '#' + o.id + (o.buy ? ' BUY ' : ' SELL ') + o.lot.toFixed(2) + ' @' + o.e.toFixed(2) + ' · ' + (o.pending ? 'รอราคา' : money(pl)), () => {
        selected = o;
        lines();
        paint();
      });
      b.style.cssText = 'flex:1;min-height:44px;font-size:12px;color:' + (o.pending ? '#a3a3a3' : pl >= 0 ? '#2dc08e' : '#f92855') + (o === selected ? ';box-shadow:inset 0 0 0 1px #f2c14e' : '');
      if (!o.pending && o.lot >= 0.02) {
        button(row, '½', () => {
          settle(o, exitPrice(o, close()), Math.floor(o.lot * 50) / 100);
          lines();
          paint();
        }).style.cssText = 'width:44px;min-height:44px';
      }
      button(row, '✕', () => {
        if (o.pending) {
          orders = orders.filter(x => x !== o);
          if (selected === o) selected = orders[orders.length - 1] || null;
        } else settle(o, exitPrice(o, close()), o.lot);
        lines();
        paint();
      }).style.cssText = 'width:44px;min-height:44px';
    });
    lotButton.textContent = auto ? 'lot Auto Risk' : 'lot ' + lot.toFixed(2);
    spreadButton.textContent = 'spread ' + SPREADS[spread];
    waitButton.classList.toggle('on', waiting);
  };

  const pause = () => {
    clearInterval(timer);
    timer = null;
    playButton.textContent = '▶';
  };

  const next = () => {
    if (busy()) return;
    if (data.length - i < 50) extend();
    if (i >= data.length) {
      if (extending) return;
      pause();
      tell('หมดข้อมูลแล้ว');
      return;
    }
    const c = data[i++];
    clock = Math.max(clock, c.timestamp + stepOf(tf));
    kc.updateData(c);
    let changed = false;
    orders.slice().forEach(o => {
      let fresh = false;
      if (o.pending) {
        if (!(o.up ? c.high >= o.e : c.low <= o.e)) return;
        const fill = o.up ? Math.max(c.open, o.e) : Math.min(c.open, o.e);
        const shift = fill - o.e;
        o.e = fill;
        o.s += shift;
        o.t += shift;
        o.pending = false;
        o.te = c.timestamp;
        fresh = changed = true;
      }
      const ask = o.buy ? 0 : SPREADS[spread];
      const sl = o.buy ? c.low <= o.s : c.high + ask >= o.s;
      const tp = !fresh && (o.buy ? c.high >= o.t : c.low + ask <= o.t);
      if (sl) {
        const price = fresh ? o.s : o.buy ? Math.min(c.open, o.s) : Math.max(c.open + ask, o.s);
        note = '#' + o.id + ' ชน SL';
        settle(o, price, o.lot);
        changed = true;
      } else if (tp) {
        const price = o.buy ? Math.max(c.open, o.t) : Math.min(c.open + ask, o.t);
        note = '#' + o.id + ' ชน TP';
        settle(o, price, o.lot);
        changed = true;
      }
    });
    if (changed) lines();
    paint();
  };

  const trade = buy => {
    if (busy()) return;
    const d = buy ? 1 : -1;
    const a = atrOf(data.slice(0, i), i - 1) || 5;
    const e = waiting ? close() - d * a : close() + (buy ? SPREADS[spread] : 0);
    let size = lot;
    if (auto) {
      const risk = balance * (parseFloat(cfg.risk) || 1) / 100;
      size = Math.floor(risk / (2 * a * 100) * 100) / 100;
      if (size < 0.01) {
        tell('ทุนไม่พอสำหรับ 0.01 lot ตาม % เสี่ยง');
        return;
      }
    }
    const o = { id: ++serial, buy, e, s: e - d * 2 * a, t: e + d * 4 * a, lot: size, pending: waiting, up: e > close(), te: data[i - 1].timestamp };
    o.risk = Math.abs(o.e - o.s);
    orders.push(o);
    selected = o;
    waiting = false;
    lines();
    paint();
  };

  window.gReplayBalance = () => balance;

  window.gReplayOpen = p => {
    if (busy()) return;
    const market = close() + (p.buy ? SPREADS[spread] : 0);
    const pending = Math.abs(p.e - market) >= 0.5;
    const e = pending ? p.e : market;
    if (p.buy ? !(p.s < e && e < p.t) : !(p.t < e && e < p.s)) {
      tell('SL หรือ TP อยู่ผิดฝั่งของราคาเข้า');
      return;
    }
    const o = { id: ++serial, buy: p.buy, e, s: p.s, t: p.t, lot: p.lot, pending, up: e > close(), te: data[i - 1].timestamp };
    o.risk = Math.abs(o.e - o.s);
    orders.push(o);
    selected = o;
    lines();
    paint();
  };

  const closeAll = () => {
    live().forEach(o => settle(o, exitPrice(o, close()), o.lot));
    orders = [];
    selected = null;
    lines();
  };

  const report = save => {
    const wins = trades.filter(v => v > 0), losses = trades.filter(v => v <= 0);
    const sum = a => a.reduce((x, y) => x + y, 0);
    let peak = startBalance, equity = startBalance, drop = 0;
    trades.forEach(v => {
      equity += v;
      peak = Math.max(peak, equity);
      drop = Math.max(drop, peak - equity);
    });
    let past = [];
    try { past = JSON.parse(localStorage.gold_replay) || []; } catch (e) {}
    sheet('Session Summary', [
      ['Net P/L', money(sum(trades))],
      ['Closed Trades', String(trades.length)],
      ['Win rate', trades.length ? Math.round(wins.length / trades.length * 100) + '%' : '-'],
      ['Avg Win', wins.length ? money(sum(wins) / wins.length) : '-'],
      ['Avg Loss', losses.length ? money(sum(losses) / losses.length) : '-'],
      ['Profit factor', sum(losses) < 0 ? (sum(wins) / -sum(losses)).toFixed(2) : '-'],
      ['Max Drawdown', '$' + drop.toFixed(2)]
    ], past.length ? ['Previous: ' + past.slice(-5).map(money).join(' , ')] : [], [['Close', closeSheet]]);
    if (!save) return;
    try { localStorage.gold_replay = JSON.stringify([...past, sum(trades)].slice(-20)); } catch (e) {}
  };

  function stop() {
    if (!window.gReplay) return;
    pause();
    orders = [];
    selected = null;
    kc.removeOverlay({ groupId: 'replay' });
    window.gReplay = false;
    kc.removeOverlay({ groupId: 'rpcut' });
    window.gDrawSandbox(false);
    bar.hidden = true;
    picker(false);
    startPage.style.display = 'none';
    focus = null;
    redraw();
    document.querySelector('.price').style.display = '';
    info.hidden = true;
    loading = picking = false;
    token++;
    shown = '';
    zones();
  }

  const exit = () => {
    closeSheet();
    closeAll();
    stop();
    loadBars();
    if (trades.length) report(true);
    trades = [];
  };

  const jump = at => {
    pause();
    data = unique(data);
    i = Math.min(data.length, Math.max(1, at));
    clock = data[i - 1].timestamp + stepOf(tf);
    kc.applyNewData(data.slice(0, i), false);
    redraw();
    lines();
    paint();
  };

  const switchTf = async v => {
    if (v === tf) return;
    pause();
    cut(null);
    const mine = ++token, from = tf;
    loading = true;
    tell('กำลังโหลด...');
    const fresh = await fetchAt(v, clock);
    if (mine !== token || !window.gReplay) return;
    loading = false;
    let k = 0;
    while (k < fresh.length && fresh[k].timestamp + stepOf(v) <= clock) k++;
    if (k < 30 || fresh[fresh.length - 1].timestamp + 345600000 + stepOf(v) < clock) {
      tell('TF นี้ไม่มีข้อมูลช่วงเวลานี้');
      const tab = document.querySelector('[data-v="' + from + '"]');
      if (tab) tab.click();
      return;
    }
    const parts = unique(data.slice(0, i)).filter(x => fresh[k] && x.timestamp >= fresh[k].timestamp && x.timestamp < clock);
    if (parts.length) {
      fresh.splice(k, 0, {
        timestamp: fresh[k].timestamp, open: parts[0].open, close: parts[parts.length - 1].close,
        high: Math.max(...parts.map(x => x.high)), low: Math.min(...parts.map(x => x.low))
      });
      k++;
    }
    tf = v;
    data = fresh;
    i = k;
    kc.applyNewData(data.slice(0, i), false);
    redraw();
    lines();
    paint();
    tell('');
  };

  const goDate = async value => {
    const at = Date.parse(value + ':00+07:00');
    if (!at) {
      tell('เลือกวันเวลาก่อน');
      return false;
    }
    if (orders.length) {
      tell('ปิดไม้ก่อน');
      return false;
    }
    pause();
    const mine = ++token;
    loading = true;
    picking = false;
    tell('กำลังโหลด...');
    const fresh = await fetchAt(tf, at);
    if (mine !== token || !window.gReplay) return;
    loading = false;
    const k = fresh.filter(x => x.timestamp <= at).length;
    if (k < 30 || at - fresh[k - 1].timestamp > 345600000 + stepOf(tf)) {
      tell('ไม่มีข้อมูลช่วงนั้น');
      return false;
    }
    data = fresh;
    note = '';
    session = [];
    jump(k);
    tell('');
    return true;
  };

  const randomStart = async () => {
    picker(false);
    note = '';
    if (!SINCE[tf]) {
      jump(30 + Math.floor(Math.random() * Math.max(1, data.length - 90)));
      return;
    }
    const from = Date.parse(SINCE[tf] + 'T00:00:00+07:00') + 200 * stepOf(tf);
    const to = Date.now() - 500 * stepOf(tf);
    for (let n = 0; n < 5 && window.gReplay; n++) {
      const at = from + Math.random() * Math.max(0, to - from);
      if (await goDate(new Date(at + 25200000).toISOString().slice(0, 16))) return;
    }
  };

  const pick = () => {
    if (orders.length) {
      tell('ปิดไม้ก่อน');
      return;
    }
    if (loading) return;
    pause();
    data = unique(data);
    kc.applyNewData(data, false);
    kc.setBarSpace(8);
    redraw();
    picker(true);
  };

  let tap = null;
  $('chart').addEventListener('pointerdown', e => { tap = { x: e.clientX, y: e.clientY, t: Date.now() }; }, true);
  $('chart').addEventListener('pointerup', e => {
    if (!window.gReplay || !picking || !tap) return;
    if (Math.hypot(e.clientX - tap.x, e.clientY - tap.y) > 10 || Date.now() - tap.t > 600) return;
    const rect = kc.getDom('candle_pane', 'main').getBoundingClientRect();
    if (e.clientX > rect.right || e.clientY > rect.bottom) return;
    const found = kc.convertFromPixel([{ x: e.clientX - rect.left, y: e.clientY - rect.top }], { paneId: 'candle_pane' });
    const index = (Array.isArray(found) ? found[0] : found).dataIndex;
    if (index === undefined) return;
    cut(Math.max(29, Math.min(data.length - 1, index)));
    tell('แตะแท่งอื่นเพื่อเปลี่ยน หรือกด Start Here');
  }, true);

  const start = () => {
    stop();
    const all = kc ? kc.getDataList().slice() : [];
    if (all.length < 60) {
      tell('แท่งกราฟยังไม่พอ');
      return;
    }
    const right = kc.getVisibleRange ? kc.getVisibleRange().to : all.length;
    data = all;
    tf = view;
    loading = picking = false;
    token++;
    orders = [];
    trades = [];
    selected = null;
    serial = 0;
    waiting = false;
    session = [];
    note = '';
    focus = null;
    startBalance = balance = parseFloat(cfg.bal) || 1000;
    window.gReplay = true;
    window.gDrawSandbox(true);
    closeSheet();
    $('panel').hidden = true;
    $('menu').classList.remove('on');
    kc.removeOverlay({ groupId: 'zone' });
    document.querySelector('.price').style.display = 'none';
    info.hidden = false;
    bar.hidden = false;
    jump(right < all.length - 1 ? Math.max(30, right) : Math.max(30, all.length - 100));
  };

  const sellButton = button(rows[0], 'SELL', () => trade(false));
  button(rows[0], '−', () => { auto = false; lot = Math.max(0.01, Math.round((lot - 0.01) * 100) / 100); paint(); });
  const lotButton = button(rows[0], 'lot 0.01', () => { auto = !auto; paint(); });
  button(rows[0], '+', () => { auto = false; lot = Math.round((lot + 0.01) * 100) / 100; paint(); });
  const buyButton = button(rows[0], 'BUY', () => trade(true));
  sellButton.style.cssText = 'flex:2;background:#ef5350;color:#fff';
  buyButton.style.cssText = 'flex:2;background:#2f86ff;color:#fff';

  rows[0].classList.add('rp-trade');
  rows[1].classList.add('rp-ctl');
  bar.classList.add('rp-bar');
  rows[2].classList.add('rp-more');
  rows[3].classList.add('rp-more');
  button(rows[1], '◀', () => {
    if (orders.length || trades.length) {
      tell('มีไม้แล้ว ถอยไม่ได้');
      return;
    }
    if (loading) return;
    pause();
    tell('');
    jump(Math.max(30, i - 1));
  });
  const playButton = button(rows[1], '▶', () => {
    if (timer) {
      pause();
      return;
    }
    tell('');
    playButton.textContent = '⏸';
    timer = setInterval(next, SPEEDS[speed][0]);
  });
  button(rows[1], '+1', () => { pause(); tell(''); next(); });
  const speedButton = button(rows[1], '1x', () => {
    speed = (speed + 1) % SPEEDS.length;
    speedButton.textContent = SPEEDS[speed][1];
    if (timer) {
      pause();
      playButton.onclick();
    }
  });
  const moreButton = button(rows[1], 'More', () => {
    rows[2].hidden = rows[3].hidden = !rows[2].hidden;
    moreButton.classList.toggle('on', !rows[2].hidden);
  });
  button(rows[1], 'Exit', exit);

  const waitButton = button(rows[2], 'Pending', () => {
    waiting = !waiting;
    tell(waiting ? 'กด BUY หรือ SELL แล้วลากเส้นไปราคาที่ต้องการ' : '');
    paint();
  });
  button(rows[2], 'Break Even', () => {
    const o = selected;
    if (!o || o.pending) {
      tell('เลือกไม้ที่ถืออยู่ก่อน');
      return;
    }
    move(o, 's', o.e);
  });
  button(rows[2], 'Close All', () => { closeAll(); paint(); });
  const spreadButton = button(rows[3], 'spread 0.2', () => { spread = (spread + 1) % SPREADS.length; paint(); });
  button(rows[3], 'History', () => { pause(); openHistory(); });
  button(rows[3], 'Start Point', () => openStart());
  rows[2].hidden = rows[3].hidden = true;

  const banner = el('div', 'flex-shrink:0', bar);
  banner.className = 'seg';
  banner.hidden = true;

  const picker = on => {
    picking = on;
    cut(null);
    banner.hidden = !on;
    list.hidden = rows[0].hidden = rows[1].hidden = on;
    rows[2].hidden = rows[3].hidden = true;
    moreButton.classList.toggle('on', false);
    tell(on ? 'เลื่อนกราฟ แล้วแตะแท่งที่จะเริ่ม' : '');
  };
  button(banner, 'Cancel', () => {
    picker(false);
    jump(i);
  });

  klinecharts.registerOverlay({
    name: 'rpCut', totalStep: 2, needDefaultPointFigure: false, needDefaultXAxisFigure: false, needDefaultYAxisFigure: false,
    createPointFigures: ({ coordinates: c, bounding: b }) => {
      if (!c.length) return [];
      const x = c[0].x + 4;
      return [
        { type: 'rect', ignoreEvent: true, attrs: { x, y: 0, width: Math.max(0, b.width - x), height: b.height }, styles: { style: 'fill', color: 'rgba(16,16,16,.72)' } },
        { type: 'line', ignoreEvent: true, attrs: { coordinates: [{ x, y: 0 }, { x, y: b.height }] }, styles: { color: 'rgb(242,193,78)', size: 2 } }
      ];
    }
  });
  let chosen = null;
  const goButton = button(banner, 'Start Here', () => {
    const k = chosen;
    if (k === null) return;
    picker(false);
    note = '';
    session = [];
    jump(k + 1);
    tell('');
  });
  const cut = k => {
    chosen = k;
    goButton.disabled = k === null;
    goButton.style.opacity = k === null ? .4 : 1;
    kc.removeOverlay({ groupId: 'rpcut' });
    if (k !== null) kc.createOverlay({ name: 'rpCut', groupId: 'rpcut', lock: true, points: [{ timestamp: data[k].timestamp, value: data[k].close }] });
  };
  banner.classList.add('rp-go');

  const startPage = el('div', 'position:fixed;left:0;right:0;bottom:0;z-index:40;background:#1a1a1a;border-radius:16px 16px 0 0;padding:14px;display:none;flex-direction:column;gap:8px', document.body);
  const closeStart = () => { startPage.style.display = 'none'; };
  el('div', 'font-size:18px;font-weight:600', startPage).textContent = 'Replay Start Point';
  button(startPage, 'Pick on Chart', () => { closeStart(); pick(); });
  button(startPage, 'Random Date', () => { closeStart(); randomStart(); });
  el('div', 'font-size:13px;color:#a3a3a3', startPage).textContent = 'หรือระบุวันเวลา (เวลาไทย)';
  const dateInput = el('input', 'width:100%;min-height:48px;font-size:16px', startPage);
  dateInput.type = 'datetime-local';
  button(startPage, 'Go to Date', () => { closeStart(); goDate(dateInput.value); });
  button(startPage, 'Close', closeStart);
  const range = el('div', 'font-size:12px;color:#a3a3a3;text-align:center', startPage);

  const openStart = () => {
    if (orders.length) {
      tell('ปิดไม้ให้หมดก่อน');
      return;
    }
    if (loading) return;
    pause();
    range.textContent = SINCE[tf] ? 'TF นี้มีข้อมูลตั้งแต่ ' + SINCE[tf] : '';
    dateInput.min = SINCE[tf] ? SINCE[tf] + 'T00:00' : '';
    startPage.style.display = 'flex';
  };

  const page = el('div', 'position:fixed;inset:0;z-index:40;background:#101010;overflow:auto;padding:10px;display:none', document.body);

  const hidePage = () => { page.style.display = 'none'; };

  const stamp = t => new Date(t).toLocaleString('th-TH', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' });

  const openHistory = () => {
    page.textContent = '';
    page.style.display = 'block';
    const total = history.reduce((a, t) => a + t.pl, 0);
    el('div', 'font-size:18px;font-weight:600;margin-bottom:4px', page).textContent = 'Order History';
    el('div', 'color:#f2c14e;margin-bottom:8px', page).textContent = history.length + ' trades · Total ' + money(total) + (history.length ? ' · Win ' + Math.round(history.filter(t => t.pl > 0).length / history.length * 100) + '%' : '') + rText(history.map(t => t.r));
    const top = el('div', 'margin-bottom:8px', page);
    top.className = 'seg';
    button(top, 'Close', hidePage);
    if (window.gReplay) {
      button(top, 'Session Summary', () => { hidePage(); report(false); });
    } else {
      button(top, showAll ? 'Hide Arrows' : 'Show All', () => { showAll = !showAll; focus = null; marks(); hidePage(); });
    }
    button(top, 'Clear History', () => {
      if (!confirm('ลบประวัติทั้งหมด?')) return;
      history = [];
      session = [];
      focus = null;
      saveHistory();
      marks();
      openHistory();
    });
    history.slice().reverse().forEach(t => {
      const row = button(page, '', () => show(t));
      row.style.cssText = 'display:flex;justify-content:space-between;gap:8px;text-align:left;margin-bottom:4px;min-height:52px;font-size:13px';
      const left = el('span', 'white-space:pre-line', row);
      left.textContent = 'XAUUSD ' + (t.buy ? 'buy ' : 'sell ') + t.lot.toFixed(2) + '\n' + t.e.toFixed(2) + ' → ' + t.x.toFixed(2);
      const right = el('span', 'text-align:right;white-space:pre-line;color:' + (t.pl >= 0 ? BLUE : RED), row);
      right.textContent = money(t.pl) + '\n' + stamp(t.tx);
    });
  };

  const show = t => {
    hidePage();
    closeSheet();
    $('panel').hidden = true;
    $('menu').classList.remove('on');
    const go = () => {
      marks();
      kc.scrollToTimestamp(t.tx);
    };
    if (window.gReplay) {
      if (t.tx > data[i - 1].timestamp) {
        tell('จุดนี้อยู่หลังเวลาที่กำลังเล่น');
        return;
      }
      if (!session.includes(t)) session.push(t);
      go();
      return;
    }
    focus = t;
    const tab = document.querySelector('[data-v="' + t.tf + '"]');
    if (tab && view !== t.tf) tab.click();
    setTimeout(go, 1200);
  };

  const baseRedraw = redraw;
  redraw = () => {
    baseRedraw();
    marks();
  };

  const historyButton = document.createElement('button');
  historyButton.textContent = 'Order History';
  historyButton.onclick = openHistory;
  $('levelsbtn').after(historyButton);

  const entry = document.createElement('button');
  entry.textContent = 'Replay';
  entry.onclick = start;
  $('levelsbtn').after(entry);

  document.querySelectorAll('[data-v]').forEach(t => t.addEventListener('click', () => {
    if (window.gReplay) switchTf(t.dataset.v);
  }, true));
  $('mode').addEventListener('click', () => {
    if (!window.gReplay) return;
    closeAll();
    stop();
    trades = [];
  }, true);
})();

(()=>{
 const box=$("tbox"),grid=$("dgrid");document.body.append(box);
 const I={waveABCD:"M3 19l6-10 5 5 7-10",waveHarm:"M2 18l5-12 4 8 5-9 6 13M2 18h20",waveGartley:"M2 19l5-13 4 8 4-6 7 8",waveBat:"M2 19l5-13 4 6 4-4 7 9",waveButterfly:"M2 15l5-10 4 8 4-6 7 14",waveCrab:"M2 14l5-10 4 6 4-5 7 16",waveCypher:"M2 18l5-9 4 5 5-11 6 11",horizontalStraightLine:"M2 12h20",hray:"M5 12h17M5 10v4",segment:"M5 19L19 5",rayLine:"M4 20L22 2M9 15v.1",priceChannelLine:"M3 15L15 3M9 21L21 9",
  fibonacciLine:"M4 5h16M4 10h16M4 14h16M4 19h16",fibExt:"M4 9l6-5M4 13h16M4 17h16M4 21h16",elliott:"M2 19l5-8 4 4 5-10 6 6",waveABC:"M3 6l6 12 5-8 7 10",
  waveWXY:"M3 7l6 10 6-7 6 9",ewAB:"M3 4l8 14M11 9h10M11 13h10",ewABC:"M2 5l6 13 6-8M14 15h8M14 19h8",neoA:"M3 20L11 4M11 4l5 9M16 13h5",neoAB:"M3 4l8 14M11 9h10M11 13h10",neoABC:"M2 5l6 13 6-8M14 15h8M14 19h8",waveWXYXZ:"M2 6l4 9 4-5 4 8 3-4 5 6",wavePImpulse:"M2 19l5-8 4 4 5-10 6 6",wavePABC:"M3 6l6 12 5-8 7 10",wavePTri:"M2 4l5 16 5-13 4 10 4-6 2 3",waveDiagL:"M3 20l5-11 2 6 5-9 1 5 5-7",waveDiagE:"M3 20l5-13 2 8 5-9 1 5 4-5",waveDiametric:"M2 14l3-5 3 7 3-12 3 15 3-11 3 8 2-4",waveSymmetrical:"M2 15l2-7 3 9 2-9 3 9 2-9 3 9 2-9 3 7",waveABCDE:"M2 4l5 16 5-13 4 10 4-6 2 3",path:"M3 18l6-7 5 4 7-10M15 5h6v6",
  rect:"M4 6h16v12H4z",circle:"M12 3a9 9 0 100 18 9 9 0 100-18M12 12v.1",ruler:"M4 4h16v16H4zM12 17V7M9 10l3-3 3 3",longPos:"M4 4h16v16H4zM4 15h16M12 12V7M9 10l3-3 3 3",shortPos:"M4 4h16v16H4zM4 9h16M12 12v5M9 14l3 3 3-3",note:"M5 5h14M12 5v14",
  stop:"M3 17h18M12 4v9M8 9l4 4 4-4",tp:"M3 19h18M12 15V4M8 8l4-4 4 4",sr:"M3 7h18M3 17h18",zone:"M3 8h18v8H3z"};
 let fav=["horizontalStraightLine","segment","fibonacciLine","elliott","rect"],tab="fav";
 try{fav=JSON.parse(localStorage.gold_drawfav)||fav}catch(e){}
 const cards=[...grid.querySelectorAll("button")],subs=[...grid.querySelectorAll(".dsub")],key=b=>b.dataset.key||b.dataset.tool||b.dataset.role;
 const show=()=>{const st=box.querySelector(".dstyle");st.hidden=!["style","fib","wave"].includes(tab);[...st.children].forEach(n=>n.hidden=!(n.id==="dpreset"?tab==="fib":n.id==="ddeg"?tab==="wave":n.id==="dapply"?tab==="style"||tab==="fib":tab==="style"));cards.forEach(b=>{const on=fav.includes(key(b));b.hidden=tab==="fav"?!on:b.dataset.cat!==tab;b.querySelector("i").textContent=on?"★":""});subs.forEach(s=>s.hidden=tab!==s.dataset.sub);let run=[];const flush=()=>{if(run.length%2)run[run.length-1].classList.add("wide");run=[]};[...grid.children].forEach(n=>{n.classList.remove("wide");if(n.hidden)return;if(n.tagName==="BUTTON")run.push(n);else flush()});flush();
  box.querySelectorAll("[data-tab]").forEach(t=>t.classList.toggle("sel",t.dataset.tab===tab))};
 let held=false,timer=0;
 const drop=()=>clearTimeout(timer);
 ["pointerup","pointercancel","pointerleave"].forEach(n=>cards.forEach(b=>b.addEventListener(n,drop)));
 grid.addEventListener("scroll",drop);box.addEventListener("scroll",drop);
 grid.addEventListener("click",e=>{if(held){held=false;e.stopPropagation()}},true);
 grid.addEventListener("contextmenu",e=>e.preventDefault());
 cards.forEach(b=>{
  b.addEventListener("pointerdown",()=>{held=false;drop();timer=setTimeout(()=>{held=true;const k=key(b);fav=fav.includes(k)?fav.filter(x=>x!==k):[...fav,k];try{localStorage.gold_drawfav=JSON.stringify(fav)}catch(x){}show()},550)});
  b.insertAdjacentHTML("afterbegin",'<i></i><svg viewBox="0 0 24 24"><path d="'+I[b.dataset.tool||b.dataset.role]+'"/></svg>');
 });
 box.querySelectorAll("[data-tab]").forEach(t=>t.onclick=()=>{tab=t.dataset.tab;show()});
 $("dclose").onclick=()=>$("tmain").click();
 $("dapply").onclick=()=>window.gDrawStyle&&window.gDrawStyle();
 show();
})();

