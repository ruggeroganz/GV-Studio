(function(){
  "use strict";
  var win = window, doc = document, root = doc.documentElement;
  var LANGS = ["it","en"], lang = "it";
  function mm(q){ return !!(win.matchMedia && win.matchMedia(q).matches); }
  var reduce = mm("(prefers-reduced-motion: reduce)");
  var fine = mm("(hover:hover) and (pointer:fine)");
  function $(s, c){ return (c || doc).querySelector(s); }
  function $$(s, c){ return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function clamp01(v){ return v < 0 ? 0 : v > 1 ? 1 : v; }
  function pad(n){ return (n < 10 ? "0" : "") + n; }
  function esc(s){ return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function up(e, sel){ return e.target && e.target.closest ? e.target.closest(sel) : null; }

  /* ---------- lingua ---------- */
  function currentLang(){
    try{ var s = localStorage.getItem("gv-lang"); if(LANGS.indexOf(s) > -1) return s; }catch(e){}
    return (navigator.language || "it").toLowerCase().indexOf("it") === 0 ? "it" : "en";
  }
  function applyLang(l){
    lang = l;
    root.setAttribute("lang", l);
    $$("[data-it]").forEach(function(n){
      var v = n.getAttribute("data-" + l);
      if(v !== null){ n.innerHTML = v; n.classList.remove("split"); n._sw = null; }
    });
    $$("[data-ph-it]").forEach(function(n){
      var p = n.getAttribute("data-ph-" + l);
      if(p !== null) n.setAttribute("placeholder", p);
    });
    $$("[data-al-it]").forEach(function(n){
      var a = n.getAttribute("data-al-" + l);
      if(a !== null) n.setAttribute("aria-label", a);
    });
    $$(".lang button").forEach(function(b){ b.classList.toggle("on", b.getAttribute("data-lang") === l); });
    try{ localStorage.setItem("gv-lang", l); }catch(e){}
  }

  /* ---------- titoli: mai più di due righe, a qualsiasi larghezza ---------- */
  function fitsIn(el, n){
    var lh = parseFloat(getComputedStyle(el).lineHeight);
    return Math.round(el.getBoundingClientRect().height / lh) <= n && el.scrollWidth <= el.clientWidth + 1;
  }
  function fit(el){
    var n = parseInt(el.getAttribute("data-fit"), 10) || 2, lo = 10, hi, mid, i;
    el.style.fontSize = "";
    if(fitsIn(el, n)) return;
    hi = parseFloat(getComputedStyle(el).fontSize);
    for(i = 0; i < 10; i++){
      mid = (lo + hi) / 2;
      el.style.fontSize = mid + "px";
      if(fitsIn(el, n)) lo = mid; else hi = mid;
    }
    el.style.fontSize = (Math.floor(lo * 10) / 10) + "px";
  }
  function fitWidth(el){
    var box = el.parentNode, w;
    box.style.fontSize = "100px";
    w = el.getBoundingClientRect().width;
    if(w > 0) box.style.fontSize = Math.floor(box.clientWidth / w * 99.4) + "px";
  }
  function splitWords(el){
    var txt = el.textContent.replace(/\s+/g, " ").trim();
    if(!txt) return;
    el._txt = txt;
    el.innerHTML = txt.split(" ").map(function(w, i){
      return '<span class="w"><span class="wi" style="--i:' + i + '">' + esc(w) + "</span></span>";
    }).join(" ");
    el.classList.add("split");
  }
  function scrubSplit(el){
    var txt = el.textContent.replace(/\s+/g, " ").trim();
    el.innerHTML = txt.split(" ").map(function(w){ return '<span class="sw">' + esc(w) + "</span>"; }).join(" ");
    el._sw = $$(".sw", el);
    el._n = -1;
  }
  function typeset(){
    $$(".split").forEach(function(el){
      if(el._txt != null) el.textContent = el._txt;
      el.classList.remove("split");
    });
    if(!reduce){
      $$("[data-split],.beats .beat").forEach(splitWords);
      $$("[data-scrub]").forEach(function(el){ if(!el._sw) scrubSplit(el); });
    }
    $$(".display,.display-s,[data-fit]").forEach(fit);
    $$("[data-fitw]").forEach(fitWidth);
  }

  /* ---------- lastre: misura, aggancio, copertura ---------- */
  var slides = $$("main > .slide"), hzs = $$(".hz"), scrubs = $$("[data-scrub]");
  var labs = $$("main > [data-label-it]");
  var deck = $(".deck"), deckN = $(".deck-n"), deckT = $(".deck-t"), deckBar = $(".deck-bar i"), deckTot = $(".deck-tot");
  var vh = win.innerHeight, vw = root.clientWidth;
  if(deckTot) deckTot.textContent = pad(labs.length);
  scrubs.forEach(function(el){ el._slide = el.closest(".slide"); });

  function layout(){
    var sy = win.pageYOffset;
    vh = win.innerHeight; vw = root.clientWidth;
    slides.forEach(function(s){
      s._in = s._in || $(".slide-in", s);
      s._h = s.offsetHeight;
      s.classList.toggle("pin", !reduce && s._h <= vh + 1 && !!s.nextElementSibling);
    });
    hzs.forEach(function(h){
      var on = !reduce && vw >= 900 && vh >= 540;
      h._view = h._view || $(".hz-view", h); h._track = h._track || $(".hz-track", h); h._bar = h._bar || $(".hz-prog i", h);
      h._dist = on ? Math.max(0, h._track.scrollWidth - h._view.clientWidth) : 0;
      h.classList.toggle("is-pinned", on);
      h.style.height = on ? (vh + h._dist) + "px" : "";
      if(!on) h._track.style.transform = "";
    });
    root.classList.add("measuring");
    slides.forEach(function(s){
      var nx = s.nextElementSibling;
      s._top = s.getBoundingClientRect().top + sy;
      s._hold = (nx && s.classList.contains("pin")) ? Math.max(0, nx.getBoundingClientRect().top + sy - s._top - s._h) : 0;
      s._p = -1;
    });
    hzs.forEach(function(h){ h._top = h.getBoundingClientRect().top + sy; });
    root.classList.remove("measuring");
    frame();
  }

  var ticking = false;
  function frame(){
    var y = win.pageYOffset, i, s, p, h, r, n, k, cur, max, m, el;
    var moving = false;
    ticking = false;
    for(i = 0; i < slides.length; i++){
      s = slides[i];
      if(!s._in) continue;
      p = s.classList.contains("pin") ? clamp01((y - s._top - s._hold) / s._h) : 0;
      s._cov = p >= 1;
      if(p !== s._p){
        s._p = p;
        s._in.style.transform = p ? "translate3d(0," + (-p * 5).toFixed(2) + "vh,0) scale(" + (1 - p * .07).toFixed(4) + ")" : "";
        s._in.style.opacity = p ? (1 - p * .78).toFixed(3) : "";
      }
    }
    for(i = 0; i < hzs.length; i++){
      h = hzs[i];
      if(h.classList.contains("is-pinned")){
        p = h._dist ? clamp01((y - h._top) / h._dist) : 0;
        h._track.style.transform = "translate3d(" + (-p * h._dist).toFixed(1) + "px,0,0)";
        if(p > .01 && y < h._top + h._dist + vh * .5) moving = true;
      } else {
        m = h._view.scrollWidth - h._view.clientWidth;
        p = m > 0 ? clamp01(h._view.scrollLeft / m) : 0;
      }
      if(h._bar) h._bar.style.transform = "scaleX(" + p.toFixed(4) + ")";
    }
    if(!reduce){
      for(i = 0; i < scrubs.length; i++){
        el = scrubs[i];
        if(!el._sw) continue;
        s = el._slide;
        if(s && s._hold){ p = (y - (s._top - vh * .3)) / (vh * .3 + s._hold * .85); }
        else { r = el.getBoundingClientRect(); p = (vh * .86 - r.top) / (r.height + vh * .42); }
        n = Math.round(clamp01(p) * el._sw.length);
        if(n !== el._n){
          el._n = n;
          for(k = 0; k < el._sw.length; k++) el._sw[k].classList.toggle("on", k < n);
        }
      }
    }
    if(deck && labs.length){
      deck.classList.toggle("hide", moving);
      cur = 0;
      for(i = 0; i < labs.length; i++){
        if(labs[i].getBoundingClientRect().top <= vh * .5) cur = i;
      }
      if(cur !== deck._i){
        deck._i = cur;
        if(deckN) deckN.textContent = pad(cur + 1);
        if(deckT) deckT.textContent = labs[cur].getAttribute("data-label-" + lang) || "";
      }
      max = root.scrollHeight - vh;
      if(deckBar) deckBar.style.setProperty("--p", max > 0 ? clamp01(y / max).toFixed(4) : "0");
    }
  }

  /* barre che accelerano con lo scorrimento */
  var tracks = $$(".mq-track,.tk-track"), vel = 0, lastY = win.pageYOffset, spinning = false;
  function spin(){
    var rate;
    vel *= .92;
    rate = 1 + Math.min(7, vel * .11);
    tracks.forEach(function(t){
      if(t._a === undefined) t._a = (t.getAnimations && t.getAnimations()[0]) || null;
      if(t._a) t._a.playbackRate = vel > .06 ? rate : 1;
    });
    if(vel > .06) requestAnimationFrame(spin); else spinning = false;
  }
  function onScroll(){
    var y = win.pageYOffset, d = Math.abs(y - lastY);
    lastY = y;
    if(d > vel) vel = Math.min(d, 90);
    if(!spinning && !reduce && tracks.length){ spinning = true; requestAnimationFrame(spin); }
    if(!ticking){ ticking = true; requestAnimationFrame(frame); }
  }

  /* ---------- menu ---------- */
  var burger = $(".burger"), menu = $(".menu");
  function setMenu(o){
    if(!menu || !burger) return;
    menu.classList.toggle("open", o);
    burger.setAttribute("aria-expanded", o ? "true" : "false");
    doc.body.style.overflow = o ? "hidden" : "";
  }
  if(burger && menu){
    burger.addEventListener("click", function(){ setMenu(!menu.classList.contains("open")); });
    menu.addEventListener("click", function(e){ if(up(e, "a")) setMenu(false); });
    doc.addEventListener("keydown", function(e){ if(e.key === "Escape") setMenu(false); });
  }

  /* ---------- apertura: due battute che si alternano ---------- */
  function initBeats(){
    var h = $(".hero-title[data-beats]"), ui = $(".beats-ui");
    if(!h || reduce) return null;
    var beats = $$(".beat", h), bars = ui ? $$(".bar", ui) : [], pp = ui ? $(".pp", ui) : null;
    var D = [2800, 4600], cur = -1, timer = 0, paused = false, host = h.closest(".slide");
    if(beats.length < 2) return null;
    h.classList.add("beats");
    if(ui) ui.hidden = false;
    function wait(){
      var away = doc.hidden || (host && (host._cov || host.getBoundingClientRect().bottom <= 0));
      if(away){ timer = setTimeout(wait, 700); return; }
      go((cur + 1) % beats.length);
    }
    function go(i){
      var prev = beats[cur], b = beats[i], d = D[i % D.length];
      clearTimeout(timer);
      if(prev && prev !== b){
        prev.classList.remove("is-on"); prev.classList.add("is-out");
        setTimeout(function(){ prev.classList.remove("is-out"); }, 900);
      }
      cur = i;
      b.classList.remove("is-out");
      void b.offsetWidth;
      b.classList.add("is-on");
      bars.forEach(function(x, k){ x.classList.remove("run"); x.classList.toggle("done", k < i); });
      if(bars[i]){ bars[i].style.setProperty("--d", d + "ms"); void bars[i].offsetWidth; bars[i].classList.add("run"); }
      if(!paused) timer = setTimeout(wait, d);
    }
    bars.forEach(function(x, k){ x.addEventListener("click", function(){ go(k); }); });
    if(pp) pp.addEventListener("click", function(){
      paused = !paused;
      ui.classList.toggle("paused", paused);
      pp.setAttribute("aria-pressed", paused ? "true" : "false");
      clearTimeout(timer);
      if(!paused) go(cur < 0 ? 0 : cur);
    });
    return { start: function(){ go(0); } };
  }

  /* ---------- fili: la trama animata dell'apertura ---------- */
  function initThreads(host){
    var cv = $("canvas.threads", host);
    if(!cv || !cv.getContext) return;
    var ctx = cv.getContext("2d"), sl = host.closest(".slide");
    var rgb = (getComputedStyle(host).getPropertyValue("--fg-rgb") || "").trim() || "239,236,229";
    var W = 1, H = 1, gap = 12, N = 0, t = 1.4, last = 0, seen = true;
    var mx = .72, my = .42, tx = .72, ty = .42, real = false;
    function size(){
      var r = host.getBoundingClientRect(), dpr = Math.min(win.devicePixelRatio || 1, 2);
      W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
      dpr = Math.max(1, Math.min(dpr, Math.sqrt(5e6 / (W * H))));
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      gap = Math.max(9, Math.min(20, W / 96));
      N = Math.ceil(W / gap) + 3;
    }
    function draw(){
      var step = Math.max(16, H / 36), px = mx * W, py = my * H, R = Math.max(110, Math.min(W, H) * .3);
      var i, y, x0, x, dx, dy, g, a, lx = 0, ly = 0, first;
      ctx.clearRect(0, 0, W, H);
      ctx.lineWidth = 1;
      for(i = 0; i < N; i++){
        x0 = (i - 1) * gap;
        a = .07 + .55 * Math.pow(Math.max(0, Math.sin(i * .17 - t * .5)), 8) + .2 * Math.pow(Math.max(0, Math.sin(i * .041 + t * .17)), 2);
        ctx.strokeStyle = "rgba(" + rgb + "," + a.toFixed(3) + ")";
        ctx.beginPath();
        first = true;
        for(y = -step; y <= H + step * 2; y += step){
          x = x0 + Math.sin(y * .004 + t * .8 + i * .09) * gap * 1.5 + Math.sin(y * .0105 - t * .55 + i * .045) * gap * .6;
          dx = x0 - px; dy = y - py;
          g = Math.exp(-(dx * dx + dy * dy * .7) / (2 * R * R));
          x += dx * g * .55;
          if(first){ ctx.moveTo(x, y); first = false; }
          else ctx.quadraticCurveTo(lx, ly, (lx + x) / 2, (ly + y) / 2);
          lx = x; ly = y;
        }
        ctx.stroke();
      }
    }
    function loop(ts){
      var dt;
      requestAnimationFrame(loop);
      if(!seen || (sl && sl._cov)){ last = 0; return; }
      dt = last ? Math.min(60, ts - last) : 16;
      last = ts;
      t += dt * .001;
      if(!real){ tx = .5 + .34 * Math.sin(t * .23); ty = .46 + .26 * Math.cos(t * .31); }
      mx += (tx - mx) * .06; my += (ty - my) * .06;
      draw();
    }
    size();
    draw();
    win.addEventListener("resize", function(){ size(); draw(); });
    if(reduce) return;
    host.addEventListener("pointermove", function(e){
      var r;
      if(e.pointerType === "touch") return;
      r = host.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height; real = true;
    });
    host.addEventListener("pointerleave", function(){ real = false; });
    if("IntersectionObserver" in win){
      new IntersectionObserver(function(en){ seen = en[0].isIntersecting; }).observe(host);
    }
    requestAnimationFrame(loop);
  }

  /* ---------- comparse ---------- */
  function startReveals(){
    var items = $$(".rv,[data-split]"), io;
    if(reduce || !("IntersectionObserver" in win)){
      items.forEach(function(n){ n.classList.add("in"); });
      return;
    }
    io = new IntersectionObserver(function(en){
      en.forEach(function(x){ if(x.isIntersecting){ x.target.classList.add("in"); io.unobserve(x.target); } });
    }, {rootMargin: "0px 0px -7% 0px", threshold: .08});
    items.forEach(function(n){ io.observe(n); });
  }

  /* ---------- righe: attive al centro dello schermo, numero gigante ---------- */
  var count = $(".count b");
  function setCount(n){
    if(!count || count._n === n) return;
    count._n = n;
    count.textContent = pad(n);
    count.classList.remove("tick");
    void count.offsetWidth;
    count.classList.add("tick");
  }
  $$(".rows").forEach(function(list){
    var inSvc = !!list.closest(".svc");
    $$(".row", list).forEach(function(r, i){
      r._k = i + 1; r._svc = inSvc;
      if(fine && inSvc) r.addEventListener("mouseenter", function(){ setCount(r._k); });
    });
  });
  if("IntersectionObserver" in win){
    var rio = new IntersectionObserver(function(en){
      en.forEach(function(x){
        var r = x.target;
        if(!fine) r.classList.toggle("on", x.isIntersecting);
        if(x.isIntersecting && r._svc) setCount(r._k);
      });
    }, {rootMargin: "-50% 0px -49.5% 0px"});
    $$(".row").forEach(function(r){ rio.observe(r); });
  }

  /* ---------- cursore, anteprima, magneti ---------- */
  var cur = null, peek = null, peekArt = null, cx = -200, cy = -200;
  if(fine && !reduce){
    var x = -200, y = -200, px = -200, py = -200, lab, peekHost = $("[data-peek]");
    cur = doc.createElement("div");
    cur.className = "cur";
    cur.setAttribute("aria-hidden", "true");
    cur.innerHTML = "<span></span>";
    doc.body.appendChild(cur);
    lab = cur.firstChild;
    if(peekHost){
      peek = doc.createElement("div");
      peek.className = "peek";
      peek.setAttribute("aria-hidden", "true");
      peek.innerHTML = '<span class="art a1"></span>';
      doc.body.appendChild(peek);
      peekArt = peek.firstChild;
      $$(".row", peekHost).forEach(function(r, i){
        r.addEventListener("mouseenter", function(){ peekArt.className = "art a" + (i % 8 + 1); peek.classList.add("on"); });
      });
      peekHost.addEventListener("mouseleave", function(){ peek.classList.remove("on"); });
    }
    win.addEventListener("mousemove", function(e){
      cx = e.clientX; cy = e.clientY;
      if(!cur._on){ cur._on = true; x = px = cx; y = py = cy; cur.classList.add("on"); }
    }, {passive: true});
    doc.addEventListener("mouseover", function(e){
      var t = up(e, "a,button,[data-cur-it]"), big = t ? t.closest("[data-cur-it]") : null;
      cur.classList.toggle("xl", !!big);
      cur.classList.toggle("lg", !!t && !big);
      lab.textContent = big ? (big.getAttribute("data-cur-" + lang) || "") : "";
    });
    root.addEventListener("mouseleave", function(){ cur.classList.remove("on"); cur._on = false; });
    (function follow(){
      var w, rot, ox;
      x += (cx - x) * .22; y += (cy - y) * .22;
      cur.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0)";
      if(peek){
        px += (cx - px) * .1; py += (cy - py) * .1;
        w = peek.offsetWidth;
        rot = Math.max(-14, Math.min(14, (cx - px) * .07));
        ox = px + 40 + w > vw ? px - 40 - w : px + 40;
        peek.style.transform = "translate3d(" + ox.toFixed(1) + "px," + (py - peek.offsetHeight * .5).toFixed(1) + "px,0) rotate(" + rot.toFixed(2) + "deg)";
      }
      requestAnimationFrame(follow);
    })();
    $$("[data-magnet]").forEach(function(el){
      el.addEventListener("mousemove", function(e){
        var r = el.getBoundingClientRect();
        el.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * .24).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * .24).toFixed(1) + "px)";
      });
      el.addEventListener("mouseleave", function(){ el.style.transform = ""; });
    });
  }

  /* ---------- avvio ---------- */
  applyLang(currentLang());
  var beatsCtl = initBeats();
  typeset();
  layout();
  $$("[data-threads]").forEach(initThreads);
  win.addEventListener("scroll", onScroll, {passive: true});
  hzs.forEach(function(h){ h._view.addEventListener("scroll", onScroll, {passive: true}); });
  var rt = 0, lastW = vw;
  win.addEventListener("resize", function(){
    clearTimeout(rt);
    rt = setTimeout(function(){
      if(root.clientWidth !== lastW){ lastW = root.clientWidth; typeset(); }
      layout();
    }, 140);
  });
  win.addEventListener("load", layout);

  doc.addEventListener("click", function(e){
    var b = up(e, ".lang button");
    if(!b) return;
    applyLang(b.getAttribute("data-lang"));
    typeset();
    if(deck) deck._i = -1;
    layout();
  });

  /* ancore interne e fuoco da tastiera sulle lastre coperte */
  doc.addEventListener("click", function(e){
    var a = up(e, 'a[href^="#"]'), id, t;
    if(!a) return;
    id = a.getAttribute("href").slice(1);
    t = id ? doc.getElementById(id) : null;
    if(!t) return;
    e.preventDefault();
    win.scrollTo({top: t._top != null ? t._top : t.getBoundingClientRect().top + win.pageYOffset, behavior: reduce ? "auto" : "smooth"});
  });
  doc.addEventListener("focusin", function(e){
    var s = up(e, ".slide.pin");
    if(s && s._p > .05) win.scrollTo(0, s._top);
  });

  /* ---------- velo tra le pagine ---------- */
  var veil = $(".veil"), started = false;
  function ready(){
    if(started) return;
    started = true;
    root.classList.add("ready");
    startReveals();
    if(beatsCtl) beatsCtl.start();
  }
  if(veil && !reduce){
    requestAnimationFrame(function(){ setTimeout(function(){ veil.classList.add("off"); }, 160); });
    setTimeout(ready, 520);
    doc.addEventListener("click", function(e){
      var a = up(e, "a"), href;
      if(!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      href = a.getAttribute("href") || "";
      if(!href || href.charAt(0) === "#" || a.target === "_blank" || href.indexOf("mailto:") === 0 || href.indexOf("tel:") === 0) return;
      if(a.hostname && a.hostname !== win.location.hostname) return;
      e.preventDefault();
      setMenu(false);
      veil.classList.add("pre");
      veil.classList.remove("off");
      void veil.offsetWidth;
      veil.classList.remove("pre");
      veil.classList.add("on");
      setTimeout(function(){ win.location.href = href; }, 640);
    });
    win.addEventListener("pageshow", function(e){
      if(e.persisted){ veil.classList.remove("on"); veil.classList.remove("pre"); veil.classList.add("off"); }
    });
  } else {
    ready();
  }

  /* ---------- email composta lato client ---------- */
  var USER = "info", DOM = "gv" + "-" + "studio" + "." + "it";
  var ADDR = USER + String.fromCharCode(64) + DOM;
  $$("[data-mail]").forEach(function(m){
    m.setAttribute("href", "mail" + "to:" + ADDR);
    if(m.getAttribute("data-mail") === "text") m.textContent = ADDR;
  });
  var form = $("form[data-formsubmit]");
  if(form){
    form.setAttribute("action", "https://formsubmit.co/" + ADDR);
    form.addEventListener("submit", function(){
      var b = form.querySelector("button[type=submit]"), s = b ? b.querySelector("span") : null;
      if(b){ b.disabled = true; if(s) s.textContent = lang === "en" ? "Sending" : "Invio in corso"; }
    });
  }

  /* ---------- cookie ---------- */
  var ck = $(".ck");
  if(ck){
    var stored = null;
    try{ stored = localStorage.getItem("gv-cookie"); }catch(e){}
    if(!stored){ setTimeout(function(){ ck.classList.add("show"); }, 1400); }
    else ck.style.display = "none";
    ck.addEventListener("click", function(e){
      var b = up(e, "[data-ck]");
      if(!b) return;
      try{ localStorage.setItem("gv-cookie", b.getAttribute("data-ck")); }catch(err){}
      ck.classList.remove("show");
      setTimeout(function(){ ck.style.display = "none"; }, 520);
    });
  }
})();
