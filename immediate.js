/* 無人簽收 UNCLAIMED — 立刻寄出頁面動態
   所有時間參數集中於此；即使本檔失敗，內容仍完整顯示。 */
(function () {
  'use strict';
  var T = { boot: 1000, gap: 380, stampDelay: 500, tlGap: 420 };

  var root = document.documentElement;
  var boot = document.getElementById('boot');
  var items = [].slice.call(document.querySelectorAll('.rv'));
  var stamp = document.getElementById('stamp');
  var steps = [].slice.call(document.querySelectorAll('#tl li'));
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function showAll() {
    if (boot) boot.classList.add('done');
    items.forEach(function (e) { e.classList.add('in'); });
    steps.forEach(function (e) { e.classList.add('on'); });
    if (stamp) stamp.classList.add('hit');
  }

  // 保險：超過 6 秒一律顯示全部
  var safety = setTimeout(showAll, 6000);

  function run() {
    if (reduce) { clearTimeout(safety); return showAll(); }
    setTimeout(function () {
      boot.classList.add('done');
      items.forEach(function (el, i) {
        setTimeout(function () { el.classList.add('in'); }, i * T.gap);
        if (el === stamp || el.contains(stamp)) {
          setTimeout(function () { stamp.classList.add('hit'); }, i * T.gap + T.stampDelay);
        }
      });
      // 時間軸：捲動到可視範圍後依序亮起，停在最後一步
      var tl = document.getElementById('tl');
      var started = false;
      function light() {
        if (started) return; started = true;
        steps.forEach(function (s, i) {
          setTimeout(function () { s.classList.add('on'); }, i * T.tlGap);
        });
        clearTimeout(safety);
      }
      if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (en) {
          if (en[0].isIntersecting) { io.disconnect(); setTimeout(light, 300); }
        }, { threshold: .6 });
        setTimeout(function () { io.observe(tl); }, items.length * T.gap * 0.5);
      } else { setTimeout(light, items.length * T.gap); }
      // 若尚未捲動，時間軸最終仍會亮起（長時間後備）
      setTimeout(light, 9000);
    }, T.boot);
  }

  try { run(); } catch (e) { showAll(); }
})();

/* =====================================================================
 * 保存寄件收據（Canvas 產生 PNG，無外部函式庫、無外部連線）
 * 版型沿用「延後寄出」頁面；不顯示任何日期。
 * ===================================================================== */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var FILE = 'UNCLAIMED_2026_Immediate_Dispatch.png';
  var DOC_ID = 'UC-2026-IMMEDIATE';
  var busy = false, lastFocus = null, blobUrl = null;

  /* 文字內容：與網頁一致，需修改請同步調整 index.html */
  var ROWS = [['受理單位', '第零號轉運所'], ['貨件類型', '情感申報貨件'], ['處理方式', '立刻寄出'], ['寄件人', '收據持有人'],
              ['目的地', '未指定'], ['目前狀態', '已離開本站'], ['後續處理', '不再追蹤']];
  var STEPS = [['申報完成', 'DECLARATION RECEIVED'], ['貨件受理', 'PACKAGE ACCEPTED'],
               ['寄件確認', 'DISPATCH CONFIRMED'], ['離開本站', 'DEPARTED']];
  var NOTE = ['有些東西寄出去，', '並不是因為已經不重要了。', '', '只是從今天起，', '不必再由你負責保管。', '',
              '至於它最後會去哪裡，', '本站不再追蹤。'];

  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function allText() {
    var t = '第零號轉運所貨件處理系統已完成寄件本件貨物已離開本站。已寄出收據持有人情感申報貨件立刻寄出未指定後續不再追蹤受理單位類型處理方式寄件人目的地目前狀態附註2026《無人簽收》';
    ROWS.forEach(function (r) { t += r[0] + r[1]; });
    STEPS.forEach(function (s) { t += s[0]; });
    return t + NOTE.join('');
  }
  function loadFonts() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    var t = allText();
    return Promise.race([
      Promise.all([
        document.fonts.load('700 76px "Noto Serif TC"', t), document.fonts.load('600 28px "Noto Serif TC"', t),
        document.fonts.load('400 26px "Noto Serif TC"', t)
      ]), wait(2500)
    ]).catch(function () {});
  }

  function drawReceipt() {
    var W = 1080, H = 2660, S = 2;
    var c = document.createElement('canvas'); c.width = W * S; c.height = H * S;
    var g = c.getContext('2d'); g.scale(S, S);
    var cs = getComputedStyle(document.documentElement);
    var v = function (n) { return cs.getPropertyValue(n).trim(); };
    var SERIF = v('--f-serif'), MONO = v('--f-mono'), INK = v('--ink'), SOFT = v('--muted'),
        LAB = v('--accent'), STP = v('--stamp'), LINE = v('--line');
    var LS = g.letterSpacing !== undefined;
    function ls(px) { if (LS) g.letterSpacing = px + 'px'; }

    g.fillStyle = v('--bg'); g.fillRect(0, 0, W, H);
    g.fillStyle = v('--paper'); g.fillRect(60, 60, W - 120, H - 120);
    g.strokeStyle = LINE; g.lineWidth = 2; g.strokeRect(60, 60, W - 120, H - 120);
    var X = 120, R = W - 120, y = 150;
    g.textBaseline = 'alphabetic'; g.textAlign = 'left';
    function lab(t, yy, col) { g.fillStyle = col || LAB; g.font = '500 22px ' + MONO; ls(5); g.fillText(t, X, yy); ls(0); }
    function rule(yy, w) { g.fillStyle = LINE; g.fillRect(X, yy, R - X, w || 2); }

    // 系統識別
    lab('NPC project', y); lab('UNCLAIMED 2026', y + 34);
    g.fillStyle = INK; g.font = '700 76px ' + SERIF; ls(10); g.fillText('第零號轉運所', X, y + 140); ls(0);
    g.font = '500 26px ' + SERIF; ls(4); g.fillText('貨件處理系統', X, y + 195); ls(0);
    lab('DELIVERY MANAGEMENT SYSTEM', y + 232, SOFT);
    y += 290; rule(y); y += 70;

    // 貨件狀態
    lab('DISPATCH COMPLETED', y, STP);
    g.fillStyle = INK; g.font = '700 84px ' + SERIF; ls(6); g.fillText('已完成寄件', X, y + 100); ls(0);
    g.font = '500 28px ' + SERIF; g.fillText('本件貨物已離開本站。', X, y + 160);
    g.save(); g.translate(R - 105, y + 100); g.rotate(-0.16);
    g.strokeStyle = STP; g.fillStyle = STP; g.lineWidth = 4;
    g.beginPath(); g.arc(0, 0, 100, 0, 7); g.stroke();
    g.lineWidth = 1.5; g.beginPath(); g.arc(0, 0, 86, 0, 7); g.stroke();
    g.textAlign = 'center'; g.font = '700 42px ' + SERIF; g.fillText('已寄出', 0, 8);
    g.font = '500 16px ' + MONO; g.fillText('DISPATCHED', 0, 36); g.restore();
    g.textAlign = 'left';
    y += 230; rule(y); y += 60;

    // 數位寄件收據
    lab('DISPATCH RECEIPT', y); y += 24; g.fillStyle = INK; g.fillRect(X, y, R - X, 2);
    ROWS.forEach(function (r) {
      y += 62; g.fillStyle = SOFT; g.font = '24px ' + SERIF; g.fillText(r[0], X, y);
      g.fillStyle = INK; g.textAlign = 'right'; g.font = '600 28px ' + SERIF; g.fillText(r[1], R, y); g.textAlign = 'left';
      g.fillStyle = LINE; g.fillRect(X, y + 20, R - X, 1.5);
    });

    // 貨件處理紀錄（時間軸）
    y += 90; lab('PROCESSING HISTORY', y); y += 20;
    var top = y + 46, cx = X + 8;
    g.fillStyle = INK; g.fillRect(cx - 0.5, top, 1.5, (STEPS.length - 1) * 100);
    STEPS.forEach(function (s, i) {
      var ty = y + 56, dy = top + i * 100;
      g.fillStyle = INK; g.beginPath(); g.arc(cx, dy, 8, 0, 7); g.fill();
      if (i === STEPS.length - 1) { g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.arc(cx, dy, 14, 0, 7); g.stroke(); }
      g.fillStyle = INK; g.font = '600 32px ' + SERIF; ls(4); g.fillText(s[0], X + 50, ty); ls(0);
      g.fillStyle = SOFT; g.font = '500 20px ' + MONO; ls(3); g.fillText(s[1], X + 50, ty + 32); ls(0);
      y += 100;
    });

    // 寄件附註
    y += 30; rule(y); y += 70; lab('DISPATCH NOTE', y); y += 20;
    g.fillStyle = INK; g.font = '26px ' + SERIF; ls(2);
    NOTE.forEach(function (l) { y += l ? 48 : 22; if (l) g.fillText(l, X, y); });
    ls(0);

    // 收據識別元素
    y += 70; rule(y); y += 40;
    var bx = X; g.fillStyle = INK;
    for (var i = 0; i < DOC_ID.length * 3; i++) {
      var w = 2 * (1 + ((DOC_ID.charCodeAt(i % DOC_ID.length) + i * 7) % 3));
      if (i % 2 === 0) g.fillRect(bx, y, w, 44); bx += w + 2;
    }
    g.fillStyle = SOFT; g.font = '500 18px ' + MONO; ls(2); g.fillText('DOC NO.  ' + DOC_ID, X, y + 78); ls(0);
    g.font = '16px ' + SERIF; g.fillText('此為本類寄件共用之文件識別碼，非個人貨件編號。', X, y + 108);
    g.textAlign = 'center'; g.fillStyle = INK; g.font = '600 24px ' + SERIF; g.fillText('2026《無人簽收 UNCLAIMED》', W / 2, y + 170);
    g.fillStyle = LAB; g.font = '500 18px ' + MONO; ls(4); g.fillText('END OF RECORD', W / 2, y + 206); ls(0);
    return c;
  }

  /* ---- 預覽視窗 ---- */
  function openPreview(url) {
    var ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    $('pv-img').src = url; $('pv-dl').href = url; $('pv-dl').download = FILE;
    $('pv-dl').hidden = ios;
    $('preview').hidden = false; $('pv-close').focus();
  }
  function closePreview() {
    $('preview').hidden = true; if (lastFocus) lastFocus.focus();
    if (blobUrl) { URL.revokeObjectURL(blobUrl); blobUrl = null; }
  }
  document.addEventListener('keydown', function (e) {
    if ($('preview').hidden) return;
    if (e.key === 'Escape') return closePreview();
    if (e.key === 'Tab') {
      var f = $('preview').querySelectorAll('button:not([disabled]),a[href]:not([hidden])');
      if (!f.length) return;
      var a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });

  function toUrl(c) {
    return new Promise(function (res, rej) {
      if (c.toBlob) c.toBlob(function (b) {
        if (b) { blobUrl = URL.createObjectURL(b); res(blobUrl); }
        else { try { res(c.toDataURL('image/png')); } catch (e) { rej(e); } }
      }, 'image/png');
      else { try { res(c.toDataURL('image/png')); } catch (e) { rej(e); } }
    });
  }

  function saveReceipt() {
    if (busy) return;                       // 避免重複點擊
    busy = true; lastFocus = document.activeElement;
    var btn = $('btn-save'); btn.disabled = true; $('save-err').hidden = true; $('proc').hidden = false;
    Promise.all([loadFonts(), wait(600)])
      .then(function () { return toUrl(drawReceipt()); })
      .then(function (url) { $('proc').hidden = true; openPreview(url); })
      .catch(function () { $('proc').hidden = true; $('save-err').hidden = false; })
      .then(function () { busy = false; btn.disabled = false; });
  }

  var b = $('btn-save'); if (!b) return;
  b.addEventListener('click', saveReceipt);
  $('pv-close').addEventListener('click', closePreview);
  $('preview').addEventListener('click', function (e) { if (e.target === this) closePreview(); });
})();
