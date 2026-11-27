import{$ as v,H as Me,C as A,I as fe,A as he,M as _,k as P,r as C,g as X,p as Ee,L as pe,m as le,c as K,n as Re,b as we,j as Le,s as Se,o as _e,F as Ae,e as $e,h as ke,q as V,a as ce}from"./shell-oQVVJnJy.js";const G=t=>{const s=t.replace("#",""),d=parseInt(s.length===3?s.split("").map(o=>o+o).join(""):s,16);return[(d>>16&255)/255,(d>>8&255)/255,(d&255)/255]},De=`#version 300 es
in vec2 p; out vec2 vUv;
void main(){ vUv = p*0.5+0.5; gl_Position = vec4(p,0.,1.); }`,Ie=`#version 300 es
precision highp float;
in vec2 vUv; out vec4 o;
uniform sampler2D uA, uB;
uniform vec2 uRes, uVid, uFocus, uPtr;
uniform float uZoom, uMix, uTime, uDpr;
uniform vec3 uLift, uGamma, uGain, uShadow, uMid, uHigh, uHalCol;
uniform float uContrast, uSat, uMap, uGrain, uGrainSize, uHal, uAb, uVig, uDepth, uStyleMix, uStyleScale, uLensR, uPtrOn;
uniform int uStyle, uLens;

vec3 src(vec2 uv, float lod){ return mix(textureLod(uA, uv, lod).rgb, textureLod(uB, uv, lod).rgb, uMix); }
float lum(vec3 c){ return dot(c, vec3(.299,.587,.114)); }
float hash(vec2 p){ vec3 p3 = fract(vec3(p.xyx)*.1031); p3 += dot(p3, p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
float bayer4(vec2 p){
  int x = int(mod(p.x,4.)), y = int(mod(p.y,4.));
  int m[16] = int[16](0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5);
  return float(m[y*4+x])/16.;
}

void main(){
  float ar = uRes.x/uRes.y, vr = uVid.x/uVid.y;
  vec2 s = ar > vr ? vec2(1., vr/ar) : vec2(ar/vr, 1.);
  vec2 uv = (vUv-.5)*s/uZoom + uFocus;
  vec2 fc = vUv*uRes; // pixel coords (device px)

  // pointer parallax: luminance as cheap depth
  float l0 = lum(src(uv, 1.));
  uv += uPtr*uDepth*(l0-.35);

  // chromatic aberration (radial)
  vec2 d = (vUv-.5);
  vec2 ab = d*uAb*(.4+dot(d,d)*3.);
  vec3 c = vec3(src(uv+ab,0.).r, src(uv,0.).g, src(uv-ab,0.).b);

  // halation: blurred highlights, warm
  if (uHal > 0.001){
    vec3 b = src(uv,4.)*.5 + src(uv,6.)*.5;
    float h = max(lum(b)-.42, 0.);
    c += uHalCol * h * uHal * 1.6;
  }

  // lens (alt look inside a circle around the pointer)
  float lens = 0.;
  if (uLens > 0 && uPtrOn > 0.){
    vec2 q = (vUv - (uPtr*.5+.5)); q.x *= ar;
    float dd = length(q);
    lens = smoothstep(uLensR, uLensR*.72, dd);
  }

  // grade
  c = pow(max(c + uLift, 0.), 1./max(uGamma, .001)) * uGain;
  c = (c-.5)*uContrast + .5;
  float L = lum(c);
  c = mix(vec3(L), c, uSat);
  if (uMap > 0.){
    vec3 gm = L < .5 ? mix(uShadow, uMid, L*2.) : mix(uMid, uHigh, (L-.5)*2.);
    c = mix(c, gm, uMap);
  }

  // style layer
  float sm = uStyleMix;
  int st = uStyle;
  if (uLens == 1) { sm = mix(sm, 1., lens); if (st == 0) st = 1; }
  if (st != 0 && sm > 0.001){
    float cell = max(2., uStyleScale*uDpr);
    float Ls = lum(c);
    vec3 sc = c;
    if (st == 1){
      vec2 g = fc/cell; vec2 f = fract(g)-.5;
      // rotate 45deg like a print screen
      f = mat2(.7071,-.7071,.7071,.7071)*(fract(mat2(.7071,.7071,-.7071,.7071)*g)-.5);
      float r = sqrt(Ls)*.72;
      float dot_ = smoothstep(r+.08, r-.08, length(f));
      sc = mix(uShadow*.6, uHigh, dot_);
    } else if (st == 2){
      float t = bayer4(floor(fc/max(1.,cell*.5)));
      float q = floor(Ls*4. + t)/3.;
      sc = mix(uShadow*.6, uHigh, clamp(q,0.,1.));
    } else {
      float sl = .86 + .14*sin(fc.y*3.14159/max(1.,uDpr*1.5));
      sc = c*sl;
    }
    c = mix(c, sc, sm);
  }
  if (uLens == 2){ // thermal
    float Lt = lum(c);
    vec3 th = Lt < .33 ? mix(vec3(.02,.03,.25), vec3(.8,.1,.35), Lt*3.) : Lt < .66 ? mix(vec3(.8,.1,.35), vec3(1.,.7,.1), (Lt-.33)*3.) : mix(vec3(1.,.7,.1), vec3(1.), (Lt-.66)*3.);
    c = mix(c, th, lens);
  } else if (uLens == 3){ // negative; graded through the palette map when one is set (raw RGB invert turns colours garish)
    float Li = 1. - lum(c);
    vec3 neg = uMap > 0. ? (Li < .5 ? mix(uShadow, uMid, Li*2.) : mix(uMid, uHigh, (Li-.5)*2.)) : vec3(Li);
    c = mix(c, neg, lens*.94);
  }
  if (uLens > 0){ float rim = smoothstep(.0,.012,lens)*(1.-smoothstep(.012,.05,lens)); c += rim*.12; }

  // grain: animated, luminance weighted (strongest in the mids)
  float gs = max(1., floor(uGrainSize*uDpr + .5));
  float tq = floor(uTime*24.);
  float n = hash(floor(fc/gs) + vec2(tq*17.31, tq*7.13)) - .5;
  float Lg = lum(c);
  c += n * uGrain * (.4 + 1.2*(1.-abs(Lg-.5)*2.));

  // vignette
  float v = smoothstep(.95, .25, length(d)*1.15);
  c *= mix(1., v, uVig);

  o = vec4(c, 1.);
}`;async function ge(t,s){const d=window.matchMedia("(prefers-reduced-motion: reduce)").matches,o=Array.isArray(s.src)?s.src:[s.src];let a={focus:[.5,.5],zoom:1,playbackRate:1,crossfade:!0,lift:[0,0,0],gamma:[1,1,1],gain:[1,1,1],contrast:1.05,saturation:1,map:void 0,grain:.06,grainSize:1.6,halation:.35,halationColor:"#ffb48a",aberration:.0015,vignette:.35,style:"none",styleMix:0,styleScale:5,depth:.012,lens:"none",lensRadius:.16,...s};const x=()=>{const i=document.createElement("video");return i.muted=!0,i.loop=!0,i.playsInline=!0,i.preload="auto",i.crossOrigin="anonymous",i.setAttribute("muted",""),i.setAttribute("playsinline",""),i.src=o[0],s.poster&&(i.poster=new URL(s.poster,document.baseURI).href),i},f=!!s.external,b=s.autopilot!==!1,h=f||/\.(jpe?g|png|webp|avif)(\?.*)?$/i.test(o[0]),l=h?document.createElement("video"):x(),r=h?document.createElement("video"):x(),u=new Image;let T=!1;h&&!f&&(u.crossOrigin="anonymous",u.src=o[0]);let w=16,R=9;const e=t.getContext("webgl2",{antialias:!1,alpha:!1,powerPreference:"high-performance"}),n=s.pointerTarget||t.parentElement||t;if(!e&&h)return u.style.cssText="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:contrast(1.06) saturate(.92)",t.replaceWith(u),{video:l,webgl:!1,set(){},destroy(){},pointer:()=>({x:0,y:0,on:0}),frame(){}};if(!e)return l.style.cssText="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:contrast(1.08) saturate(.92) brightness(.95)",t.replaceWith(l),l.play().catch(()=>{}),{video:l,webgl:!1,set(){},destroy(){l.pause()},pointer:()=>({x:0,y:0,on:0}),frame(){}};const g=(i,M)=>{const S=e.createShader(i);if(e.shaderSource(S,M),e.compileShader(S),!e.getShaderParameter(S,e.COMPILE_STATUS))throw new Error(e.getShaderInfoLog(S)||"shader");return S},c=e.createProgram();e.attachShader(c,g(e.VERTEX_SHADER,De)),e.attachShader(c,g(e.FRAGMENT_SHADER,Ie)),e.linkProgram(c),e.useProgram(c);const D=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,D),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW);const L=e.getAttribLocation(c,"p");e.enableVertexAttribArray(L),e.vertexAttribPointer(L,2,e.FLOAT,!1,0,0),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0);const m=i=>e.getUniformLocation(c,i),y=i=>{const M=e.createTexture();return e.activeTexture(e.TEXTURE0+i),e.bindTexture(e.TEXTURE_2D,M),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,new Uint8Array([0,0,0,255])),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),M},E=y(0),$=y(1);e.uniform1i(m("uA"),0),e.uniform1i(m("uB"),1);let p={x:0,y:0,tx:0,ty:0,on:0,idle:0};const z=i=>{const M=t.getBoundingClientRect();p.tx=Math.max(-.92,Math.min(.92,(i.clientX-M.left)/M.width*2-1)),p.ty=Math.max(-.92,Math.min(.92,-((i.clientY-M.top)/M.height*2-1))),p.on=1,p.idle=0};n.addEventListener("pointermove",z,{passive:!0});const F=(i,M,S)=>{e.activeTexture(e.TEXTURE0+M),e.bindTexture(e.TEXTURE_2D,i),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,S),e.generateMipmap(e.TEXTURE_2D)};let J=!1;const Q=()=>{J||(J=!0,l.playbackRate=r.playbackRate=a.playbackRate,a.crossfade&&isFinite(l.duration)&&(r.currentTime=l.duration/2),d||(l.play().catch(()=>{}),r.play().catch(()=>{})))};h?f||(u.onload=()=>{for(const[i,M]of[[E,0],[$,1]])e.activeTexture(e.TEXTURE0+M),e.bindTexture(e.TEXTURE_2D,i),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,u),e.generateMipmap(e.TEXTURE_2D);T=!0},u.complete&&u.naturalWidth&&u.onload(null)):(l.addEventListener("loadedmetadata",Q),l.load(),r.load(),l.readyState>=1&&Q());let N=0,W=performance.now(),ee=W,B=1,te=!1,O=!1;const ae=()=>{B=Math.min(window.devicePixelRatio||1,2);const i=t.getBoundingClientRect();t.width=Math.max(2,Math.round(i.width*B)),t.height=Math.max(2,Math.round(i.height*B)),e.viewport(0,0,t.width,t.height)},ie=new ResizeObserver(ae);ie.observe(t),ae();let se=!0;const oe=new IntersectionObserver(i=>{se=i[i.length-1]?.isIntersecting??!0});oe.observe(t);const re=i=>{if(te)return;N=requestAnimationFrame(re);const M=Math.min(.05,(i-W)/1e3);if(W=i,!se||document.hidden)return;p.idle+=M,p.idle>3&&b&&(p.tx=Math.sin(i/2600)*.5,p.ty=Math.sin(i/3700+1.2)*.35,p.on=a.lens==="none"?0:1);const S=1-Math.exp(-5*M);p.x+=(p.tx-p.x)*S,p.y+=(p.ty-p.y)*S;const q=!h&&l.readyState>=2;if(q&&(F(E,0,l),a.crossfade&&r.readyState>=2&&F($,1,r)),h&&!T||!h&&!q&&!O)return;!O&&(h||q)&&(O=!0,setTimeout(()=>s.onReady?.(),0));let ne=0;const U=l.duration;if(!h&&a.crossfade&&isFinite(U)&&U>0){const j=Math.pow(Math.sin(Math.PI*(l.currentTime%U/U)),2),H=Math.pow(Math.sin(Math.PI*(r.currentTime%U/U)),2);ne=r.readyState>=2?H/Math.max(1e-4,j+H):0}const xe={none:0,style:1,thermal:2,invert:3}[a.lens],Te={none:0,halftone:1,dither:2,scan:3}[a.style],I=(j,H)=>e.uniform3f(m(j),H[0],H[1],H[2]);e.uniform2f(m("uRes"),t.width,t.height),e.uniform2f(m("uVid"),f?w:h?u.naturalWidth:l.videoWidth||1920,f?R:h?u.naturalHeight:l.videoHeight||1080),e.uniform2f(m("uFocus"),a.focus[0],a.focus[1]),e.uniform2f(m("uPtr"),p.x,p.y),e.uniform1f(m("uZoom"),h&&!f?a.zoom*(1.04+.03*Math.sin((i-ee)/1e3*.17)):a.zoom),e.uniform1f(m("uMix"),ne),e.uniform1f(m("uTime"),(i-ee)/1e3),e.uniform1f(m("uDpr"),B),I("uLift",a.lift),I("uGamma",a.gamma),I("uGain",a.gain);const k=a.map;I("uShadow",k?G(k.shadow):[0,0,0]),I("uMid",k?G(k.mid):[.5,.5,.5]),I("uHigh",k?G(k.high):[1,1,1]),I("uHalCol",G(a.halationColor)),e.uniform1f(m("uContrast"),a.contrast),e.uniform1f(m("uSat"),a.saturation),e.uniform1f(m("uMap"),k?k.amount:0),e.uniform1f(m("uGrain"),a.grain),e.uniform1f(m("uGrainSize"),a.grainSize),e.uniform1f(m("uHal"),a.halation),e.uniform1f(m("uAb"),a.aberration),e.uniform1f(m("uVig"),a.vignette),e.uniform1f(m("uDepth"),a.depth),e.uniform1f(m("uStyleMix"),a.styleMix),e.uniform1f(m("uStyleScale"),a.styleScale),e.uniform1f(m("uLensR"),a.lensRadius),e.uniform1f(m("uPtrOn"),p.on),e.uniform1i(m("uStyle"),Te),e.uniform1i(m("uLens"),xe),e.drawArrays(e.TRIANGLES,0,3)};return N=requestAnimationFrame(re),{video:l,webgl:!0,pointer:()=>({x:p.x,y:p.y,on:p.on}),frame(i){w=i.width||16,R=i.height||9,e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,E),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,i),e.generateMipmap(e.TEXTURE_2D),T=!0},set(i){a={...a,...i},i.playbackRate&&(l.playbackRate=r.playbackRate=i.playbackRate)},destroy(){te=!0,cancelAnimationFrame(N),ie.disconnect(),oe.disconnect(),n.removeEventListener("pointermove",z),h||(l.pause(),r.pause(),l.removeAttribute("src"),r.removeAttribute("src"))}}}const Ue=1920,He=1080;async function Pe(){const t=v(".hero"),s=v(".hero__stage"),d=v(".hero__poster img"),o=v("[data-mask]"),a=v("[data-ring]"),x=()=>t.clientWidth<760,f=()=>x()?{focus:P.hero.focusMobile,zoom:P.hero.zoomMobile}:{focus:P.hero.focus,zoom:P.hero.zoom};let b=null;const h=()=>{const y=f();Ee(d,o.clientWidth,o.clientHeight,Ue,He,y.focus,y.zoom),b?.set({focus:y.focus,zoom:y.zoom})};h(),new ResizeObserver(h).observe(t);const l=new Date,r=Me[(l.getDay()+6)%7],u=l.getHours()*60+l.getMinutes(),T=y=>{const[E,$]=y.split(":").map(Number);return E*60+$};v("[data-walkins]").textContent=r.open&&u<T(r.close)?`Open till ${r.close}`:"Closed today · Tue–Sat";const w=Math.ceil((new Date(A.flashDay.date).getTime()-l.getTime())/864e5);v("[data-flashin]").textContent=w>0?`in ${w} day${w>1?"s":""}`:"Today",v("[data-intoday]").textContent=fe.map(y=>he.find(E=>E.id===y).name.split(" ")[0]).join(" · ");try{b=await ge(s,{...P.hero,...f(),src:window.innerWidth<760?_.heroMobile:_.hero,poster:_.heroPoster,pointerTarget:t,onReady:()=>t.classList.add("is-live")}),b.webgl||t.classList.add("is-live","no-gl")}catch(y){console.warn("hero treatment unavailable",y)}let R=0,e=0,n=0,g=0,c=10,D=!0,L=0;t.addEventListener("pointermove",y=>{const E=o.getBoundingClientRect();n=y.clientX-E.left,g=y.clientY-E.top,c=0},{passive:!0}),new IntersectionObserver(y=>{D=y[0].isIntersecting}).observe(t);const m=()=>Math.min(o.clientWidth,o.clientHeight)*(x()?.22:.17);return C()?(o.style.setProperty("--r","0px"),b):(X.ticker.add((y,E)=>{if(!D)return;const $=Math.min(.05,E/1e3);c+=$;const p=o.clientWidth,z=o.clientHeight;c>2.5&&(n=p*(.5+.34*Math.sin(y*.37)),g=z*(.48+.16*Math.sin(y*.53+1)));const F=1-Math.exp(-$*7);R+=(n-R)*F,e+=(g-e)*F,L+=((t.classList.contains("is-live")?m():0)-L)*(1-Math.exp(-$*3)),o.style.setProperty("--mx",`${R.toFixed(1)}px`),o.style.setProperty("--my",`${e.toFixed(1)}px`),o.style.setProperty("--r",`${L.toFixed(1)}px`),a.style.transform=`translate3d(${R}px, ${e}px, 0)`,a.style.width=a.style.height=`${L*2+14}px`}),b)}async function Fe(t,s){const d=s.keep??36,o=new Array(s.count).fill(null),a=new Set;let x=0,f=-1,b=!1,h=!1;const l=!!document.createElement("canvas").getContext("webgl2");let r=null,u=null;l?r=await ge(t,{...s.treat,src:"frame.webp",external:!0}):(u=t.getContext("2d"),t.style.filter="contrast(1.08) saturate(.9) brightness(.95)");const T=n=>{if(n<0||n>=s.count||o[n]||a.has(n))return;a.add(n);const g=new Image;g.decoding="async",g.src=s.url(n),g.decode().then(()=>{a.delete(n),b||(o[n]=g)}).catch(()=>a.delete(n))};for(let n=0;n<s.count;n+=8)T(n);const w=n=>{if(r)r.frame(n);else if(u){const g=t.getBoundingClientRect();t.width=Math.round(g.width),t.height=Math.round(g.height);const c=Math.max(t.width/n.naturalWidth,t.height/n.naturalHeight),D=n.naturalWidth*c,L=n.naturalHeight*c;u.drawImage(n,(t.width-D)/2,(t.height-L)/2,D,L)}};let R=0;const e=()=>{if(b)return;R=requestAnimationFrame(e);const n=Math.round(x);for(let c=0;c<=d&&a.size<6;c++)T(n+c),c&&T(n-c);if(Math.random()<.05)for(let c=0;c<s.count;c++)o[c]&&Math.abs(c-n)>d*2&&c%8&&(o[c]=null);let g=-1;for(let c=0;c<16;c++){if(o[n+c]){g=n+c;break}if(o[n-c]){g=n-c;break}}g>=0&&g!==f&&(f=g,w(o[g]),h||(h=!0,s.onFirst?.()))};return R=requestAnimationFrame(e),{treated:r,set(n){x=Math.max(0,Math.min(1,n))*(s.count-1)},destroy(){b=!0,cancelAnimationFrame(R),r?.destroy(),o.fill(null)}}}const Y=[{in:0,out:.16,pos:"tr"},{in:.25,out:.39,pos:"bl"},{in:.52,out:.67,pos:"tl"},{in:.8,out:1.01,pos:"l"}],ue=[.08,.32,.6,.9],ze=[_.livingFlash,_.station,_.shipWheel,_.flashSheet];function Be(){const t=v("#sheet"),s=A.chapter;if(v("[data-beats]").innerHTML=s.beats.map((r,u)=>`
    <article class="beat beat--${Y[u].pos}" data-beat="${u}">
      <p class="beat__k">${r.k}</p>
      <h3 class="beat__t">${le(r.t).split("<br>").map((T,w)=>`<span class="bl"><span style="--d:${w*.08}s">${T}</span></span>`).join("")}</h3>
      <p class="beat__b">${r.b}</p>
      ${u===3?`<a class="btn btn--red" href="${pe.book}" data-pay="deposit" data-draftly-stripe>Book with a £60 deposit</a>`:""}
    </article>`).join(""),v("[data-rail]").innerHTML=s.rail.map((r,u)=>`<li style="--at:${ue[u]}"><span>${r}</span></li>`).join(""),C()){t.classList.add("is-static"),v("[data-static]").innerHTML=s.beats.map((r,u)=>`<div class="st"><div class="st__img ph"><img src="${ze[u]}" alt="" loading="lazy"></div><div><p class="eyebrow">${r.k}</p><h3 class="h3">${le(r.t)}</h3><p class="lead">${r.b}</p></div></div>`).join("");return}let d=v(".chapter__stage");const o=K("[data-beat]"),a=K("[data-rail] li"),x=v("[data-drop]");let f=null,b=0,h=!1;const l=async()=>{f||h||(h=!0,f=await Fe(d,{count:_.seqCount,url:r=>`${_.seqDir}f${String(r+1).padStart(3,"0")}.webp`,treat:{...P.chapter,focus:[.5,.5],zoom:1,pointerTarget:t},onFirst:()=>t.classList.add("is-live")}),h=!1,f.set(b))};new IntersectionObserver(r=>{if(r[0].isIntersecting)l();else if(f){f.destroy(),f=null,t.classList.remove("is-live");const u=d.cloneNode();d.replaceWith(u),d=u}},{rootMargin:"50% 0px 50% 0px"}).observe(t),Re.create({trigger:t,start:"top top",end:"bottom bottom",scrub:!0,onUpdate:r=>{b=r.progress,f||l(),f?.set(b),x.style.top=`${b*100}%`,o.forEach((u,T)=>u.classList.toggle("on",b>=Y[T].in&&b<Y[T].out)),a.forEach((u,T)=>u.classList.toggle("on",b>=ue[T]-.08))}})}we("home");const de=["Walk-ins Tue–Sat","18+ · ID every time","1 needle per client, every time","14 years on Northdown Road","1,200 designs drawn","Free touch-up within 3 months"].map(t=>`<span>${t}</span><i>✦</i>`).join("");v("[data-rope]").innerHTML=de+de;const ye=new Set,ve={},Z=()=>{v("[data-flash]").innerHTML=V.list.map((t,s)=>{const d=ye.has(t.id),o=ve[t.id]||"forearm",a=V.sizes.find(x=>x.id===o).price;return`<li class="sheet${d?" is-taken":""}" style="--tilt:${[-1.6,1.2,-.8][s]}deg" data-reveal data-reveal-delay="${s*.08}">
      <div class="sheet__img ph"><img src="${_[t.img]}" alt="Flash design: ${t.name}" loading="lazy" /><i class="tack tack--l"></i><i class="tack tack--r"></i>${d?'<span class="stamp">Claimed</span>':""}</div>
      <div class="sheet__meta"><span class="sheet__no">No. ${t.no}</span><h3>${t.name}</h3><span class="sheet__by">by ${t.artist}</span></div>
      <div class="sizes" role="group" aria-label="Size for ${t.name}">${V.sizes.map(x=>`<button type="button" data-f="${t.id}" data-size="${x.id}" aria-pressed="${x.id===o}" ${d?"disabled":""}>${x.label}<small>${ce(x.price,"GBP")}</small></button>`).join("")}</div>
      <button type="button" class="btn ${d?"btn--paper":"btn--black"} sheet__claim" data-claim="${t.id}" data-pay="${t.id}" data-draftly-stripe ${d?"disabled":""}>${d?A.flash.taken:`${A.flash.claim} · ${ce(a,"GBP")}`}</button>
    </li>`}).join("")};Z();document.addEventListener("click",async t=>{const s=t.target.closest("[data-size]");if(s){ve[s.dataset.f]=s.dataset.size,Z(),me();return}const d=t.target.closest("[data-claim]");if(!d)return;const o=d.dataset.claim,a=Le.items.find(f=>f.id===o);if(a?.checkoutUrl){location.href=a.checkoutUrl;return}if(d.disabled=!0,await Se()){ye.add(o),Z(),me();const f=v(`[data-claim="${o}"]`).closest("li");f.insertAdjacentHTML("beforeend",`<p class="sheet__ok" role="status">${A.flash.ok} <a href="${pe.book}?type=flash">Book it →</a></p>`),C()||X.from(f.querySelector(".stamp"),{scale:2.4,opacity:0,rotate:-30,duration:.5,ease:"back.out(2)"})}else d.disabled=!1});const me=()=>X.set(K("[data-flash] [data-reveal]"),{opacity:1,y:0});v("[data-alist]").innerHTML=he.map(t=>`<li data-reveal><span class="mono" aria-hidden="true">${t.mono}</span><div><b>${t.name}</b><small>${t.role} · ${t.styles.join(", ")}</small></div><em class="${t.open?"open":"wait"}">${fe.includes(t.id)?"In today":t.open?"Books open":"Waitlist"}</em></li>`).join("");v("[data-rules]").innerHTML=A.flashDay.rules.map(t=>`<li>${t}</li>`).join("");const Ge=v("[data-count-row]"),be=()=>{let t=Math.max(0,new Date(A.flashDay.date).getTime()-Date.now())/1e3;const s=[Math.floor(t/86400),Math.floor((t%=86400)/3600),Math.floor((t%=3600)/60),Math.floor(t%60)];Ge.innerHTML=s.map((d,o)=>`<div><b>${String(d).padStart(2,"0")}</b><small>${["days","hrs","min","sec"][o]}</small></div>`).join("")};be();setInterval(be,1e3);_e(v("[data-news]"),Ae.endpoint,A.flashDay.ok,A.flashDay.err);Be();$e();const Ce=ke();C()||(X.set(".hero__star",{scale:0,rotate:-90}),Ce.to(".hero__star",{scale:1,rotate:0,duration:.9,ease:"back.out(2.4)"},1.4));Pe();
