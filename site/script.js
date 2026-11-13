
(function(){
  "use strict";
  var LANGS = ["it","en"];

  /* ---------- lingua ---------- */
  function currentLang(){
    try{ var s = localStorage.getItem("gv-lang"); if(LANGS.indexOf(s)>-1) return s; }catch(e){}
    return (navigator.language||"it").toLowerCase().indexOf("it")===0 ? "it" : "en";
  }
  function applyLang(l){
    document.documentElement.setAttribute("lang", l);
    var nodes = document.querySelectorAll("[data-it]");
    for(var i=0;i<nodes.length;i++){
      var v = nodes[i].getAttribute("data-"+l);
      if(v!==null) nodes[i].innerHTML = v;
    }
    var ph = document.querySelectorAll("[data-ph-it]");
    for(var j=0;j<ph.length;j++){
      var p = ph[j].getAttribute("data-ph-"+l);
      if(p!==null) ph[j].setAttribute("placeholder", p);
    }
    var btns = document.querySelectorAll(".lang button");
    for(var k=0;k<btns.length;k++){
      btns[k].classList.toggle("on", btns[k].getAttribute("data-lang")===l);
    }
    try{ localStorage.setItem("gv-lang", l); }catch(e){}
  }
  applyLang(currentLang());
  document.addEventListener("click", function(e){
    var b = e.target.closest ? e.target.closest(".lang button") : null;
    if(b) applyLang(b.getAttribute("data-lang"));
  });

  /* ---------- header ---------- */
  var hd = document.querySelector(".hd");
  function onScroll(){ if(hd) hd.classList.toggle("solid", window.scrollY > 40); }
  onScroll(); window.addEventListener("scroll", onScroll, {passive:true});

  var burger = document.querySelector(".burger"), nav = document.querySelector(".nav");
  if(burger && nav){
    burger.addEventListener("click", function(){
      var open = nav.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.style.overflow = open ? "hidden" : "";
    });
    nav.addEventListener("click", function(e){
      if(e.target.tagName === "A"){ nav.classList.remove("open"); document.body.style.overflow=""; }
    });
  }

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- reveal ---------- */
  var rv = document.querySelectorAll(".rv");
  if(reduce || !("IntersectionObserver" in window)){
    for(var r=0;r<rv.length;r++) rv[r].classList.add("in");
  } else {
    var io = new IntersectionObserver(function(en){
      en.forEach(function(x){ if(x.isIntersecting){ x.target.classList.add("in"); io.unobserve(x.target); } });
    }, {rootMargin:"0px 0px -8% 0px", threshold:0.08});
    for(var q=0;q<rv.length;q++) io.observe(rv[q]);
  }

  /* ---------- parallasse ---------- */
  var pxNodes = document.querySelectorAll("[data-px]");
  if(!reduce && pxNodes.length){
    var ticking = false;
    function px(){
      var vh = window.innerHeight;
      for(var i=0;i<pxNodes.length;i++){
        var n = pxNodes[i], rect = n.getBoundingClientRect();
        if(rect.bottom < -200 || rect.top > vh + 200) continue;
        var sp = parseFloat(n.getAttribute("data-px")) || 0.12;
        var mid = rect.top + rect.height/2 - vh/2;
        n.style.transform = "translate3d(0," + (-mid*sp).toFixed(2) + "px,0)";
      }
      ticking = false;
    }
    window.addEventListener("scroll", function(){ if(!ticking){ ticking=true; requestAnimationFrame(px); } }, {passive:true});
    window.addEventListener("resize", px);
    px();
  }

  /* ---------- alone che segue il cursore ---------- */
  var halo = document.querySelector(".hero-halo");
  if(halo && !reduce && window.matchMedia("(pointer:fine)").matches){
    var hx=0.5, hy=0.5, cx=0.5, cy=0.5, host = halo.parentElement;
    host.addEventListener("mousemove", function(e){
      var b = host.getBoundingClientRect();
      hx = (e.clientX - b.left)/b.width; hy = (e.clientY - b.top)/b.height;
    });
    (function loop(){
      cx += (hx-cx)*0.06; cy += (hy-cy)*0.06;
      halo.style.left = (cx*100).toFixed(2)+"%";
      halo.style.top  = (cy*100).toFixed(2)+"%";
      requestAnimationFrame(loop);
    })();
  }

  /* ---------- transizione di pagina ---------- */
  var veil = document.querySelector(".veil");
  if(veil){
    requestAnimationFrame(function(){ veil.classList.add("off"); });
    document.addEventListener("click", function(e){
      var a = e.target.closest ? e.target.closest("a") : null;
      if(!a) return;
      var href = a.getAttribute("href") || "";
      if(!href || href.charAt(0)==="#" || a.target==="_blank" || href.indexOf("mailto:")===0 || href.indexOf("tel:")===0) return;
      if(a.hostname && a.hostname !== window.location.hostname) return;
      if(reduce) return;
      e.preventDefault();
      veil.classList.remove("off"); veil.classList.add("on");
      setTimeout(function(){ window.location.href = href; }, 430);
    });
    window.addEventListener("pageshow", function(){ veil.classList.remove("on"); veil.classList.add("off"); });
  }

  /* ---------- email composta lato client ---------- */
  var USER = "info", DOM = "gv" + "-" + "studio" + "." + "it";
  var ADDR = USER + String.fromCharCode(64) + DOM;
  var mails = document.querySelectorAll("[data-mail]");
  for(var m=0;m<mails.length;m++){
    mails[m].setAttribute("href", "mail" + "to:" + ADDR);
    if(mails[m].getAttribute("data-mail") === "text") mails[m].textContent = ADDR;
  }
  var form = document.querySelector("form[data-formsubmit]");
  if(form){
    form.setAttribute("action", "https://formsubmit.co/" + ADDR);
    form.addEventListener("submit", function(){
      var b = form.querySelector("button[type=submit]");
      if(b){ b.disabled = true; b.querySelector("span").textContent = document.documentElement.lang==="en" ? "Sending" : "Invio in corso"; }
    });
  }

  /* ---------- cookie ---------- */
  var ck = document.querySelector(".ck");
  if(ck){
    var stored = null;
    try{ stored = localStorage.getItem("gv-cookie"); }catch(e){}
    if(!stored){ setTimeout(function(){ ck.classList.add("show"); }, 900); }
    ck.addEventListener("click", function(e){
      var b = e.target.closest ? e.target.closest("[data-ck]") : null;
      if(!b) return;
      try{ localStorage.setItem("gv-cookie", b.getAttribute("data-ck")); }catch(err){}
      ck.classList.remove("show");
      setTimeout(function(){ ck.style.display="none"; }, 520);
    });
  }
})();
