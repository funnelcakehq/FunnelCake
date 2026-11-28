(function(){
  var root=document.documentElement;

  // every page opens at the top (unless the link points to a section).
  // The viewer can restore the old scroll position after load, so keep
  // pinning to the top for a moment, until the visitor scrolls themselves.
  try{if('scrollRestoration' in history)history.scrollRestoration='manual';}catch(e){}
  var moved=false;
  ['wheel','touchstart','keydown','mousedown'].forEach(function(ev){window.addEventListener(ev,function(){moved=true;},{passive:true,once:true});});
  function toTop(){if(moved||location.hash)return;root.style.scrollBehavior='auto';window.scrollTo(0,0);root.scrollTop=0;if(document.body)document.body.scrollTop=0;root.style.scrollBehavior='';}
  toTop();
  [0,50,120,250,500,900,1400].forEach(function(t){setTimeout(toTop,t);});
  window.addEventListener('load',toTop);
  window.addEventListener('pageshow',function(){moved=false;toTop();});

  // intro: first visit per session, home page only, skippable
  if(root.classList.contains('intro-on')){
    var ov=document.createElement('div');
    ov.className='intro';ov.setAttribute('role','presentation');
    ov.innerHTML='<div class="intro-words" aria-hidden="true"><span>Your logo.</span><span>Your website.</span><span>Your Instagram.</span><span>Your ads.</span><span class="last">All baked into <span class="accent" style="position:static;opacity:1;animation:none">one.</span></span></div>'+
      '<button type="button">Skip</button>';
    document.body.appendChild(ov);
    var closed=false;
    function close(){if(closed)return;closed=true;root.classList.remove('intro-on');ov.classList.add('out');setTimeout(function(){ov.remove();},900);}
    ov.querySelector('button').addEventListener('click',close);
    document.addEventListener('keydown',function k(e){if(e.key==='Escape'){close();document.removeEventListener('keydown',k);}});
    setTimeout(close,2200);
    try{sessionStorage.setItem('fc-intro','1');}catch(e){}
    if(!/fc-intro/.test(window.name||''))window.name=(window.name||'')+' fc-intro';
  }

  // light / dark toggle (own attribute, so the viewer's theme can't override the visitor's choice)
  var tb=document.getElementById('themeBtn');
  function current(){var t=root.getAttribute('data-fc-theme');if(t==='dark'||t==='light')return t;t=root.getAttribute('data-theme');if(t==='dark'||t==='light')return t;return window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}
  function label(){if(tb)tb.setAttribute('aria-label',current()==='dark'?'Switch to light mode':'Switch to dark mode');}
  if(tb){tb.addEventListener('click',function(){var n=current()==='dark'?'light':'dark';root.classList.add('theme-anim');root.setAttribute('data-fc-theme',n);try{localStorage.setItem('fc-theme',n);}catch(e){}window.name=(window.name||'').replace(/ ?fc-theme:(dark|light)/,'')+' fc-theme:'+n;label();setTimeout(function(){root.classList.remove('theme-anim');},500);});label();}

  // scroll reveals + number count-ups (content is visible if any of this fails)
  var calm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var groups=document.querySelectorAll('.rv-group');
  var counters=document.querySelectorAll('[data-count]');
  function countUp(el){
    if(el.dataset.done)return;el.dataset.done='1';
    var to=Number(el.dataset.count),suf=el.dataset.suffix||'',t0=null,dur=1400;
    function step(ts){if(!t0)t0=ts;var p=Math.min((ts-t0)/dur,1),e=1-Math.pow(1-p,3);el.textContent=Math.round(to*e)+suf;if(p<1)requestAnimationFrame(step);}
    requestAnimationFrame(step);
  }
  if(!calm&&'IntersectionObserver' in window){
    root.classList.add('rv-on');
    var ioAlive=false;var io=new IntersectionObserver(function(es){ioAlive=true;es.forEach(function(en){if(!en.isIntersecting)return;var el=en.target;if(el.classList.contains('rv-group'))el.classList.add('in');else countUp(el);io.unobserve(el);});},{threshold:.15,rootMargin:'0px 0px -5% 0px'});
    groups.forEach(function(g){io.observe(g);});
    counters.forEach(function(c){io.observe(c);});
    setTimeout(function(){if(!ioAlive)groups.forEach(function(g){g.classList.add('in');});},2500);
  }

  // hero art tilts gently with the mouse (laptops only)
  var heroEl=document.getElementById('hero');
  if(heroEl&&!calm&&window.matchMedia('(hover:hover) and (min-width:881px)').matches){
    heroEl.addEventListener('mousemove',function(e){var r=heroEl.getBoundingClientRect();var x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;heroEl.style.setProperty('--mx',(e.clientX-r.left)+'px');heroEl.style.setProperty('--my',(e.clientY-r.top)+'px');heroEl.querySelectorAll('.h3-card').forEach(function(c){c.style.setProperty('--px',(x*-14).toFixed(2));c.style.setProperty('--py',(y*-14).toFixed(2));});});
  }
  var art=document.querySelector('.hero-art');
  if(art&&!calm&&window.matchMedia('(hover:hover)').matches){
    var hero=document.querySelector('.hero');
    hero.addEventListener('mousemove',function(e){var r=hero.getBoundingClientRect();var x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;art.style.transform='perspective(900px) rotateY('+(x*8)+'deg) rotateX('+(-y*8)+'deg)';});
    hero.addEventListener('mouseleave',function(){art.style.transform='';});
  }

  var head=document.querySelector('.site-head');
  function onScroll(){if(head)head.classList.toggle('scrolled',window.scrollY>10);}
  window.addEventListener('scroll',onScroll,{passive:true});onScroll();

  var btn=document.getElementById('menuBtn'),links=document.getElementById('links');
  function setMenu(o){if(!btn||!links)return;links.classList.toggle('open',o);document.body.classList.toggle('menu-open',o);btn.setAttribute('aria-expanded',String(o));btn.setAttribute('aria-label',o?'Close menu':'Open menu');btn.innerHTML=o?'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>':'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 9h16M4 15h16"/></svg>';}
  if(btn&&links){
    btn.addEventListener('click',function(){setMenu(!links.classList.contains('open'));});
    links.addEventListener('click',function(e){if(e.target.closest('a'))setMenu(false);});
    document.addEventListener('keydown',function(e){if(e.key==='Escape')setMenu(false);});
    window.addEventListener('resize',function(){if(window.innerWidth>880)setMenu(false);});
  }

  // phone quick-action bar appears after the first screen
  var mbar=document.querySelector('.mbar');
  function onBar(){if(mbar)mbar.classList.toggle('show',window.scrollY>window.innerHeight*0.6);}
  window.addEventListener('scroll',onBar,{passive:true});onBar();

  // dots under swipe rows (phones)
  document.querySelectorAll('.swipe').forEach(function(row){
    var n=row.children.length;if(n<2)return;
    var hint=document.createElement('div');hint.className='swipe-hint';hint.setAttribute('aria-hidden','true');
    for(var i=0;i<n;i++)hint.appendChild(document.createElement('i'));
    row.parentNode.insertBefore(hint,row.nextSibling);
    function upd(){var w=row.scrollWidth-row.clientWidth;var k=w>0?Math.round(row.scrollLeft/w*(n-1)):0;Array.prototype.forEach.call(hint.children,function(d,j){d.classList.toggle('on',j===k);});}
    row.addEventListener('scroll',function(){window.requestAnimationFrame(upd);},{passive:true});upd();
  });

  var inbox=document.getElementById('inbox'),replay=document.getElementById('replay');
  if(inbox&&replay){replay.addEventListener('click',function(){inbox.classList.remove('play');void inbox.offsetWidth;inbox.classList.add('play');});}


  // gentle scroll reveal for every block below the hero
  (function(){
    if(!('IntersectionObserver' in window))return;
    var calmSR=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;if(calmSR)return;
    var els=[];
    document.querySelectorAll('main > section:not(.hero) .inner > *, main > section > .bakes, main > section > .revs').forEach(function(el){
      if(el.classList.contains('rv-group')||el.closest('.rv-group')||el.classList.contains('filters'))return;
      el.classList.add('srv');els.push(el);
    });
    var o=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');o.unobserve(e.target);}});},{threshold:.08,rootMargin:'0px 0px -6% 0px'});
    els.forEach(function(el){o.observe(el);});
    setTimeout(function(){els.forEach(function(el){var r=el.getBoundingClientRect();if(r.top<innerHeight)el.classList.add('in');});},1200);
  })();

  // website frames: slow auto-scroll on hover, free scroll by hand
  document.querySelectorAll('.wk-shot.scrolly').forEach(function(shot){
    var v=shot.querySelector('.wk-view');if(!v)return;
    var raf=null,last=0,auto=false;
    function step(ts){if(!auto)return;var dt=last?Math.min(48,ts-last):16;last=ts;v.scrollTop+=dt*0.09;if(v.scrollTop+v.clientHeight>=v.scrollHeight-1){auto=false;return;}raf=requestAnimationFrame(step);}
    function start(){if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;auto=true;last=0;shot.classList.add('used');raf=requestAnimationFrame(step);}
    function stop(){auto=false;if(raf)cancelAnimationFrame(raf);}
    if(window.matchMedia('(hover:hover)').matches){shot.addEventListener('mouseenter',start);shot.addEventListener('mouseleave',function(){stop();v.scrollTo({top:0,behavior:'smooth'});});}
    ['wheel','touchstart','keydown'].forEach(function(ev){v.addEventListener(ev,function(){stop();shot.classList.add('used');},{passive:true});});
  });

  // tap a feed to see it full size
  (function(){
    var imgs=document.querySelectorAll('.wk-ba2 img,.wk-solo-img img');if(!imgs.length)return;
    var lb=document.createElement('div');lb.className='lb';lb.innerHTML='<img alt="">';document.body.appendChild(lb);
    var li=lb.querySelector('img');
    imgs.forEach(function(im){im.addEventListener('click',function(){li.src=im.currentSrc||im.src;li.alt=im.alt;lb.classList.add('on');});});
    lb.addEventListener('click',function(){lb.classList.remove('on');});
    document.addEventListener('keydown',function(e){if(e.key==='Escape')lb.classList.remove('on');});
  })();

  // how-it-works line fills as you scroll; gentle parallax on About photos
  (function(){
    var st=document.getElementById('hwSteps'),par=document.querySelectorAll('[data-par]');
    if(!st&&!par.length)return;
    var calmP=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function on(){
      if(st){var r=st.getBoundingClientRect();var p=Math.min(1,Math.max(0,(innerHeight*.75-r.top)/(r.height+innerHeight*.2)));st.style.setProperty('--p',p.toFixed(3));}
      if(!calmP)par.forEach(function(f){var r=f.getBoundingClientRect();var c=(r.top+r.height/2-innerHeight/2);f.style.setProperty('--py',(-c*parseFloat(f.getAttribute('data-par'))).toFixed(1)+'px');});
    }
    addEventListener('scroll',on,{passive:true});on();
  })();

  // premium motion for About + How it works
  (function(){
    var calmM=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // headline: words rise one by one
    document.querySelectorAll('.mx-split').forEach(function(h){
      if(calmM)return;var d=0;
      (function walk(n){[].slice.call(n.childNodes).forEach(function(c){
        if(c.nodeType===3){var f=document.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(function(t){if(!t)return;if(/^\s+$/.test(t)){f.appendChild(document.createTextNode(t));return;}var w=document.createElement('span');w.className='w';var i=document.createElement('span');i.textContent=t;i.style.animationDelay=(d+=0.08).toFixed(2)+'s';w.appendChild(i);f.appendChild(w);});c.parentNode.replaceChild(f,c);}
        else if(c.nodeType===1)walk(c);});})(h);
    });
    // paragraph reads itself as you scroll
    var rd=document.querySelector('.mx-read'),rws=[];
    if(rd&&!calmM){rd.innerHTML=rd.textContent.split(' ').map(function(w){return '<span class="rw">'+w+'</span>';}).join(' ');rws=rd.querySelectorAll('.rw');}
    // steps
    var st=document.getElementById('mxSteps'),items=st?st.querySelectorAll('.mx-list li'):[],num=st?st.querySelector('.mx-num'):null,cur='01';
    var rows=document.querySelectorAll('.mx-rows li');
    if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('seen');io.unobserve(e.target);}});},{threshold:.4});rows.forEach(function(r,i){r.style.transitionDelay=(i*0.08)+'s';io.observe(r);});}
    else rows.forEach(function(r){r.classList.add('seen');});
    function on(){
      if(rws.length){var r=rd.getBoundingClientRect();var p=Math.min(1,Math.max(0,(innerHeight*.85-r.top)/(r.height+innerHeight*.35)));var n=Math.round(p*rws.length);rws.forEach(function(w,i){w.classList.toggle('on',i<n);});}
      if(items.length){var best=null,bd=1e9;items.forEach(function(li){var r=li.getBoundingClientRect();var d=Math.abs(r.top+r.height/2-innerHeight/2);if(d<bd){bd=d;best=li;}});
        items.forEach(function(li){li.classList.toggle('act',li===best);});
        var sr=st.getBoundingClientRect();st.style.setProperty('--p',Math.min(1,Math.max(0,(innerHeight/2-sr.top)/sr.height)).toFixed(3));
        var nn=best.getAttribute('data-n');if(nn!==cur&&num){cur=nn;num.classList.add('out');setTimeout(function(){num.textContent=nn;num.classList.remove('out');num.classList.add('in0');void num.offsetWidth;num.classList.remove('in0');},280);}}
    }
    if(rws.length||items.length){addEventListener('scroll',on,{passive:true});addEventListener('resize',on);on();}
  })();

  // round 8: photo reveals, heading word-rise on scroll, hero drift
  (function(){
    var calm8=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var io8=('IntersectionObserver' in window)?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io8.unobserve(e.target);}});},{threshold:.18}):null;
    document.querySelectorAll('.ph-reveal,.who-chips').forEach(function(f){io8?io8.observe(f):f.classList.add('in');});
    if(!calm8){
      document.querySelectorAll('main > section:not(.hero):not(.page-head) .h2').forEach(function(h){
        var d=0;h.classList.add('mxh');
        (function walk(n){[].slice.call(n.childNodes).forEach(function(c){
          if(c.nodeType===3){var f=document.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(function(t){if(!t)return;if(/^\s+$/.test(t)){f.appendChild(document.createTextNode(t));return;}var w=document.createElement('span');w.className='w';var i=document.createElement('span');i.textContent=t;i.style.transitionDelay=(d+=0.06).toFixed(2)+'s';w.appendChild(i);f.appendChild(w);});c.parentNode.replaceChild(f,c);}
          else if(c.nodeType===1&&!c.classList.contains('w'))walk(c);});})(h);
        io8?io8.observe(h):h.classList.add('in');
      });
      var hc=document.querySelector('.hero2-copy');
      function drift(){if(!hc)return;var y=Math.min(scrollY,700);hc.style.transform='translateY('+(y*0.25).toFixed(1)+'px) scale('+(1-y/7000).toFixed(4)+')';hc.style.opacity=(1-y/650).toFixed(3);}
      var ps=document.querySelectorAll('.ph-reveal img[data-par]');
      function par(){ps.forEach(function(im){var r=im.parentNode.getBoundingClientRect();var c=r.top+r.height/2-innerHeight/2;im.style.setProperty('--py',(-c*parseFloat(im.getAttribute('data-par'))).toFixed(1)+'px');});}
      addEventListener('scroll',function(){drift();par();},{passive:true});drift();par();
    }
    setTimeout(function(){document.querySelectorAll('.ph-reveal,.mxh').forEach(function(e){var r=e.getBoundingClientRect();if(r.top<innerHeight)e.classList.add('in');});},1500);
  })();

  // round 9: brand panels, feed frames, flip card
  (function(){
    var io9=('IntersectionObserver' in window)?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io9.unobserve(e.target);}});},{threshold:.25}):null;
    document.querySelectorAll('.bp').forEach(function(b){io9?io9.observe(b):b.classList.add('in');});
    // feed frames: gentle auto-scroll on hover, free scroll by hand
    document.querySelectorAll('.fs').forEach(function(f){
      var v=f.querySelector('.fs-view');if(!v)return;
      var im0=v.querySelector('img');function fill(){if(!im0.naturalWidth)return;var r=v.clientHeight/v.clientWidth;v.classList.toggle('fill',im0.naturalHeight/im0.naturalWidth<r+0.01);}if(im0.complete)fill();else im0.addEventListener('load',fill);addEventListener('resize',fill);
            var auto=false,last=0,raf;
      function step(ts){if(!auto)return;var dt=last?Math.min(48,ts-last):16;last=ts;v.scrollTop+=dt*0.08;if(v.scrollTop+v.clientHeight<v.scrollHeight-1)raf=requestAnimationFrame(step);}
      if(window.matchMedia('(hover:hover)').matches&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
        f.addEventListener('mouseenter',function(){auto=true;last=0;raf=requestAnimationFrame(step);});
        f.addEventListener('mouseleave',function(){auto=false;cancelAnimationFrame(raf);v.scrollTo({top:0,behavior:'smooth'});});
      }
      ['wheel','touchstart'].forEach(function(ev){v.addEventListener(ev,function(){auto=false;},{passive:true});});
    });
    // who we work with: auto flip
    var st=document.getElementById('flStage');if(!st)return;
    var cards=st.querySelectorAll('.fl-card'),names=document.querySelectorAll('.fl-name, .fl-dot'),wrap=st.closest('.fl-wrap'),cur=0,t=null,paused=false;
    function show(n){if(n===cur)return;var o=cards[cur];o.classList.remove('on');o.classList.add('out');setTimeout(function(){o.classList.remove('out');},950);
      cards[n].classList.add('on');names.forEach(function(b){var k=+b.getAttribute('data-i');b.classList.remove('on');if(k===n){void b.offsetWidth;b.classList.add('on');}});cur=n;}
    function tick(){if(!paused)show((cur+1)%cards.length);}
    t=setInterval(tick,4000);
    names.forEach(function(b){function go(){show(+b.getAttribute('data-i'));clearInterval(t);t=setInterval(tick,4000);}b.addEventListener('click',go);b.addEventListener('mouseenter',go);b.addEventListener('focus',go);});
    wrap.addEventListener('mouseenter',function(){paused=true;wrap.classList.add('paused');});
    wrap.addEventListener('mouseleave',function(){paused=false;wrap.classList.remove('paused');});
  })();
  // what we believe: one belief at a time, drawn icon
  (function(){
    var w=document.getElementById('bl3');if(!w)return;
    var qs=w.querySelectorAll('.bl3-q'),sv=w.querySelectorAll('.bl3-svg'),ds=w.querySelectorAll('.bl3-dots button'),c=0,p=false,tm;
    function show(n){[qs,sv,ds].forEach(function(l){l.forEach(function(e,i){e.classList.remove('on');if(i===n){void e.offsetWidth;e.classList.add('on');}});});c=n;}
    function tick(){if(!p)show((c+1)%qs.length);}
    tm=setInterval(tick,5000);
    ds.forEach(function(d,i){d.addEventListener('click',function(){show(i);clearInterval(tm);tm=setInterval(tick,5000);});});
    w.addEventListener('mouseenter',function(){p=true;w.classList.add('paused');});
    w.addEventListener('mouseleave',function(){p=false;w.classList.remove('paused');});
  })();
  // testimonials
  var Q=[
    ['They run everything now: the site, Google, Instagram, our WhatsApp. We just teach, and the enquiries arrive on their own.','<b>Owner</b>, White Lotus Pilates &amp; Yoga, UAE'],
    ['People find us on Google, see the pieces online, and walk in already knowing what they want.','<b>Kapil Bansal</b>, Sri Radhika Jewellers, Delhi'],
    ['I just speak from the heart on camera. They turn it into reels, run my page and my website, and people now come to me ready to book.','<b>Binita</b>, Raahat by Binita, India']
  ];
  var qt=document.getElementById('qText'),qw=document.getElementById('qWho'),dots=document.querySelectorAll('[data-q]'),qi=0,qtimer;
  var qf=document.getElementById('quotes');
  function showQ(i){qi=i;dots.forEach(function(d){d.setAttribute('aria-pressed',String(Number(d.getAttribute('data-q'))===i));});
    if(qf){qf.classList.add('swap');setTimeout(function(){qt.textContent=Q[i][0];qw.innerHTML=Q[i][1];qf.classList.remove('swap');qf.classList.remove('tick');void qf.offsetWidth;qf.classList.add('tick');},450);}
    else{qt.textContent=Q[i][0];qw.innerHTML=Q[i][1];}}
  if(qt&&dots.length){
    dots.forEach(function(d){d.addEventListener('click',function(){clearInterval(qtimer);showQ(Number(d.getAttribute('data-q')));});});
    if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){qf&&qf.classList.add('tick');qtimer=setInterval(function(){if(qf&&qf.matches(':hover'))return;showQ((qi+1)%Q.length);},7000);}
  }

  // work filter
  var fb=document.querySelectorAll('[data-filter]');
  fb.forEach(function(b){b.addEventListener('click',function(){
    var f=b.getAttribute('data-filter');
    fb.forEach(function(x){x.setAttribute('aria-pressed',String(x===b));});
    document.querySelectorAll('#cases .card').forEach(function(c){c.hidden=!(f==='all'||(' '+c.getAttribute('data-cat')+' ').indexOf(' '+f+' ')>-1);});
    document.querySelectorAll('[data-sec]').forEach(function(s){s.hidden=!(f==='all'||s.getAttribute('data-sec')===f);});
    var ph=document.querySelector('.page-head');if(ph&&window.scrollY>ph.offsetTop+ph.offsetHeight){window.scrollTo({top:ph.offsetTop+ph.offsetHeight-120,behavior:'smooth'});}
  });});

  function copy(text,b,fallbackId){
    function ok(){var t=b.textContent;b.textContent='Copied';setTimeout(function(){b.textContent=t;},1600);}
    function sel(){var el=document.getElementById(fallbackId);if(!el)return;var r=document.createRange();r.selectNodeContents(el);var s=window.getSelection();s.removeAllRanges();s.addRange(r);b.textContent='Selected, press copy';}
    try{navigator.clipboard.writeText(text).then(ok,sel);}catch(e){sel();}
  }
  document.querySelectorAll('[data-copy]').forEach(function(b){b.addEventListener('click',function(){copy(b.getAttribute('data-copy'),b,'mail');});});

  var form=document.getElementById('form');
  if(!form)return;
  if(location.hash==='#question'){var tq=document.getElementById('t-q');if(tq)tq.checked=true;}
  var msgLabel=document.getElementById('msgLabel');
  function setLabel(){msgLabel.textContent=document.getElementById('t-q').checked?'Your question':'What would you like help with?';}
  document.querySelectorAll('input[name="topic"]').forEach(function(r){r.addEventListener('change',setLabel);});setLabel();
  var err=document.getElementById('err');
  form.addEventListener('submit',function(e){
    e.preventDefault();err.hidden=true;
    var d=new FormData(form);
    var name=(d.get('name')||'').trim(),email=(d.get('email')||'').trim(),phone=(d.get('instagram')||'').trim(),msg=(d.get('message')||'').trim();
    var p=[];
    if(!name)p.push('your name');
    if(!email)p.push('your email');
    if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))p.push('a valid email');
    if(!msg)p.push('a short message');
    if(p.length){err.textContent='Please add '+p.join(', ')+' so we can reply.';err.hidden=false;return;}
    document.getElementById('summary').textContent=[d.get('topic'),'Name: '+name,'Business: '+(d.get('business')||'-'),'Email: '+(email||'-'),'Instagram: '+(phone||'-'),'',msg].join('\n');
    var send=document.getElementById('send');send.disabled=true;send.textContent='Sending…';
    function finish(sent){
      document.getElementById('formBody').hidden=true;document.getElementById('done').hidden=false;
      if(!sent){document.querySelector('#done h3').textContent='Almost there.';document.getElementById('doneNote').textContent="This preview can't send messages yet. Copy your message and email it to funnelcake.hq@gmail.com.";}
    }
    fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(d).toString()})
      .then(function(r){finish(r.ok&&/netlify|funnelcake\.in/.test(location.hostname));}).catch(function(){finish(false);});
  });
  document.getElementById('copySummary').addEventListener('click',function(e){copy(document.getElementById('summary').textContent,e.currentTarget,'summary');});
})();
// pause animations that are off screen (smoother on phones)
(function(){if(!('IntersectionObserver' in window))return;var o=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle('fc-off',!e.isIntersecting)})},{rootMargin:'200px 0px'});document.querySelectorAll('main > section, main > div, footer').forEach(function(s){o.observe(s)})})();
// results tiles: play their small animations once on screen
(function(){var els=document.querySelectorAll('.rc');if(!els.length)return;if(!('IntersectionObserver' in window)){els.forEach(function(e){e.classList.add('play')});return}
var o=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('play');o.unobserve(e.target)}})},{threshold:.25});els.forEach(function(e){o.observe(e)})})();
// work strip: curved lens, the middle card magnified
(function(){var lz=document.querySelector('.lz');if(!lz)return;var cards=[].slice.call(lz.querySelectorAll('.lz-c')),N=cards.length,t=0,last=0,paused=false,calm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
lz.addEventListener('mouseenter',function(){paused=true});lz.addEventListener('mouseleave',function(){paused=false});
function s(d){return .34+.66*Math.exp(-2.2*d*d)}
function X(d){var a=Math.abs(d),n=Math.max(4,Math.ceil(a*10)),h=a/n,sum=0;for(var k=0;k<n;k++){sum+=s((k+.5)*h)+.045}return (d<0?-1:1)*sum*h}
function frame(ts){var dt=last?Math.min(ts-last,50):16;last=ts;if(!paused&&!calm)t+=dt/4200;
var off=t;
var W=lz.clientWidth,cw=cards[0].offsetWidth;
cards.forEach(function(c,i){var d=((i-off)%N+N)%N;if(d>N/2)d-=N;var sc=s(d),x=W/2+X(d)*cw-cw/2,ry=Math.max(-28,Math.min(28,-d*16)),a=Math.abs(d);
c.style.transform='translateX('+x+'px) rotateY('+ry+'deg) scale('+sc+')';c.style.zIndex=String(100-Math.round(a*10));c.style.setProperty('--dim',Math.min(.55,a*.28).toFixed(3));c.style.visibility=a>N/2-.4?'hidden':'visible'});
requestAnimationFrame(frame)}
requestAnimationFrame(frame)})();
// hero sits exactly under the header
(function(){function s(){var h=document.querySelector('.site-head');if(h)document.documentElement.style.setProperty('--hdr',h.offsetHeight+'px')}s();addEventListener('resize',s);addEventListener('load',s)})();
// Who we work with: swipe on phones
(function(){var st=document.getElementById('flStage');if(!st)return;var x0=null;
st.addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{passive:true});
st.addEventListener('touchend',function(e){if(x0===null)return;var dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)<40)return;
var on=st.querySelector('.fl-card.on'),n=st.querySelectorAll('.fl-card').length,i=+on.getAttribute('data-i');i=(i+(dx<0?1:-1)+n)%n;
var d=document.querySelector('.fl-dot[data-i="'+i+'"]');if(d)d.click();},{passive:true});})();
// feeds: add copies until the screen is always covered, then loop by exactly one copy
(function(){document.querySelectorAll('.bp-feed.real.loop').forEach(function(f){var li=f.querySelector('.loop-in');if(!li)return;var first=li.querySelector('img');if(!first)return;
function fit(){var c=first.offsetHeight,F=f.clientHeight;if(!c||!F)return;var imgs=li.querySelectorAll('img');var need=Math.ceil(F/c)+1;
for(var k=imgs.length;k<need;k++){var n=first.cloneNode();n.alt='';n.removeAttribute('loading');li.appendChild(n);}
li.style.setProperty('--shift',(-c)+'px');li.style.setProperty('--dur',Math.max(14,c/22)+'s');}
if(first.complete)fit();first.addEventListener('load',fit);addEventListener('resize',fit);});})();
