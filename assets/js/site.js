/* Sudipto Halder portfolio: plug drawing, nav, lab sync, contact form */
(() => {
  /* RJ45: T568B order, pins 1–8 */
  const W=[['s-o','White-orange'],['#E8771E','Orange'],['s-g','White-green'],['#2463D1','Blue'],['s-b','White-blue'],['#23945A','Green'],['s-n','White-brown'],['#85563A','Brown']];
  const ns='http://www.w3.org/2000/svg', g=document.getElementById('wires'), c=document.getElementById('contacts'), p=document.getElementById('pins'), sp=document.getElementById('springs');
  W.forEach(([col,name],i)=>{
    const x=89+26*i, jx=145+10*i;
    const path=document.createElementNS(ns,'path');
    path.setAttribute('d',`M${jx} 540V392C${jx} 352 ${x} 352 ${x} 318V92`);
    path.setAttribute('class','wire'); path.setAttribute('pathLength','1');
    path.setAttribute('stroke',col.startsWith('#')?col:`url(#${col})`);
    path.style.animationDelay=(i*0.07)+'s';
    path.innerHTML=`<title>Pin ${i+1}: ${name}</title>`;
    g.appendChild(path);
    c.insertAdjacentHTML('beforeend',`<rect class="contact" x="${x-5}" y="50" width="10" height="38" rx="1.5" style="--d:${i*0.07}s"/>`);
    p.insertAdjacentHTML('beforeend',`<text class="pin" x="${x}" y="28">${i+1}</text>`);
    sp.insertAdjacentHTML('beforeend',`<path class="spring" d="M${x-3} 40l6 13"/>`);
  });
  /* wires draw in, then the plug seats into Gi0/1 and the link comes up */
  const plug=document.getElementById('plug'), still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  requestAnimationFrame(()=>plug.classList.add('lit'));
  setTimeout(()=>plug.classList.add('seated'), still?0:1900);

  /* cable tester in Experience: trace the wire map once it scrolls into view */
  const tester=document.getElementById('tester');
  if(tester){
    if(still||!('IntersectionObserver' in window)) tester.classList.add('run');
    else new IntersectionObserver((es,o)=>es.forEach(e=>{if(e.isIntersecting){tester.classList.add('run');o.disconnect()}}),{threshold:.5}).observe(tester);
  }

  /* nav rule once scrolled */
  const nav=document.getElementById('nav');
  addEventListener('scroll',()=>nav.classList.toggle('lined',scrollY>8),{passive:true});

  /* labs: any write-up pushed to the GitHub repo that isn't on the page yet gets a card */
  const cfg=window.SITE_CONFIG||{}, gh=cfg.github||{}, grid=document.getElementById('lab-grid');
  const esc=s=>String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const clip=t=>t.length<=180?t:t.slice(0,180).replace(/\s+\S*$/,'')+'…';
  const labNo=n=>{const m=n.match(/day\s*0*(\d+)/i);return m?+m[1]:999};
  const raw=n=>`https://raw.githubusercontent.com/${gh.user}/${gh.labsRepo}/${gh.branch||'HEAD'}/${encodeURIComponent(n)}`;
  async function syncLabs(){
    const res=await fetch(`https://api.github.com/repos/${gh.user}/${gh.labsRepo}/contents`,{headers:{Accept:'application/vnd.github+json'}});
    if(!res.ok)return;
    const known=new Set([...document.querySelectorAll('[data-lab-file]')].map(el=>el.dataset.labFile));
    const fresh=(await res.json()).filter(x=>x.type==='file'&&/\.md$/i.test(x.name)&&!/^readme/i.test(x.name)&&!known.has(x.name)).sort((a,b)=>labNo(a.name)-labNo(b.name));
    for(const file of fresh){
      const n=labNo(file.name), title=file.name.replace(/\.md$/i,'').replace(/^day\s*\d+\s*-\s*/i,'');
      const a=document.createElement('article');
      a.dataset.labFile=file.name;
      a.innerHTML=`<div class="shot"></div><p class="lab-n">Lab ${n<999?String(n).padStart(2,'0'):'new'}</p><h3>${esc(title)}</h3><p class="lab-sum">Loading the write-up.</p><div class="links"><a href="lab.html?file=${encodeURIComponent(file.name)}">Read the write-up</a></div>`;
      grid.appendChild(a);
      try{
        const md=await (await fetch(raw(file.name))).text();
        const img=(md.match(/<img[^>]+src="([^"]+)"/i)||md.match(/!\[[^\]]*\]\(([^)\s]+)/)||[])[1];
        const shot=a.querySelector('.shot');
        if(img&&/^https:\/\//.test(img)){const im=new Image();im.src=img;im.alt=`Lab ${n} topology`;im.loading='lazy';shot.appendChild(im)}else shot.remove();
        const h1=(md.match(/^#\s+(.+)$/m)||[])[1];
        if(h1)a.querySelector('h3').textContent=h1.replace(/^day\s*\d+\s*-\s*/i,'');
        const body=md.split(/^##\s+overview\s*$/im)[1]||md;
        const para=body.split(/\n\s*\n/).map(t=>t.trim()).find(t=>t&&!/^[#<|`!-]/.test(t)&&!/^this lab was completed/i.test(t));
        a.querySelector('.lab-sum').textContent=para?clip(para.replace(/[*_`]/g,'')):'A new networking lab write-up.';
      }catch(_){a.querySelector('.lab-sum').textContent='A new networking lab write-up.'}
    }
  }
  if(grid&&gh.user&&gh.labsRepo)syncLabs().catch(()=>{});

  /* contact form */
  const f=document.getElementById('form'), st=document.getElementById('status');
  const ok=el=>{let v=el.value.trim().length>0; if(v&&el.type==='email') v=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim()); el.closest('.field').classList.toggle('bad',!v); el.setAttribute('aria-invalid',!v); return v};
  f.addEventListener('submit',async e=>{
    e.preventDefault(); st.className='status'; st.textContent='';
    const F=f.elements, els=[F.name,F.email,F.message], bad=els.filter(el=>!ok(el));
    if(bad.length){bad[0].focus();return}
    if(F.company.value)return;
    const d={name:F.name.value.trim(),email:F.email.value.trim(),message:F.message.value.trim()};
    if(!cfg.formEndpoint){const u=`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(cfg.email||'sudiptohalder505@gmail.com')}&su=${encodeURIComponent('Message from '+d.name)}&body=${encodeURIComponent(d.message+'\n\n'+d.name+', '+d.email)}`;const w=window.open(u,'_blank');if(w)w.opener=null;else location.href=u;st.className='status ok';st.textContent='Gmail should open in a new tab with your message ready to send.';return}
    try{const r=await fetch(cfg.formEndpoint,{method:'POST',headers:{Accept:'application/json','Content-Type':'application/json'},body:JSON.stringify(d)});if(!r.ok)throw 0;f.reset();st.className='status ok';st.textContent='Message sent. I’ll reply by email.'}
    catch{st.textContent='The message didn’t send. Email me directly at sudiptohalder505@gmail.com.'}
  });
})();
