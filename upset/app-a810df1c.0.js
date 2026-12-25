/* Runs before anything else on the page.
   1. Shown inside somebody else's page: nothing opens there, because a page laid over the app could steal taps.
   2. One of the app's files does not arrive: say so instead of waiting forever. */
(function () {
  var d = document, own = location.origin + location.pathname, root = d.documentElement;
  function say(where, title, text, label, act) {
    var s = d.createElement('section'), p = d.createElement('p'), q = d.createElement('p'), b = d.createElement(act ? 'button' : 'a');
    s.className = 'sec card'; p.className = 'lab'; p.textContent = title; q.className = 'empty-t'; q.textContent = text; b.className = 'btn'; b.textContent = label;
    if (act) b.addEventListener('click', act); else { b.href = own; b.target = '_top'; b.style.textDecoration = 'none'; }
    s.appendChild(p); s.appendChild(q); s.appendChild(b); where.textContent = ''; where.appendChild(s);
  }
  function whenRead(f) { if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', f); else f(); }
  if (window.top !== window.self && !window.claude) {
    window.upFramed = true; root.style.display = 'none';          // start() in the app gives up when it sees this
    whenRead(function () {
      var m = d.createElement('main'); m.className = 'wrap'; m.style.paddingTop = '24px'; say(m, '다른 사이트 안에서는 열 수 없어요', '안전하게 쓰려면 UPSET 주소에서 바로 열어 주세요.', 'UPSET 열기');
      d.body.textContent = ''; d.body.appendChild(m); root.style.display = '';
    });
    return;
  }
  var said = false;
  window.addEventListener('error', function (e) {
    var t = e.target; if (said || !t || t.tagName !== 'SCRIPT') return; said = true;
    whenRead(function () { var m = d.getElementById('main'); if (m) say(m, '화면을 불러오지 못했어요', '인터넷 연결을 확인하고 다시 열어 주세요. 저장된 기록은 그대로예요.', '다시 열기', function () { location.reload(); }); });
  }, true);
})();
