(() => {
  const root = document.documentElement;

  // language: EN by default, remembered per viewer
  let lang = 'zh';  // Chinese first: this version is for readers in China
  try { lang = localStorage.getItem('jw:lang2') || 'zh'; } catch (e) {}
  const setLang = l => {
    lang = l; root.dataset.lang = l;
    document.querySelectorAll('.lang [data-l]').forEach(s => s.toggleAttribute('aria-current', s.dataset.l === l));
    try { localStorage.setItem('jw:lang2', l); } catch (e) {}
  };
  setLang(lang);
  document.querySelectorAll('.lang').forEach(b => b.addEventListener('click', () => setLang(lang === 'en' ? 'zh' : 'en')));

  // cover: fit the 1920×1080 artboard inside the screen
  const art = document.querySelector('.art'), cover = document.querySelector('.cover');
  const bar = document.querySelector('.bar');
  const first = document.querySelector('main');
  // inner pages: the same grid paper at the same scale as under the homepage cover, and the same sheet edges
  const inner = () => {
    const vw = root.clientWidth, vh = root.clientHeight;
    const bh = bar ? bar.offsetHeight : 0;  // same scale as the homepage cover (fitted below the bar, 71 units of overhang)
    const s = Math.min(vw / 1920, (vh - bh - 8) / (1080 + 71)), L = (vw - 1920 * s) / 2;
    document.body.style.backgroundSize = `${359 * s}px ${91 * s}px`;
    document.body.style.backgroundPosition = `${L + 37 * s}px 0px`;
    first.style.marginLeft = (L + 46 * s) + 'px';
    first.style.marginRight = '0px';
    first.style.width = (1817 * s) + 'px';
  };
  const fit = () => {
    if (!art) { if (first) inner(); return; }
    // the fixed top bar takes its own band: the artboard is fitted and centred in the space below it
    const bh = bar ? bar.offsetHeight : 0;
    cover.style.paddingTop = bh + 'px';
    // some cover layers hang above the artboard (top < 0): fit those too, so nothing sits under the bar
    let over = 0;
    art.querySelectorAll('.ly').forEach(el => { over = Math.max(over, -el.offsetTop); });
    const gap = 8, avail = cover.clientHeight - bh - gap;
    const s = Math.min(cover.clientWidth / 1920, avail / (1080 + over));
    const y0 = bh + gap + Math.max(0, (avail - (1080 + over) * s) / 2) + over * s;  // artboard top edge
    art.style.top = (y0 + 540 * s) + 'px';
    art.style.transform = `translate(-50%,-50%) scale(${s})`;
    // nothing on the cover is cut off: push the first section below whatever hangs past the cover
    first.style.marginTop = '';
    const cb = cover.getBoundingClientRect().bottom;
    let low = cb;
    art.querySelectorAll('.ly').forEach(el => { low = Math.max(low, el.getBoundingClientRect().bottom); });
    const pad = parseFloat(getComputedStyle(first).marginTop);
    if (low - cb + 40 > pad) first.style.marginTop = (low - cb + 40) + 'px';
    // the content sheet lines up with the calendar sheet's left and right edges (art x 46 → 1863)
    const ar = art.getBoundingClientRect();
    first.style.marginLeft = (ar.left + 46 * s) + 'px';
    first.style.marginRight = '0px';
    first.style.width = (1817 * s) + 'px';
    // the cover's paper continues to the foot of the page
    const artBottom = art.getBoundingClientRect().bottom + scrollY;
    const foot = document.querySelector('footer').getBoundingClientRect().bottom + scrollY;
    const need = (foot - artBottom) / s + 40;
    art.querySelectorAll('.extb').forEach(e => { e.style.height = need + 'px'; });
  };
  fit(); addEventListener('resize', fit); addEventListener('load', fit);
  document.fonts && document.fonts.ready.then(fit);

  // cover stickers lift on hover, together with their shadows
  document.querySelectorAll('.ly.lift').forEach(el => {
    const g = [...document.querySelectorAll(`[data-g="${el.dataset.g}"]`)];
    const on = () => g.forEach(x => x.classList.add('up')), off = () => g.forEach(x => x.classList.remove('up'));
    el.addEventListener('mouseenter', on); el.addEventListener('mouseleave', off);
    el.addEventListener('focus', on); el.addEventListener('blur', off);
  });

  if (bar) bar.classList.add('on');

  // ---- cover motion (from the course-portfolio homepage) ----
  if (art) {
    // the lettering and the two octopus stickers drift gently, each on its own slow rhythm
    const F = {8:[6,-6,0,0],9:[5.5,-5,1,0],10:[6.5,-4,-1,0],11:[7,-5,0,0],12:[7,-5,0,0],15:[6,-4,1,0],16:[5,-7,0,0],21:[8,-4,0,0],
               14:[4.5,-9,0,1.6],20:[5.2,-10,0,-1.8]};
    Object.entries(F).forEach(([n,[t,dy,dx,dr]],i)=>art.querySelectorAll(`[data-g="L${n}"]`).forEach(e=>{
      e.classList.add('drift'); e.style.setProperty('--t',t+'s'); e.style.setProperty('--d',(-i*.83)+'s');
      e.style.setProperty('--dy',dy+'px'); e.style.setProperty('--dx',dx+'px'); e.style.setProperty('--dr',dr+'deg')}));
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tween=(ms,f)=>new Promise(res=>{const t0=performance.now();
      const k=now=>{const t=Math.min(1,(now-t0)/ms); f(t); t<1?requestAnimationFrame(k):res()}; requestAnimationFrame(k)});
    const wait=ms=>new Promise(r=>setTimeout(r,ms));

    // cat: click and it charges into the plan model, then the house model, then pads home
    const cat=document.getElementById('cat'), models={plan:document.getElementById('plan'), house:document.getElementById('house')};
    if (cat && models.plan && models.house) {
      const W=cat.offsetWidth, H=cat.offsetHeight, X0=cat.offsetLeft+W/2, Y0=cat.offsetTop+H/2;
      const FACE=143, HEAD=195, HITS=[{m:'plan', x:704, y:981}, {m:'house', x:361, y:510}];
      let x=X0, y=Y0, rot=0, busy=false;
      const put=(bx=0,by=0,br=0)=>{cat.style.transform=`translate(${x-X0+bx}px,${y-Y0+by}px) rotate(${rot+br}deg)`};
      const ang=d=>((d+540)%360)-180;
      async function turnTo(deg,ms=220){const r0=rot, d=ang(deg-FACE-r0); await tween(ms,t=>{rot=r0+d*(1-(1-t)**3); put()})}
      async function run(tx,ty,ms,ease,gait){const x0=x,y0=y; await tween(ms,t=>{const e=ease(t); x=x0+(tx-x0)*e; y=y0+(ty-y0)*e;
        const s=Math.sin(t*ms/1000*Math.PI*2*gait); put(0,-Math.abs(s)*7,s*3)}); put()}
      function knock(el,dx,dy,spin){const t0=performance.now(); const k=now=>{const t=(now-t0)/1000, a=Math.exp(-4.5*t)*Math.sin(17*t);
        el.style.transform=`translate(${dx*a}px,${dy*a}px) rotate(${spin*a}deg)`; t<1.6?requestAnimationFrame(k):el.style.transform=''}; requestAnimationFrame(k)}
      const HIT=[{f:'layers/hit1.png',w:318,h:191,ax:129,ay:99,ms:70},{f:'layers/hit2.png',w:565,h:367,ax:202,ay:181,ms:110},
                 {f:'layers/hit3.png',w:466,h:378,ax:127,ay:187,ms:100},{f:'layers/hit4.png',w:442,h:384,ax:185,ay:192,ms:130}];
      HIT.forEach(h=>{const i=new Image(); i.src=h.f});
      async function bang(px,py,deg){
        const S=.36, box=document.createElement('div'), img=document.createElement('img');
        px+=Math.cos(deg*Math.PI/180)*22; py+=Math.sin(deg*Math.PI/180)*22;
        box.className='bang'; box.style.cssText=`left:${px}px;top:${py}px;width:0;height:0;transform:rotate(${deg}deg)`;
        img.alt=''; img.style.cssText='position:absolute;max-width:none;opacity:.5;mix-blend-mode:multiply'; box.appendChild(img); art.appendChild(box);
        for(const h of HIT){img.src=h.f; Object.assign(img.style,{width:h.w*S+'px',height:h.h*S+'px',left:-h.ax*S+'px',top:-h.ay*S+'px'}); await wait(h.ms)}
        await tween(160,t=>img.style.opacity=.5*(1-t)); box.remove();
      }
      async function hit(h){
        const dx=h.x-x, dy=h.y-y, d=Math.hypot(dx,dy), ux=dx/d, uy=dy/d, deg=Math.atan2(uy,ux)*180/Math.PI;
        await turnTo(deg); await wait(120);
        await tween(160,t=>put(-ux*14*Math.sin(t*Math.PI),-uy*14*Math.sin(t*Math.PI)));
        await run(h.x-ux*HEAD, h.y-uy*HEAD, Math.max(380,d*.55), t=>t*t, 3.2);
        const el=models[h.m], side=Math.sign(ux*(el.offsetTop+el.offsetHeight/2-h.y)-uy*(el.offsetLeft+el.offsetWidth/2-h.x))||1;
        knock(el,ux*34,uy*34,-side*5); bang(h.x,h.y,deg);
        await run(x-ux*70, y-uy*70, 260, t=>1-(1-t)**2, 0);
        await tween(380,t=>put(0,0,Math.sin(t*Math.PI*4)*7*(1-t)));
      }
      async function go(){
        if(busy) return; busy=true; cat.classList.add('busy'); cat.style.zIndex=55;
        if(reduce){HITS.forEach(h=>knock(models[h.m],-8,4,2)); await wait(600)}
        else{
          for(const h of HITS) await hit(h);
          const dx=X0-x, dy=Y0-y; await turnTo(Math.atan2(dy,dx)*180/Math.PI,300);
          await run(X0,Y0,Math.max(500,Math.hypot(dx,dy)*1.1),t=>t<.5?2*t*t:1-(-2*t+2)**2/2,2.2);
          const r0=rot, dr=ang(-r0); await tween(350,t=>{rot=r0+dr*(1-(1-t)**3); put()}); rot=0; put();
        }
        busy=false; cat.classList.remove('busy'); cat.style.zIndex='';
      }
      cat.addEventListener('click',go);
    }

    // fly: click and it buzzes around the cover, then lands somewhere new
    const fly=document.getElementById('fly');
    if (fly) {
      const W=fly.offsetWidth, H=fly.offsetHeight, X0=fly.offsetLeft+W/2, Y0=fly.offsetTop+H/2, FACE=200;
      let x=X0, y=Y0, rot=0, raf=0;
      const view=()=>{ // the visible part of the cover, in artboard units, below the top bar
        const r=art.getBoundingClientRect(), s=r.width/1920, m=50, top=(bar?bar.offsetHeight:0);
        const cb=Math.min(innerHeight, cover.getBoundingClientRect().bottom);
        return {x0:Math.max(0,-r.left/s)+m, x1:Math.min(1920,(innerWidth-r.left)/s)-m, y0:(top-r.top)/s+m, y1:(cb-r.top)/s-m}};
      const put=(jx=0,jy=0)=>{fly.style.transform=`translate(${x-X0+jx}px,${y-Y0+jy}px) rotate(${rot}deg)`};
      const rnd=(a,b)=>a+Math.random()*(b-a);
      function go(){
        const v=view();
        if(reduce){x=rnd(v.x0,v.x1); y=rnd(v.y0,v.y1); rot=rnd(-40,40); put(); return}
        let h=Math.random()*Math.PI*2, turn=0, sp=1100, t=0, last=performance.now();
        const dur=rnd(3.5,6), land={x:rnd(v.x0,v.x1), y:rnd(v.y0,v.y1)};
        fly.classList.add('busy'); fly.style.zIndex=60; cancelAnimationFrame(raf);
        const step=now=>{
          const dt=Math.min(.05,(now-last)/1000); last=now; t+=dt; const v=view();
          if(t<dur){
            turn+=rnd(-1,1)*40*dt; turn*=.92;
            if(Math.random()<dt*2.2){h+=rnd(-2.6,2.6); sp=rnd(1400,2000)}
            sp+=(rnd(700,1300)-sp)*dt*2;
            const cx=(v.x0+v.x1)/2, cy=(v.y0+v.y1)/2;
            if(x<v.x0||x>v.x1||y<v.y0||y>v.y1){const want=Math.atan2(cy-y,cx-x); let d=want-h; d=Math.atan2(Math.sin(d),Math.cos(d)); h+=d*dt*6}
            h+=turn*dt;
          }else{
            const dx=land.x-x, dy=land.y-y, dist=Math.hypot(dx,dy);
            let d=Math.atan2(dy,dx)-h; d=Math.atan2(Math.sin(d),Math.cos(d)); h+=d*Math.min(1,dt*10);
            sp=Math.max(120,Math.min(sp,dist*4));
            if(dist<6){x=land.x; y=land.y; fly.classList.remove('busy'); put(); return}
          }
          x+=Math.cos(h)*sp*dt; y+=Math.sin(h)*sp*dt;
          let target=h*180/Math.PI-FACE, d=target-rot; d=((d+540)%360)-180; rot+=d*Math.min(1,dt*18);
          put(rnd(-1.5,1.5),rnd(-1.5,1.5));
          raf=requestAnimationFrame(step);
        };
        raf=requestAnimationFrame(step);
      }
      fly.addEventListener('click',go);
    }
  }
  // fixed on every page, including over the cover

  // lightbox: click an image to enlarge, Esc to close, arrow keys to step through the same group
  const links = [...document.querySelectorAll('a[data-lb]')];
  if (links.length) {
    const box = document.createElement('div');
    box.className = 'lb'; box.hidden = true;
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
    box.innerHTML = '<button class="lb-x lab" type="button">Close ✕</button><img alt=""><div class="lb-bar lab"><button class="lb-p" type="button">← Prev</button><span class="lb-c"></span><button class="lb-n" type="button">Next →</button></div>';
    document.body.appendChild(box);
    const img = box.querySelector('img'), cap = box.querySelector('.lb-c');
    let group = [], idx = 0, back = null;
    const show = () => {
      const a = group[idx];
      img.src = a.getAttribute('href'); img.alt = a.querySelector('img')?.alt || '';
      cap.textContent = (a.dataset.cap || '') + (group.length > 1 ? `  ·  ${idx + 1} / ${group.length}` : '');
      box.querySelector('.lb-p').hidden = box.querySelector('.lb-n').hidden = group.length < 2;
    };
    const open = a => { group = links.filter(x => x.dataset.lb === a.dataset.lb); idx = group.indexOf(a); back = a; show(); box.hidden = false; root.style.overflow = 'hidden'; box.querySelector('.lb-x').focus(); };
    const close = () => { box.hidden = true; img.removeAttribute('src'); root.style.overflow = ''; back && back.focus(); };
    const step = d => { idx = (idx + d + group.length) % group.length; show(); };
    links.forEach(a => a.addEventListener('click', e => { e.preventDefault(); open(a); }));
    box.querySelector('.lb-x').addEventListener('click', close);
    box.querySelector('.lb-p').addEventListener('click', () => step(-1));
    box.querySelector('.lb-n').addEventListener('click', () => step(1));
    box.addEventListener('click', e => { if (e.target === box) close(); });
    addEventListener('keydown', e => {
      if (box.hidden) return;
      if (e.key === 'Escape') close(); else if (e.key === 'ArrowLeft') step(-1); else if (e.key === 'ArrowRight') step(1);
    });
  }
})();
