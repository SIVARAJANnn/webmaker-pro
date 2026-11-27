import{m as y,A as $,b as h,e as t,a as f,C as m,r as S,g as q,i as w,c as x,d as C,f as E,h as k,j as L,k as j,S as T}from"./sections-BaDaZOlX.js";y("contact");const i=document.getElementById("main"),s=m.contact.form,g=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;async function A(e){return!0}i.innerHTML=`
  ${h("contact")}
  <section class="sec brief" id="brief" aria-labelledby="brief-h">
    <div class="container brief-grid">
      <div class="brief-form" data-reveal>
        <p class="idx mono">(02) <span>${t(s.title)}</span></p>
        <h2 id="brief-h" data-decode>${f("Send the *short version*.")}</h2>
        <form novalidate data-state="form" aria-describedby="brief-h">
          <div class="f-row">
            <label class="field"><span class="mono">${t(s.name)}</span><input name="name" autocomplete="name" required aria-describedby="e-name"><small class="err" id="e-name" role="alert"></small></label>
            <label class="field"><span class="mono">${t(s.email)}</span><input name="email" type="email" autocomplete="email" required aria-describedby="e-email"><small class="err" id="e-email" role="alert"></small></label>
          </div>
          <fieldset class="field">
            <legend class="mono">${t(s.type)}</legend>
            <div class="opts">${s.types.map((e,a)=>`<label class="opt"><input type="radio" name="type" value="${t(e)}"${a===0?" checked":""}><span>${t(e)}</span></label>`).join("")}</div>
          </fieldset>
          <label class="field"><span class="mono">${t(s.budget)}</span>
            <select name="budget">${s.budgets.map((e,a)=>`<option${a===1?" selected":""}>${t(e)}</option>`).join("")}</select>
          </label>
          <label class="field"><span class="mono">${t(s.message)}</span><textarea name="message" rows="5" required placeholder="${t(s.placeholder)}" aria-describedby="e-message"></textarea><small class="err" id="e-message" role="alert"></small></label>
          <p class="err send-err" role="alert"></p>
          <span data-magnetic class="mag"><button class="pill solid lg" type="submit"><span class="lbl">${t(s.button)}</span> <span class="arrow" aria-hidden="true">${$}</span></button></span>
        </form>
        <div class="success" role="status" hidden>
          <span class="tick" aria-hidden="true">✓</span>
          <p>${t(s.success)}</p>
          <button type="button" class="pill ghost" data-again>${t(s.again)}</button>
        </div>
      </div>
      <aside class="brief-side" aria-label="Details">
        <dl data-reveal>${m.contact.side.map(e=>`<div><dt class="mono">${t(e.k)}</dt><dd>${t(e.v)}</dd></div>`).join("")}</dl>
        <p class="mono side-clock" data-reveal>LISBON <b data-clock>--:--:--</b></p>
      </aside>
    </div>
  </section>
  <section class="sec faq" aria-labelledby="faq-h">
    <div class="container faq-grid">
      <div><p class="idx mono" data-reveal>(03) <span>FAQ</span></p><h2 id="faq-h" data-decode>${f("Before you *write*")}</h2></div>
      <div class="faq-list">${m.contact.faq.items.map((e,a)=>`<details data-reveal data-reveal-delay="${(a*.06).toFixed(2)}"><summary><span>${t(e.q)}</span><i aria-hidden="true"></i></summary><p>${t(e.a)}</p></details>`).join("")}</div>
    </div>
  </section>`;const n=i.querySelector("form"),o=i.querySelector(".success");function d(e,a){const l=n.querySelector(`#e-${e}`),r=n.querySelector(`[name="${e}"]`);l&&(l.textContent=a),r?.setAttribute("aria-invalid",a?"true":"false")}n.addEventListener("submit",async e=>{e.preventDefault();const a=new FormData(n),l=String(a.get("name")||"").trim(),r=String(a.get("email")||"").trim(),p=String(a.get("message")||"").trim();if(d("name",l?"":s.errors.name),d("email",g.test(r)?"":s.errors.email),d("message",p.length>=8?"":s.errors.message),!l||!g.test(r)||p.length<8){n.querySelector('[aria-invalid="true"]')?.focus();return}const c=n.querySelector('button[type="submit"]'),u=c.querySelector(".lbl");c.disabled=!0,u.textContent=s.sending;const v=await A({type:a.get("type"),budget:a.get("budget"),at:new Date().toISOString()});c.disabled=!1,u.textContent=s.button;const b=n.querySelector(".send-err");if(!v){b.textContent=s.errors.send;return}b.textContent="",n.hidden=!0,o.hidden=!1,S()||q.from(o.children,{opacity:0,y:16,duration:.6,stagger:.08,ease:"power3.out"})});n.addEventListener("input",e=>{const a=e.target.name;a&&n.querySelector(`#e-${a}`)&&d(a,"")});o.querySelector("[data-again]")?.addEventListener("click",()=>{n.reset(),n.hidden=!1,o.hidden=!0});w(i);x(i);C(i);E(i);k(i);L(i.querySelector(".band"));j();window.addEventListener("load",()=>T.refresh());
