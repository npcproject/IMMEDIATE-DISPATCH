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
