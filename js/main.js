(function () {
  var header = document.querySelector('.site-header');
  var lastY = 0;

  // header: transparent -> solid, hide on scroll down, show on scroll up
  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle('solid', y > 40);
    if (y > 400 && y > lastY + 4) header.classList.add('hide');
    else if (y < lastY - 4) header.classList.remove('hide');
    lastY = y;
    // light parallax
    document.querySelectorAll('[data-parallax]').forEach(function (el) {
      var r = el.parentElement.getBoundingClientRect();
      el.style.transform = 'translateY(' + (r.top * -0.08).toFixed(1) + 'px)';
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // mobile menu
  var btn = document.querySelector('.menu-btn');
  if (btn) {
    btn.addEventListener('click', function () {
      var open = document.body.classList.toggle('menu-open');
      btn.setAttribute('aria-expanded', open);
    });
    document.querySelectorAll('.nav ul a').forEach(function (a) {
      a.addEventListener('click', function () { document.body.classList.remove('menu-open'); });
    });
  }

  // scroll reveals
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.15 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  // counters
  var counters = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, end = parseFloat(el.dataset.count), dec = parseInt(el.dataset.dec || '0', 10);
        var suffix = el.dataset.suffix || '', t0 = null;
        function step(t) {
          if (!t0) t0 = t;
          var p = Math.min((t - t0) / 1600, 1), eased = 1 - Math.pow(1 - p, 3);
          el.textContent = (end * eased).toFixed(dec) + suffix;
          if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
        co.unobserve(el);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { co.observe(c); });
  }

  // marquee: duplicate content for a seamless loop
  document.querySelectorAll('.marquee .track').forEach(function (t) { t.innerHTML += t.innerHTML; });

  // cursor
  var cur = document.querySelector('.cursor');
  if (cur) {
    var tx = 0, ty = 0, cx = 0, cy = 0;
    window.addEventListener('mousemove', function (e) { tx = e.clientX; ty = e.clientY; });
    (function loop() {
      cx += (tx - cx) * 0.2; cy += (ty - cy) * 0.2;
      cur.style.left = cx + 'px'; cur.style.top = cy + 'px';
      requestAnimationFrame(loop);
    })();
    document.querySelectorAll('a,button,.card,input,select,textarea').forEach(function (el) {
      el.addEventListener('mouseenter', function () { cur.classList.add('big'); });
      el.addEventListener('mouseleave', function () { cur.classList.remove('big'); });
    });
  }

  // contact form: validates, then opens the visitor's email app (no backend needed)
  var form = document.getElementById('enquiry');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = document.querySelector('.form-msg');
      var name = form.name.value.trim(), email = form.email.value.trim(), text = form.message.value.trim();
      if (!name || !/^\S+@\S+\.\S+$/.test(email) || !text) {
        msg.textContent = 'Please enter your name, a valid email and a message.';
        return;
      }
      var to = form.dataset.to;
      var body = 'Name: ' + name + '\nEmail: ' + email + '\nInterested in: ' + form.interest.value + '\n\n' + text;
      msg.textContent = 'Opening your email app...';
      window.location.href = 'mailto:' + to + '?subject=' + encodeURIComponent('Membership enquiry - ' + name) + '&body=' + encodeURIComponent(body);
    });
  }
})();
