/* 磐石量化 · 动效引擎 */
(function () {
  'use strict';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. 英雄区画布：烛光行情线 ---------- */
  function heroCanvas() {
    var cv = document.getElementById('heroCanvas');
    if (!cv || reduced) return;
    if (window.innerWidth < 900) { cv.remove(); return; }
    var ctx = cv.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W, H, candles = [], t = 0, raf;

    function resize() {
      var r = cv.parentElement.getBoundingClientRect();
      W = r.width; H = r.height;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build();
    }
    function build() {
      candles = [];
      var n = Math.ceil(W / 26) + 2, price = 50;
      for (var i = 0; i < n; i++) {
        var o = price, c = o + (Math.sin(i * 0.7) * 1.6) + (rnd(i) - 0.5) * 4;
        candles.push({ o: o, c: c, h: Math.max(o, c) + rnd(i + 9) * 2.2, l: Math.min(o, c) - rnd(i + 5) * 2.2 });
        price = c;
      }
    }
    function rnd(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      /* 淡网格 */
      ctx.strokeStyle = 'rgba(11,11,11,0.05)';
      ctx.lineWidth = 1;
      for (var gx = 0.5; gx < W; gx += 90) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke(); }
      /* 价格区间映射（以全部蜡烛的 max/min 为域） */
      var min = Infinity, max = -Infinity;
      candles.forEach(function (k) { min = Math.min(min, k.l); max = Math.max(max, k.h); });
      var pad = (max - min) * 0.15 + 1; min -= pad; max += pad;
      function Y(v) { return H - ((v - min) / (max - min)) * H; }
      /* 推进：周期性重排，形成无尽行情 */
      t += 0.012;
      if (t >= 1) {
        t = 0;
        candles.shift();
        var last = candles[candles.length - 1].c;
        var nc = last + (Math.random() - 0.5) * 4;
        candles.push({ o: last, c: nc, h: Math.max(last, nc) + Math.random() * 2.2, l: Math.min(last, nc) - Math.random() * 2.2 });
      }
      var cw = 26, shift = t * cw;
      /* 蜡烛 */
      candles.forEach(function (k, i) {
        var x = i * cw - shift + cw / 2;
        if (x < -cw || x > W + cw) return;
        var up = k.c >= k.o;
        ctx.strokeStyle = up ? 'rgba(11,11,11,0.28)' : 'rgba(138,109,20,0.4)';
        ctx.beginPath(); ctx.moveTo(x, Y(k.h)); ctx.lineTo(x, Y(k.l)); ctx.stroke();
        ctx.fillStyle = up ? 'rgba(11,11,11,0.16)' : 'rgba(138,109,20,0.28)';
        var top = Y(Math.max(k.o, k.c)), hgt = Math.max(2, Math.abs(Y(k.o) - Y(k.c)));
        ctx.fillRect(x - 6, top, 12, hgt);
      });
      /* 金色收盘折线（描边动画式微光） */
      ctx.beginPath();
      candles.forEach(function (k, i) {
        var x = i * cw - shift + cw / 2;
        var y = Y(k.c);
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      });
      ctx.strokeStyle = 'rgba(201,162,39,0.85)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      /* 末端光点脉动 */
      var lastK = candles[candles.length - 1];
      var lx = (candles.length - 1) * cw - shift + cw / 2, ly = Y(lastK.c);
      var pulse = 3 + Math.sin(Date.now() / 300) * 1.6;
      ctx.beginPath(); ctx.arc(lx, ly, pulse + 4, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(201,162,39,0.18)'; ctx.fill();
      ctx.beginPath(); ctx.arc(lx, ly, 2.6, 0, Math.PI * 2);
      ctx.fillStyle = '#c9a227'; ctx.fill();
      raf = requestAnimationFrame(draw);
    }
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) cancelAnimationFrame(raf); else raf = requestAnimationFrame(draw);
    });
    window.addEventListener('resize', resize);
    resize(); draw();
  }

  /* ---------- 2. 滚动显现 + 同组错峰 ---------- */
  function reveals() {
    var groups = ['.ledger-row', '.spec-item', '.method-cell', '.post-row', '.dl-row', '.fit-cell', 'details.faq', '.check-list li', '.stat', '.version-card'];
    var set = new Set();
    groups.forEach(function (g) {
      document.querySelectorAll(g).forEach(function (el, i) {
        el.classList.add('rv');
        el.style.setProperty('--d', (Math.min(i, 6) * 0.07) + 's');
        set.add(el);
      });
    });
    document.querySelectorAll('section.sec, section.sec-tight').forEach(function (s) {
      if (s.querySelector('.rv')) return; /* 已由子元素覆盖 */
      s.classList.add('rv'); set.add(s);
    });
    if (reduced) { set.forEach(function (el) { el.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    set.forEach(function (el) { io.observe(el); });
  }

  /* ---------- 3. 数字滚动 ---------- */
  function counters() {
    document.querySelectorAll('[data-count]').forEach(function (el) {
      var target = parseFloat(el.getAttribute('data-count'));
      var fmt = el.getAttribute('data-fmt') || '0';
      if (reduced) { el.firstChild.nodeValue = fmtNum(target, fmt); return; }
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          io.unobserve(el);
          var t0 = null, dur = 1400;
          function step(ts) {
            if (!t0) t0 = ts;
            var p = Math.min((ts - t0) / dur, 1);
            var v = target * (1 - Math.pow(1 - p, 3));
            el.firstChild.nodeValue = fmtNum(Math.round(v), fmt);
            if (p < 1) requestAnimationFrame(step);
          }
          requestAnimationFrame(step);
        });
      }, { threshold: 0.4 });
      io.observe(el);
    });
    function fmtNum(v, f) { return f === '2' ? ('0' + v).slice(-2) : String(v); }
  }

  /* ---------- 4. FAQ 丝滑开合 ---------- */
  function faq() {
    document.querySelectorAll('details.faq').forEach(function (d) {
      var sum = d.querySelector('summary'), ans = d.querySelector('.ans');
      var pm = sum.querySelector('.pm');
      sum.addEventListener('click', function (ev) {
        ev.preventDefault();
        if (reduced) { d.open = !d.open; pm.textContent = d.open ? '–' : '+'; return; }
        if (d.open) {
          var h = ans.offsetHeight;
          var anim = ans.animate([{ height: h + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 260, easing: 'ease-in' });
          anim.onfinish = function () { d.open = false; pm.textContent = '+'; };
        } else {
          d.open = true; pm.textContent = '–';
          var h2 = ans.offsetHeight;
          ans.animate([{ height: '0px', opacity: 0 }, { height: h2 + 'px', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.19,1,.22,1)' });
        }
      });
    });
  }

  /* ---------- 5. 行情条：真实价格 + 时钟 ---------- */
  var SYM_SOURCES = {
    XAU:  { kind: 'gold', label: 'XAUUSD', dec: 2 },
    XAG:  { kind: 'gold', label: 'XAGUSD', dec: 3 },
    EURUSD: { kind: 'fx', via: 'EUR', dec: 4 },
    GBPUSD: { kind: 'fx', via: 'GBP', dec: 4 },
    USDJPY: { kind: 'fx', via: 'JPY', dec: 2 },
    BTC:  { kind: 'bin', pair: 'BTCUSDT', dec: 1 },
    ETH:  { kind: 'bin', pair: 'ETHUSDT', dec: 2 },
    SOL:  { kind: 'bin', pair: 'SOLUSDT', dec: 2 },
  };
  var basePrices = {};

  function fmtPx(v, dec) {
    return v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  }
  function paint(sym, price, chgPct) {
    document.querySelectorAll('.ticker-inner span[data-sym="' + sym + '"]').forEach(function (sp) {
      var dec = parseInt(sp.getAttribute('data-dec'), 10) || 2;
      var b = sp.querySelector('b'), i = sp.querySelector('i');
      if (b) b.textContent = fmtPx(price, dec);
      if (i) {
        if (chgPct === null || chgPct === undefined) { i.textContent = ''; return; }
        var up = chgPct >= 0;
        i.textContent = (up ? '+' : '') + chgPct.toFixed(2) + '%';
        i.className = up ? 'up' : 'dn';
        i.style.fontStyle = 'normal';
      }
    });
  }
  function setMode(live) {
    var m = document.getElementById('tickMode');
    if (!m) return;
    m.textContent = live ? 'LIVE · Live market' : 'DEMO · Sample market';
  }
  function jget(url, timeout) {
    return new Promise(function (res, rej) {
      var ctl = ('AbortController' in window) ? new AbortController() : null;
      var to = setTimeout(function () { if (ctl) ctl.abort(); rej(new Error('timeout')); }, timeout || 8000);
      fetch(url, ctl ? { signal: ctl.signal } : {}).then(function (r) {
        if (!r.ok) throw new Error('http ' + r.status);
        return r.json();
      }).then(function (d) { clearTimeout(to); res(d); }).catch(function (e) { clearTimeout(to); rej(e); });
    });
  }

  function loadQuotes() {
    var jobs = [];
    /* 贵金属：gold-api.com（免密钥，CORS 开放） */
    ['XAU', 'XAG'].forEach(function (sym) {
      jobs.push(jget('https://api.gold-api.com/price/' + sym).then(function (d) {
        return { sym: sym, price: d.price };
      }));
    });
    /* 外汇：open.er-api.com 以 USD 为基准的免费汇率 */
    jobs.push(jget('https://open.er-api.com/v6/latest/USD').then(function (d) {
      var out = [];
      var r = d.rates || {};
      if (r.EUR) out.push({ sym: 'EURUSD', price: 1 / r.EUR });
      if (r.GBP) out.push({ sym: 'GBPUSD', price: 1 / r.GBP });
      if (r.JPY) out.push({ sym: 'USDJPY', price: r.JPY });
      return out;
    }).then(function (arr) { return Promise.all(arr.map(function (o) { return o; })); }));
    /* 加密货币：Binance 24h 行情（含涨跌幅） */
    jobs.push(jget('https://api.binance.com/api/v3/ticker/24hr?symbols=' + encodeURIComponent('["BTCUSDT","ETHUSDT","SOLUSDT"]')).then(function (arr) {
      var map = { BTCUSDT: 'BTC', ETHUSDT: 'ETH', SOLUSDT: 'SOL' };
      return arr.map(function (d) {
        return { sym: map[d.symbol], price: parseFloat(d.lastPrice), chg: parseFloat(d.priceChangePercent) };
      });
    }));
    return Promise.allSettled(jobs).then(function (rs) {
      var flat = [];
      rs.forEach(function (r) {
        if (r.status !== 'fulfilled') return;
        var v = r.value;
        if (Array.isArray(v)) v.forEach(function (x) { if (Array.isArray(x)) x.forEach(function (y) { flat.push(y); }); else flat.push(x); });
        else flat.push(v);
      });
      return flat;
    });
  }

  var liveTimer = null;
  function tickLive() {
    loadQuotes().then(function (rows) {
      var ok = 0;
      rows.forEach(function (o) {
        if (!o || !o.sym || !isFinite(o.price)) return;
        ok++;
        var chg = (o.chg !== undefined) ? o.chg : null;
        if (chg === null) {
          if (basePrices[o.sym] === undefined) { basePrices[o.sym] = o.price; chg = 0; }
          else chg = (o.price - basePrices[o.sym]) / basePrices[o.sym] * 100;
        } else if (basePrices[o.sym] === undefined) basePrices[o.sym] = o.price;
        paint(o.sym, o.price, chg);
      });
      setMode(ok >= 5);
    }).catch(function () { setMode(false); });
  }

  function clock() {
    var el = document.getElementById('tickClock');
    if (!el) return;
    function tick() {
      var d = new Date();
      function p(n) { return (n < 10 ? '0' : '') + n; }
      el.textContent = d.getFullYear() + '.' + p(d.getMonth() + 1) + '.' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds()) + ' CST';
    }
    tick(); setInterval(tick, 1000);
  }

  document.addEventListener('DOMContentLoaded', function () {
    heroCanvas(); reveals(); counters(); faq(); clock();
    tickLive(); liveTimer = setInterval(tickLive, 30000);
  });
})();
