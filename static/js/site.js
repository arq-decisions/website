/* arq decisions · Kopfzeile, Menü, Dialoge. Keine Cookies, kein Tracking. */
(function () {
  var header = document.querySelector('.site-header');
  var hero = document.querySelector('.hero');

  // Kopfzeile: transparent über dem Hero, danach weiß
  function onScroll() {
    // zwei Menüzeilen auf schmalen Bildschirmen: gleich beim Rollen weiß, sonst liegt der Seitentitel hinter dem Menü
    var schmal = window.matchMedia('(max-width: 960px)').matches;
    var limit = !hero ? 0 : schmal ? 24 : Math.max(40, hero.offsetHeight - header.offsetHeight - 10);
    header.classList.toggle('is-solid', window.scrollY > limit || !hero);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);

  // Untermenüs
  document.querySelectorAll('.has-sub > .nav-link').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var li = btn.parentElement;
      var open = !li.classList.contains('open');
      document.querySelectorAll('.has-sub.open').forEach(function (o) { if (o !== li) { o.classList.remove('open'); o.firstElementChild.setAttribute('aria-expanded', 'false'); } });
      li.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.has-sub')) {
      document.querySelectorAll('.has-sub.open').forEach(function (o) { o.classList.remove('open'); o.firstElementChild.setAttribute('aria-expanded', 'false'); });
    }
  });

  // Dialoge (Terminbuchung, Thema in zwei Sätzen)
  function openModal(id) {
    var d = document.getElementById(id);
    if (!d) return;
    var f = d.querySelector('iframe[data-src]');
    if (f && !f.src) f.src = f.getAttribute('data-src');
    if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
    document.body.classList.add('modal-open');
  }
  document.querySelectorAll('[data-modal]').forEach(function (b) {
    b.addEventListener('click', function () { openModal(b.getAttribute('data-modal')); });
  });
  document.querySelectorAll('dialog.modal').forEach(function (d) {
    d.addEventListener('close', function () { document.body.classList.remove('modal-open'); });
    d.addEventListener('click', function (e) {
      var close = e.target.hasAttribute('data-close');
      if (e.target === d) {
        var r = d.getBoundingClientRect();
        close = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      }
      if (close) { if (d.close) d.close(); else d.removeAttribute('open'); }
    });
  });

  // Animierte Videos anhalten, wenn reduzierte Bewegung gewünscht ist
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('video[autoplay]').forEach(function (v) { v.removeAttribute('autoplay'); v.pause(); v.controls = true; });
  }
})();

/* Userguide: Liste der Videos, Player, laufender Satz und Direktlinks (help#video-3) */
(function () {
  var g = document.querySelector("[data-userguide]");
  if (!g) return;
  var film = g.querySelector("video"), start = g.querySelector(".vg-play"), satz = g.querySelector(".vg-satz");
  var links = Array.prototype.slice.call(g.querySelectorAll(".vg-liste a")), texte = Array.prototype.slice.call(g.querySelectorAll(".vg-texte"));
  var saetze = [];

  function waehle(nr, los) {
    var link = links[nr - 1];
    if (!link) return;
    links.forEach(function (a) { if (a === link) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
    texte.forEach(function (d) {
      d.hidden = d.dataset.video !== String(nr);
      if (!d.hidden) saetze = Array.prototype.map.call(d.querySelectorAll("li"), function (li) { return { von: +li.dataset.von, bis: +li.dataset.bis, text: li.textContent }; });
    });
    var name = link.querySelector(".vg-name").textContent;
    g.querySelector(".vg-titel").textContent = name;
    g.querySelector(".vg-text").textContent = link.dataset.text;
    satz.textContent = "";
    if (film.getAttribute("src") !== link.getAttribute("href")) {
      film.poster = link.dataset.poster;
      film.src = link.getAttribute("href");
      film.setAttribute("aria-label", name);
    }
    start.hidden = false;
    film.controls = false;               // bis zum Start nur Standbild und großer Knopf
    if (los) spiele();
  }

  function spiele() {
    var p = film.play();
    if (p) p.catch(function () {});
  }

  links.forEach(function (a, i) {
    a.addEventListener("click", function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      waehle(i + 1, true);
      history.replaceState(null, "", location.pathname + location.search + "#video-" + (i + 1));
      if (film.getBoundingClientRect().top < 80) g.scrollIntoView({ block: "start" });
    });
  });
  start.addEventListener("click", spiele);
  film.addEventListener("play", function () {
    var hatteFokus = document.activeElement === start;
    start.hidden = true;
    film.controls = true;
    if (hatteFokus) film.focus({ preventScroll: true });
  });
  film.addEventListener("timeupdate", function () {
    var t = film.currentTime, s = saetze.filter(function (x) { return t >= x.von && t < x.bis; })[0];
    if (s && satz.textContent !== s.text) satz.textContent = s.text;
  });

  function ausAdresse() {
    var m = /^#video-(\d)$/.exec(location.hash);
    if (m) { waehle(+m[1], false); g.scrollIntoView({ block: "start" }); }
    return !!m;
  }
  if (!ausAdresse()) waehle(1, false);
  addEventListener("hashchange", ausAdresse);
})();
