/* =====================================================
   script.js — कार्ड की सारी हरकतें (एनिमेशन, काउंटडाउन, स्लाइडर)
   जानकारी बदलनी हो तो data.js खोलें, यह फाइल नहीं.
   ===================================================== */
(function () {
  "use strict";
  var C = window.CARD;
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.textContent = html;
    return e;
  }
  function toast(msg) {
    var t = $("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.classList.remove("show"); }, 2600);
  }

  /* ---------- नाम भरना ---------- */
  function fillNames() {
    $("bTitle").textContent = C.bride.title;
    $("bName").textContent = C.bride.name;
    $("bGrand").textContent = "(" + C.bride.grand + ")";
    $("bFather").textContent = "(" + C.bride.father + ")";
    $("gTitle").textContent = C.groom.title;
    $("gName").textContent = C.groom.name;
    $("gGrand").textContent = "(" + C.groom.grand + ")";
    $("gFather").textContent = "(" + C.groom.father + ")";
  }

  /* ---------- कार्यक्रम ---------- */
  function fillEvents() {
    var ol = $("eventList");
    C.events.forEach(function (e) {
      var li = el("li", "ev reveal");
      li.appendChild(el("i", "", e.icon));
      li.appendChild(el("h4", "", e.name));
      li.appendChild(el("p", "", e.date));
      li.appendChild(el("p", "", e.day));
      li.appendChild(el("p", "t", e.time));
      ol.appendChild(li);
    });
    $("baratText").textContent = C.barat;
  }

  /* ---------- नामावली (और देखें) ---------- */
  function fillLists() {
    var box = $("lists");
    C.lists.forEach(function (l) {
      var d = document.createElement("details");
      d.className = "reveal";
      d.setAttribute("data-from", "up");
      d.appendChild(el("summary", "", l.title));
      var body = el("div", "lbody");
      if (l.items) {
        var ul = document.createElement("ul");
        l.items.forEach(function (n) { ul.appendChild(el("li", "", n)); });
        body.appendChild(ul);
      }
      if (l.text) l.text.forEach(function (p) { body.appendChild(el("p", "", p)); });
      d.appendChild(body);
      box.appendChild(d);
    });
  }

  /* ---------- संपर्क ---------- */
  function fillContact() {
    var h = C.hosts;
    $("hostTitle").textContent = h.title;
    $("hostNames").textContent = h.names;
    $("hostAddr").textContent = h.address;
    h.phones.forEach(function (p) {
      var a = el("a", "btn ghost", "📞 " + p);
      a.href = "tel:+91" + p;
      $("callBtns").appendChild(a);
    });
    $("balText").textContent = C.balManuhar;
    (C.balNames || []).forEach(function (n) { $("balNames").appendChild(el("span", "", n)); });

    $("mapBtn").addEventListener("click", function (e) {
      if (C.mapLink) { this.href = C.mapLink; this.target = "_blank"; this.rel = "noopener"; }
      else { e.preventDefault(); toast("लोकेशन जल्द ही जुड़ेगी"); }
    });
    $("shareBtn").addEventListener("click", function () {
      var text = "शुभ विवाह — " + C.bride.name + " संग " + C.groom.name +
        "\nआप सादर आमंत्रित हैं। निमंत्रण देखें:\n" + location.href;
      if (navigator.share) {
        navigator.share({ title: "शुभ विवाह निमंत्रण", text: text }).catch(function () {});
      } else {
        window.open("https://wa.me/?text=" + encodeURIComponent(text), "_blank", "noopener");
      }
    });
  }

  /* ---------- गैलरी स्लाइडर (बिना तीर, साइड स्लाइड) ---------- */
  function slider() {
    var track = $("track"), dots = $("dots"), box = $("slider");
    var n = C.photos.length, i = 0, per = 1, timer, startX = null;
    C.photos.forEach(function (p) {
      var s = el("div", "slide"), pic = el("div", "pic");
      var im = document.createElement("img");
      im.src = p.src; im.alt = p.alt; im.loading = "lazy";
      pic.appendChild(im); s.appendChild(pic); track.appendChild(s);
    });
    function positions() { return Math.max(1, n - per + 1); }
    function build() {
      per = Math.min(window.innerWidth >= 900 ? 3 : 1, n);
      box.style.setProperty("--per", per);
      dots.innerHTML = "";
      for (var k = 0; k < positions(); k++) {
        (function (k) {
          var b = document.createElement("button");
          b.type = "button"; b.setAttribute("aria-label", "फोटो " + (k + 1));
          b.addEventListener("click", function () { go(k, true); });
          dots.appendChild(b);
        })(k);
      }
      go(Math.min(i, positions() - 1));
    }
    function go(k, user) {
      var m = positions();
      i = ((k % m) + m) % m;
      track.style.transform = "translateX(" + (-i * 100 / per) + "%)";
      Array.prototype.forEach.call(dots.children, function (d, j) { d.classList.toggle("on", j === i); });
      if (user) restart();
    }
    function restart() {
      clearInterval(timer);
      if (!reduce) timer = setInterval(function () { go(i + 1); }, 3800);
    }
    box.addEventListener("pointerdown", function (e) { startX = e.clientX; });
    box.addEventListener("pointerup", function (e) {
      if (startX == null) return;
      var dx = e.clientX - startX; startX = null;
      if (Math.abs(dx) > 40) go(dx < 0 ? i + 1 : i - 1, true);
    });
    var rt; window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(build, 200); });
    build(); restart();
  }

  /* ---------- काउंटडाउन ---------- */
  function countdown() {
    var target = new Date(C.weddingDate).getTime();
    function pad(x) { return x < 10 ? "0" + x : "" + x; }
    function tick() {
      var d = target - Date.now();
      if (d <= 0) {
        var c = $("clock"); c.className = "clock done";
        c.textContent = "शुभ विवाह के पावन क्षण आ गए 🙏";
        return clearInterval(tick._t);
      }
      $("cd").textContent = pad(Math.floor(d / 864e5));
      $("ch").textContent = pad(Math.floor(d % 864e5 / 36e5));
      $("cm").textContent = pad(Math.floor(d % 36e5 / 6e4));
      $("cs").textContent = pad(Math.floor(d % 6e4 / 1e3));
    }
    tick(); tick._t = setInterval(tick, 1000);
  }

  /* ---------- साइड से आने वाला एनिमेशन ---------- */
  function reveal() {
    var items = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window) || reduce) {
      items.forEach(function (x) { x.classList.add("in"); }); return;
    }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.18, rootMargin: "0px 0px -40px 0px" });
    items.forEach(function (x) { io.observe(x); });
  }

  /* ---------- फूलों की पंखुड़ियाँ ---------- */
  function petals() {
    if (reduce) return;
    var box = $("petals");
    for (var k = 0; k < 16; k++) {
      var p = el("span", "petal" + (k % 3 === 0 ? " y" : ""));
      p.style.left = Math.random() * 100 + "%";
      p.style.setProperty("--dx", (Math.random() * 120 - 60) + "px");
      p.style.animationDuration = 9 + Math.random() * 8 + "s";
      p.style.animationDelay = -Math.random() * 14 + "s";
      p.style.transform = "scale(" + (0.7 + Math.random() * 0.8) + ")";
      box.appendChild(p);
    }
  }

  /* ---------- संगीत ---------- */
  var audio = $("bgm"), mbtn = $("musicBtn");
  function music() {
    if (!C.musicFile) return;
    audio.src = C.musicFile;
    audio.addEventListener("error", function () { mbtn.hidden = true; });
    audio.addEventListener("canplay", function () { mbtn.hidden = false; }, { once: true });
    audio.load();
    mbtn.addEventListener("click", function () {
      if (audio.paused) audio.play().catch(function () {}); else audio.pause();
    });
    audio.addEventListener("play", function () { mbtn.classList.add("on"); mbtn.classList.remove("off"); });
    audio.addEventListener("pause", function () { mbtn.classList.remove("on"); mbtn.classList.add("off"); });
  }

  /* ---------- द्वार खोलना ---------- */
  function gate() {
    var g = $("gate");
    $("openBtn").addEventListener("click", function () {
      g.classList.add("open");
      document.body.classList.remove("locked");
      if (C.musicFile && audio.src) audio.play().catch(function () {});
      setTimeout(function () { g.remove(); }, 1700);
    });
  }

  fillNames(); fillEvents(); fillLists(); fillContact();
  slider(); countdown(); petals(); music(); gate();
  reveal();
})();
