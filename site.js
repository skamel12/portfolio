
(function(){
window.__site=1;
var d=document,de=d.documentElement;
var $=function(s,r){return(r||d).querySelector(s)},$$=function(s,r){return[].slice.call((r||d).querySelectorAll(s))};
var rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
var isCase=d.body.classList.contains('case-page');

/* nav: border once scrolled, hides on the way down, back on the way up; reading progress on case pages */
var nav=$('.nav'),bar=$('.bar'),lastY=scrollY,tick=false,lock=0;
function onscroll(){var y=scrollY,h=de.scrollHeight-innerHeight;
 if(bar)bar.style.transform='scaleX('+(h>0?Math.min(y/h,1):0).toFixed(4)+')';
 if(nav){nav.classList.toggle('scrolled',y>8);
  if(Date.now()>lock&&y>200&&y>lastY+4)nav.classList.add('hide');else if(y<lastY-4||y<200)nav.classList.remove('hide')}
 lastY=y}
addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(function(){tick=false;onscroll()})}},{passive:true});onscroll();
if(nav){nav.addEventListener('focusin',function(){nav.classList.remove('hide')});
 $$('a[href*="#"]',nav).forEach(function(a){a.addEventListener('click',function(){lock=Date.now()+1400;nav.classList.remove('hide')})})}

/* run something once, the first time an element is on screen */
function once(el,ratio,fn){var o=new IntersectionObserver(function(es){if(es.some(function(e){return e.isIntersecting})){o.disconnect();fn()}},{threshold:ratio,rootMargin:'0px 0px -8% 0px'});o.observe(el)}
$$('.rv').forEach(function(el){once(el,0,function(){el.classList.add('in')})});
$$('.tile').forEach(function(t){once(t,.5,function(){t.classList.add('play')});
 t.addEventListener('mouseenter',function(){if(rm||!t.classList.contains('play'))return;t.classList.remove('play');void t.offsetWidth;t.classList.add('play')})});

/* project summaries: a segmented control drives the statement and the diagram together */
$$('[data-sum]').forEach(function(box){
 var tabs=$$('[role=tab]',box),panels=$$('[role=tabpanel]',box),ind=$('.seg-ind',box),fig=$('.fig',box),touched=false;
 var cur=Math.max(0,tabs.map(function(t){return t.getAttribute('aria-selected')}).indexOf('true'));
 function draw(i){fig.setAttribute('data-fig',i)}
 function place(){var t=tabs[cur];ind.style.width=t.offsetWidth+'px';ind.style.transform='translateX('+t.offsetLeft+'px)'}
 function pick(i,focus){touched=true;cur=i;
  tabs.forEach(function(t,n){t.setAttribute('aria-selected',n===i?'true':'false');t.tabIndex=n===i?0:-1});
  panels.forEach(function(p,n){p.classList.toggle('on',n===i)});draw(i);place();if(focus)tabs[i].focus()}
 tabs.forEach(function(t,i){t.addEventListener('click',function(){pick(i)});
  t.addEventListener('keydown',function(e){var k=e.key,n=k==='ArrowRight'?i+1:k==='ArrowLeft'?i-1:k==='Home'?0:k==='End'?tabs.length-1:null;
   if(n===null)return;e.preventDefault();pick((n+tabs.length)%tabs.length,true)})});
 /* home cards: the diagram starts at the first state and assembles itself the first time it is seen */
 if(box.hasAttribute('data-intro')&&!rm){draw(0);once(fig,.5,function(){setTimeout(function(){if(!touched)draw(cur)},700)})}
 var to=fig.getAttribute('data-to');if(to)fig.addEventListener('click',function(){location.href=to});
 place();requestAnimationFrame(function(){requestAnimationFrame(function(){box.classList.add('ready')})});
 addEventListener('resize',place);if(d.fonts&&d.fonts.ready)d.fonts.ready.then(place)});

/* copy email */
$$('.copy').forEach(function(b){var lab=$('span',b),sr=$('#copied');b.addEventListener('click',function(){
 var ok=function(){var o=lab.textContent;lab.textContent='Copied';if(sr)sr.textContent='Email address copied';setTimeout(function(){lab.textContent=o;if(sr)sr.textContent=''},1800)};
 try{navigator.clipboard.writeText(b.getAttribute('data-copy')).then(ok,function(){})}catch(x){}})});

/* diagram on a card -> diagram at the top of the case study (cross-document view transition; other browsers
   just navigate). Names are unique per document, and a page restored from the back/forward cache keeps its
   old inline styles, so every reveal starts by clearing any leftover name. */
if(!rm&&'onpageswap' in window){
 var path=function(u){var a=d.createElement('a');a.href=u;return a.pathname.replace(/index\.html$/,'')};
 var clearVT=function(){$$('[data-vt]').forEach(function(m){m.style.viewTransitionName=''})};
 var goes=function(m){var a=m.closest('a[href]');return a?a.href:m.getAttribute('data-to')};
 addEventListener('pageswap',function(e){
  if(!e.viewTransition||!e.activation||!e.activation.entry)return;
  var dest=path(e.activation.entry.url);clearVT();
  $$('[data-vt]').some(function(m){var h=goes(m);if(!h||path(h)!==dest)return false;m.style.viewTransitionName='hero';return true})});
 addEventListener('pagereveal',function(e){
  clearVT();if(!e.viewTransition||!isCase)return;
  var m=$('.lead-sum [data-vt]');if(!m)return;
  m.style.viewTransitionName='hero';e.viewTransition.finished.then(clearVT,clearVT)});
 addEventListener('pageshow',function(e){if(e.persisted)clearVT()})}
})();
