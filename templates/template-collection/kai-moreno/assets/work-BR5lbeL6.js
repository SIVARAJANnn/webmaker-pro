import{m as b,D as y,E as w,S as m,P as d,B as h,F as u,i as x,c as k,t as S,u as T,x as j,d as A,f as E,h as q,j as F,C as L,A as H,e,b as v,a as M,G as W,g as C}from"./sections-BaDaZOlX.js";b("work");const i=document.getElementById("main"),r=L.work;let p=null;const R=()=>{const a=location.hash.match(/^#\/([a-z0-9-]+)/i);return a?a[1]:""};function O(){return`
  <section class="page-h" aria-labelledby="pg-h">
    <div class="container">
      <p class="idx mono" data-reveal>(01) <span>Work</span></p>
      <h1 id="pg-h" data-decode>${M(r.pageTitle)}</h1>
      <p class="sec-sub" data-reveal>${e(r.pageSub)}</p>
      <div class="filters" role="group" aria-label="Filter projects" data-reveal>
        ${r.filters.map((a,n)=>`<button type="button" class="chipbtn mono" data-filter="${e(a)}" aria-pressed="${n===0}">${e(a)}</button>`).join("")}
      </div>
    </div>
  </section>
  <section class="sec work work-page" aria-label="Projects">
    <div class="container">
      <ul class="rows" role="list">${W(d)}</ul>
      <p class="rows-empty mono" hidden>No projects in this filter yet.</p>
    </div>
  </section>
  ${v("home")}`}function P(a){const n=d.indexOf(a),l=d[(n+1)%d.length],t=r.labels;return`
  <article class="case" aria-labelledby="case-h">
    <header class="case-h container">
      <a class="back mono" href="work.html#/" data-reveal><span aria-hidden="true">←</span> ${e(r.back)}</a>
      <p class="idx mono" data-reveal>${a.n} / ${String(d.length).padStart(2,"0")} <span>${e(a.kind)}</span></p>
      <h1 id="case-h" data-decode>${e(a.title)}</h1>
      <p class="case-sum" data-reveal>${e(a.summary)}</p>
    </header>

    <div class="case-hero" data-reveal>
      <div class="case-img"><img src="${a.img}" alt="${e(a.title)}: ${e(a.summary)}" style="object-position:${a.pos}" data-parallax decoding="async"></div>
      <i class="pc tl"></i><i class="pc tr"></i><i class="pc bl"></i><i class="pc br"></i>
      <span class="case-fig mono">FIG.${a.n} — ${e(a.title.toUpperCase())}</span>
    </div>

    <section class="container case-meta" aria-label="Project facts">
      <dl data-reveal>
        <div><dt class="mono">${t.client}</dt><dd>${e(a.client)}</dd></div>
        <div><dt class="mono">${t.role}</dt><dd>${e(a.role)}</dd></div>
        <div><dt class="mono">${t.year}</dt><dd>${a.year}</dd></div>
        <div><dt class="mono">${t.stack}</dt><dd>${e(a.stack)}</dd></div>
      </dl>
    </section>

    <section class="container case-brief">
      <p class="idx mono" data-reveal>${t.brief}</p>
      <div>${a.brief.map((s,o)=>`<p class="${o===0?"lede lede-l":"lede"}" data-reveal>${e(s)}</p>`).join("")}</div>
    </section>

    <section class="container case-steps" aria-label="${t.approach}">
      <p class="idx mono" data-reveal>${t.approach}</p>
      <ol>${a.steps.map((s,o)=>`<li data-reveal data-reveal-delay="${(o*.1).toFixed(1)}"><span class="mono n">0${o+1}</span><h3>${e(s.t)}</h3><p>${e(s.d)}</p></li>`).join("")}</ol>
    </section>

    <section class="case-stats" aria-label="${t.results}">
      <div class="container">
        <p class="idx mono" data-reveal>${t.results}</p>
        <ul>${a.stats.map(s=>`<li data-reveal><b><span data-count="${s.n}" data-decimals="${s.decimals??0}" data-suffix="${e(s.suffix)}" data-prefix="${e(s.prefix??"")}">${s.prefix??""}0${s.suffix}</span></b><span class="mono">${e(s.l)}</span></li>`).join("")}</ul>
      </div>
    </section>

    <section class="container case-frames" aria-label="${t.gallery}">
      ${a.frames.map((s,o)=>`<figure data-reveal data-reveal-delay="${(o*.1).toFixed(1)}"><div class="fr-mask"><img src="${s}" alt="" loading="lazy" decoding="async" data-parallax></div><figcaption class="mono">FRAME ${o+1}/${a.frames.length}</figcaption></figure>`).join("")}
    </section>

    <section class="container case-quote" data-reveal>
      <blockquote><p>“${e(a.quote.text)}”</p><footer class="mono">${e(a.quote.by)}</footer></blockquote>
    </section>

    <a class="next" href="work.html#/${l.slug}" data-cursor="view" aria-label="${e(r.next)}: ${e(l.title)}">
      <span class="next-img" aria-hidden="true"><img src="${l.img}" alt="" loading="lazy" decoding="async" style="object-position:${l.pos}"></span>
      <span class="container next-in">
        <span class="mono">${e(r.next)} — ${l.n}</span>
        <strong><span data-scramble>${e(l.title)}</span></strong>
        <span class="next-ar" aria-hidden="true">${H}</span>
      </span>
    </a>
  </article>
  ${v("home")}`}function B(){const a=Array.from(i.querySelectorAll("[data-filter]")),n=Array.from(i.querySelectorAll(".row")),l=i.querySelector(".rows-empty");a.forEach(t=>t.addEventListener("click",()=>{a.forEach(c=>c.setAttribute("aria-pressed",String(c===t)));const s=t.dataset.filter;let o=0;n.forEach(c=>{const $=s==="All"||c.dataset.tag===s;c.hidden=!$,$&&(o++,C.fromTo(c,{opacity:0,y:16},{opacity:1,y:0,duration:.6,delay:o*.05,ease:"power3.out",overwrite:"auto"}))}),l&&(l.hidden=o>0),m.refresh()}))}function g(){w(),p?.destroy(),p=null,m.getAll().forEach(s=>s.kill());const a=R(),n=d.find(s=>s.slug===a);i.innerHTML=n?P(n):O(),document.title=n?`${n.title} — ${h.name}`:`Work — ${h.name}`,u?u.scrollTo(0,{immediate:!0}):window.scrollTo(0,0),x(i),k(i),S(i);const l=i.querySelector(".rows");l&&(T(l),B()),j(i),A(i),E(i),q(i);const t=i.querySelector(".band");t&&F(t).then(s=>{p=s}),requestAnimationFrame(()=>m.refresh())}g();let f=location.hash;window.addEventListener("hashchange",()=>{location.hash!==f&&(f=location.hash,!(location.hash&&!location.hash.startsWith("#/"))&&y(g))});
