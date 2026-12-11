(function () {
  var root = document.documentElement;
  root.classList.add('js');

  // split statement into words for scroll "lighting"
  var words = document.querySelector('.words');
  if (words) {
    words.innerHTML = words.textContent.trim().split(/\s+/).map(function (w) {
      return '<span class="wd">' + w + '</span>';
    }).join(' ');
  }

  // reveal on scroll
  var items = document.querySelectorAll('.rv-up, .rv-li');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          var el = e.target;
          var sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
          el.style.transitionDelay = (el.classList.contains('rv-li') ? sib * 0.09 : 0) + 's';
          el.classList.add('in');
          io.unobserve(el);
        }
      });
    }, { threshold: 0.18, rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }


  // count-up numbers
  var nums = document.querySelectorAll('.num-up');
  if ('IntersectionObserver' in window) {
    var nio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, to = +el.dataset.to, pre = el.dataset.pre || '', suf = el.dataset.suf || '', t0 = null;
        nio.unobserve(el);
        if (!to) return;
        function f(t) { if (!t0) t0 = t; var k = Math.min(1, (t - t0) / 1400); k = 1 - Math.pow(1 - k, 3);
          el.textContent = pre + Math.round(to * k) + suf; if (k < 1) requestAnimationFrame(f); }
        requestAnimationFrame(f);
      });
    }, { threshold: 0.5 });
    nums.forEach(function (el) { nio.observe(el); });
  }

  // sticky story
  var story = document.querySelector('.story');
  var steps = story ? story.querySelectorAll('.st') : [];
  var sws = story ? story.querySelectorAll('.sw') : [];
  var cnt = story ? story.querySelector('.cnt') : null;
  var rv = story ? story.querySelector('.rv') : null;
  var phone = story ? story.querySelector('.phone') : null;
  var mcnt = story ? story.querySelector('.mcnt') : null;
  var wds = document.querySelectorAll('.words .wd');
  var N = 4;

  function plural(n) {
    var a = n % 10, b = n % 100;
    if (a === 1 && b !== 11) return 'отзыв';
    if (a >= 2 && a <= 4 && (b < 10 || b >= 20)) return 'отзыва';
    return 'отзывов';
  }
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  var ticking = false;
  function update() {
    ticking = false;
    var vh = window.innerHeight;
    if (story) {
      var r = story.getBoundingClientRect();
      var p = clamp(-r.top / (r.height - vh));
      var idx = Math.min(N - 1, Math.floor(p * N * 1.02));
      steps.forEach(function (s, i) { s.classList.toggle('on', i === idx); });
      sws.forEach(function (s) { s.classList.toggle('on', +s.dataset.on <= idx && p > 0.02); });
      // reviews counter during step 3
      var rp = clamp((p * N - 2) / 1);
      var n = Math.round(3 + (87 - 3) * rp);
      if (cnt) cnt.textContent = n;
      if (rv) rv.textContent = plural(n);
      // messages meter grows with overall progress
      var mp = clamp((p - 0.04) / 0.9);
      var msgs = Math.round(2 + 21 * mp);
      if (mcnt) mcnt.textContent = msgs;
      if (phone) {
        phone.style.setProperty('--m', (6 + 94 * mp) + '%');
        phone.style.setProperty('--rot', (3 - 6 * p) + 'deg');
        phone.style.setProperty('--ty', (20 - 40 * p) + 'px');
        phone.style.setProperty('--zoom', (1.18 - 0.18 * p));
      }
    }
    if (wds.length) {
      var box = wds[0].parentElement.getBoundingClientRect();
      var wp = clamp((vh * 0.85 - box.top) / (box.height + vh * 0.35));
      var lit = Math.round(wp * wds.length);
      for (var i = 0; i < wds.length; i++) wds[i].classList.toggle('lit', i < lit);
    }
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
})();
