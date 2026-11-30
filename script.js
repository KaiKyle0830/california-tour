// 美西加州雙城八日遊：縮圖換主圖、黏頂導覽亮起、D1–D8 跳轉、鍵盤快捷鍵
(function () {
  // 1. 縮圖點一下換主圖
  var main = document.getElementById('mainImg');
  var cap = document.getElementById('mainCap');
  var thumbs = document.querySelectorAll('.thumbs button');
  thumbs.forEach(function (btn) {
    btn.addEventListener('click', function () {
      main.src = btn.getAttribute('data-src');
      main.alt = btn.getAttribute('aria-label');
      main.parentElement.classList.remove('missing');
      cap.textContent = btn.getAttribute('data-cap');
      thumbs.forEach(function (b) { b.classList.toggle('on', b === btn); });
    });
  });

  // 2. 捲動時段落導覽與 D1–D8 跟著亮起
  var tabLinks = document.querySelectorAll('.tabs .row1 a');
  var dayLinks = document.querySelectorAll('.dayjump a');
  var sectionIds = ['intro', 'itinerary', 'fees', 'notes', 'contract', 'sources'];
  var dayIds = ['day1', 'day2', 'day3', 'day4', 'day5', 'day6', 'day7', 'day8'];
  var tabs = document.querySelector('.tabs');

  function lastAbove(ids, line) {
    var current = null;
    ids.forEach(function (id) {
      var el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top < line) current = id;
    });
    return current;
  }

  if (tabs && 'ResizeObserver' in window) {
    new ResizeObserver(function () {
      document.documentElement.style.setProperty('--anchor-offset', (tabs.offsetHeight + 16) + 'px');
      onScroll();
    }).observe(tabs);
  }

  function onScroll() {
    var line = (tabs ? tabs.offsetHeight : 100) + 30;
    var sec = lastAbove(sectionIds, line) || sectionIds[0];
    tabLinks.forEach(function (a) {
      a.classList.toggle('on', a.getAttribute('href') === '#' + sec);
    });
    var day = sec === 'itinerary' ? lastAbove(dayIds, line) : null;
    dayLinks.forEach(function (a) {
      a.classList.toggle('on', day !== null && a.getAttribute('href') === '#' + day);
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  // 3. 從導覽連結或網址片段跳轉時，展開目的段落
  function openSection(hash) {
    var section = document.getElementById(hash.slice(1));
    var disclosure = section && section.querySelector(':scope > .panel-disclosure');
    if (!disclosure || disclosure.open) return;
    disclosure.open = true;
    return section;
  }

  function openHashSection() {
    var section = openSection(window.location.hash);
    if (section) section.scrollIntoView();
  }

  document.querySelectorAll('nav.main a, .tabs .row1 a').forEach(function (link) {
    link.addEventListener('click', function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      openSection(link.hash);
    });
  });
  window.addEventListener('hashchange', openHashSection);
  openHashSection();

  // 4. 上台用快捷鍵：1–8 跳到該天，0 回頂端（輸入框內不觸發）
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
    var target = null;
    if (/^[1-8]$/.test(e.key)) target = document.getElementById('day' + e.key);
    else if (e.key === '0') target = document.getElementById('top');
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ block: 'start' });
      if (history.replaceState) history.replaceState(null, '', '#' + target.id);
    }
  });
})();

// 列印時展開所有收合段落，印完恢復原狀（由 Claude 最終審查加入）
(function () {
  var opened = [];
  window.addEventListener('beforeprint', function () {
    opened = [];
    document.querySelectorAll('details:not([open])').forEach(function (d) { d.open = true; opened.push(d); });
  });
  window.addEventListener('afterprint', function () {
    opened.forEach(function (d) { d.open = false; });
    opened = [];
  });
})();
