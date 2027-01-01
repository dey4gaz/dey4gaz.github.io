
(function () {
  'use strict';

  /* ---------- Toast ---------- */
  var toastEl = document.getElementById('toast');
  var toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('show');
    }, 2200);
  }

  /* ---------- 移动端导航折叠 ---------- */
  var navToggle = document.getElementById('navToggle');
  var siteNav = document.getElementById('siteNav');
  if (navToggle && siteNav) {
    navToggle.addEventListener('click', function () {
      var expanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!expanded));
      siteNav.classList.toggle('open', !expanded);
    });
    siteNav.addEventListener('click', function (e) {
      if (e.target && e.target.tagName === 'A' && window.innerWidth < 900) {
        siteNav.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && siteNav.classList.contains('open')) {
        siteNav.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.focus();
      }
    });
  }

  /* ---------- 筛选 + 搜索 ---------- */
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip'));
  var cards = Array.prototype.slice.call(document.querySelectorAll('#cardGrid .card'));
  var searchInput = document.getElementById('searchInput');
  var resetBtn = document.getElementById('resetBtn');
  var resultNote = document.getElementById('resultNote');
  var emptyTip = document.getElementById('emptyTip');
  var activeCat = 'all';

  function applyFilter() {
    var kw = (searchInput && searchInput.value ? searchInput.value.trim().toLowerCase() : '');
    var visible = 0;
    cards.forEach(function (card) {
      var cat = card.getAttribute('data-cat') || '';
      var kws = (card.getAttribute('data-keywords') || '') + ' ' + card.textContent.toLowerCase();
      var catOk = (activeCat === 'all') || (cat === activeCat);
      var kwOk = (kw === '') || (kws.toLowerCase().indexOf(kw) !== -1);
      var show = catOk && kwOk;
      card.classList.toggle('hidden', !show);
      if (show) visible++;
    });
    if (resultNote) {
      var label = activeCat === 'all' ? '全部类别' : activeCat;
      if (kw) {
        resultNote.textContent = '关键词“' + kw + '” · ' + label + '：共匹配 ' + visible + ' 条方向。';
      } else {
        resultNote.textContent = '共 6 条方向，' + label + '：当前显示 ' + visible + ' 条。';
      }
    }
    if (emptyTip) emptyTip.classList.toggle('show', visible === 0);
  }

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      activeCat = chip.getAttribute('data-cat') || 'all';
      chips.forEach(function (c) {
        c.setAttribute('aria-pressed', String(c === chip));
      });
      applyFilter();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', applyFilter);
  }
  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      activeCat = 'all';
      chips.forEach(function (c) {
        c.setAttribute('aria-pressed', String(c.getAttribute('data-cat') === 'all'));
      });
      if (searchInput) searchInput.value = '';
      applyFilter();
    });
  }

  /* ---------- 点赞 ---------- */
  var likeBtn = document.getElementById('likeBtn');
  var likeCount = document.getElementById('likeCount');
  if (likeBtn && likeCount) {
    likeBtn.addEventListener('click', function () {
      var active = likeBtn.classList.toggle('active');
      likeBtn.setAttribute('aria-pressed', String(active));
      var n = parseInt(likeCount.textContent, 10) || 0;
      likeCount.textContent = String(active ? n + 1 : Math.max(0, n - 1));
      showToast(active ? '已点赞，感谢支持' : '已取消点赞');
    });
  }

  /* ---------- 收藏 ---------- */
  var favBtn = document.getElementById('favBtn');
  var favText = document.getElementById('favText');
  if (favBtn && favText) {
    favBtn.addEventListener('click', function () {
      var active = favBtn.classList.toggle('active');
      favBtn.setAttribute('aria-pressed', String(active));
      favText.textContent = active ? '已收藏' : '收藏';
      showToast(active ? '已加入收藏状态' : '已取消收藏');
    });
  }

  /* ---------- 复制链接 ---------- */
  var copyBtn = document.getElementById('copyBtn');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var url = window.location.href;
      function done() { showToast('页面链接已复制'); }
      function fallback() {
        try {
          var ta = document.createElement('textarea');
          ta.value = url;
          ta.setAttribute('readonly', '');
          ta.style.position = 'absolute';
          ta.style.left = '-9999px';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
          done();
        } catch (err) {
          showToast('复制失败，请手动复制地址栏链接');
        }
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(done).catch(fallback);
      } else {
        fallback();
      }
    });
  }

  /* ---------- FAQ 展开折叠 ---------- */
  var faqItems = Array.prototype.slice.call(document.querySelectorAll('#faqList .faq-item'));
  faqItems.forEach(function (item) {
    var btn = item.querySelector('.faq-q');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var open = item.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
    });
  });

  /* ---------- 回到顶部 ---------- */
  var toTop = document.getElementById('toTop');
  if (toTop) {
    var onScroll = function () {
      if (window.pageYOffset > 400) {
        toTop.classList.add('show');
      } else {
        toTop.classList.remove('show');
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* 初始化筛选状态 */
  applyFilter();
})();
