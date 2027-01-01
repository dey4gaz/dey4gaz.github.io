
(function () {
  "use strict";

  var toastEl = document.getElementById('toast');
  var toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toastEl.classList.remove('show');
    }, 2200);
  }

  /* 移动端导航折叠 */
  var navToggle = document.getElementById('navToggle');
  var mainNav = document.getElementById('mainNav');
  if (navToggle && mainNav) {
    navToggle.addEventListener('click', function () {
      var open = mainNav.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    mainNav.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('a') : null;
      if (a && window.innerWidth < 900) {
        mainNav.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* 导航当前锚点高亮 */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.main-nav a'));
  var sections = navLinks.map(function (l) {
    var id = l.getAttribute('href').replace('#', '');
    return document.getElementById(id);
  }).filter(Boolean);

  function setActiveNav() {
    var pos = window.scrollY + 120;
    var current = null;
    sections.forEach(function (sec) {
      if (sec.offsetTop <= pos) current = sec.id;
    });
    navLinks.forEach(function (l) {
      var isCur = current && l.getAttribute('href') === '#' + current;
      if (isCur) l.setAttribute('aria-current', 'true');
      else l.removeAttribute('aria-current');
    });
  }
  if ('IntersectionObserver' in window) {
    window.addEventListener('scroll', setActiveNav, { passive: true });
    setActiveNav();
  }

  /* 搜索与标签筛选 */
  var searchInput = document.getElementById('searchInput');
  var clearSearch = document.getElementById('clearSearch');
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip'));
  var cards = Array.prototype.slice.call(document.querySelectorAll('.video-card'));
  var resultCount = document.getElementById('resultCount');
  var grid = document.getElementById('videoGrid');
  var activeTag = 'all';

  var emptyNote = document.createElement('p');
  emptyNote.className = 'empty-state';
  emptyNote.textContent = '没有找到匹配的内容，请更换关键词或切换标签。';
  emptyNote.style.display = 'none';
  if (grid) grid.appendChild(emptyNote);

  function applyFilter() {
    var q = searchInput ? searchInput.value.trim().toLowerCase() : '';
    var shown = 0;
    cards.forEach(function (card) {
      var title = (card.getAttribute('data-title') || '').toLowerCase();
      var tags = (card.getAttribute('data-tags') || '');
      var textOk = !q || title.indexOf(q) !== -1 || tags.toLowerCase().indexOf(q) !== -1;
      var tagOk = activeTag === 'all' || tags.indexOf(activeTag) !== -1;
      var visible = textOk && tagOk;
      card.style.display = visible ? '' : 'none';
      if (visible) shown++;
    });
    if (resultCount) resultCount.textContent = '共 ' + shown + ' 条内容';
    if (emptyNote) emptyNote.style.display = shown ? 'none' : 'block';
  }

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      activeTag = chip.getAttribute('data-tag');
      chips.forEach(function (c) {
        c.setAttribute('aria-pressed', c === chip ? 'true' : 'false');
      });
      applyFilter();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', applyFilter);
  }
  if (clearSearch) {
    clearSearch.addEventListener('click', function () {
      if (searchInput) searchInput.value = '';
      activeTag = 'all';
      chips.forEach(function (c) {
        c.setAttribute('aria-pressed', c.getAttribute('data-tag') === 'all' ? 'true' : 'false');
      });
      applyFilter();
      showToast('已重置筛选条件');
    });
  }
  applyFilter();

  /* 点赞 & 收藏 */
  document.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('.mini-btn') : null;
    if (!btn) return;
    var act = btn.getAttribute('data-act');
    var cntEl = btn.querySelector('.cnt');

    if (act === 'like') {
      var liked = btn.getAttribute('data-liked') === 'true';
      var base = parseInt(btn.getAttribute('data-base'), 10);
      if (isNaN(base)) {
        base = cntEl ? parseInt(cntEl.textContent, 10) || 0 : 0;
        btn.setAttribute('data-base', String(base));
      }
      if (liked) {
        btn.setAttribute('data-liked', 'false');
        if (cntEl) cntEl.textContent = String(base);
        showToast('已取消点赞');
      } else {
        btn.setAttribute('data-liked', 'true');
        if (cntEl) cntEl.textContent = String(base + 1);
        showToast('点赞成功，感谢反馈');
      }
    }

    if (act === 'save') {
      var saved = btn.getAttribute('data-saved') === 'true';
      btn.setAttribute('data-saved', saved ? 'false' : 'true');
      var txt = btn.querySelector('.txt');
      if (txt) txt.textContent = saved ? '收藏' : '已收藏';
      showToast(saved ? '已取消收藏' : '已加入收藏');
    }
  });

  /* FAQ 展开折叠 */
  var faqButtons = Array.prototype.slice.call(document.querySelectorAll('.faq-q'));
  faqButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.faq-item');
      if (!item) return;
      var isOpen = item.classList.toggle('open');
      btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
  });

  /* 回到顶部 */
  var toTop = document.getElementById('toTop');
  function toggleToTop() {
    if (!toTop) return;
    if (window.scrollY > 420) toTop.classList.add('show');
    else toTop.classList.remove('show');
  }
  window.addEventListener('scroll', toggleToTop, { passive: true });
  toggleToTop();
  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
})();
