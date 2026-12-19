(function(){
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
var G=window.gsap&&window.ScrollTrigger&&!reduce?window.gsap:null;
function $(s,r){return (r||document).querySelector(s)}
function $$(s,r){return [].slice.call((r||document).querySelectorAll(s))}
function seen(el,on,off,th){new IntersectionObserver(function(es){es.forEach(function(e){e.isIntersecting?on():off&&off()})},{threshold:th||.3}).observe(el)}

/* калькулятор */
var min=$('#min'),days=7,cur={h:91},bars=$$('#mbars i');
function plural(n,a){var m=n%100,k=n%10;return m>10&&m<15?a[2]:k===1?a[0]:k>1&&k<5?a[1]:a[2]}
function calc(){
  var m=+min.value,raw=m*days*52/60,h=Math.round(raw),per=30/raw;
  $('#minOut').textContent=m;
  $('#formula').textContent=m+' мин × '+days+' '+plural(days,['день','дня','дней'])+' × 52 : 60';
  $('#h2h').textContent=h;
  var c=Math.round(per*100);
  $('#perH').textContent=per>=1?per.toFixed(2).replace('.',',')+' €':c+' '+plural(c,['цент','цента','центов']);
  bars.forEach(function(b,i){b.style.transform='scaleY('+Math.max(.08,raw*(i+1)/12/546).toFixed(3)+')';if(raw*(i+1)/12/546<.08)b.style.transform='scaleY(.08)'});
  if(G)G.to(cur,{h:h,duration:.4,overwrite:true,onUpdate:function(){$('#hours').textContent=Math.round(cur.h)}});
  else $('#hours').textContent=h;
}
min.addEventListener('input',calc);
$$('.days button').forEach(function(b){b.addEventListener('click',function(){days=+b.dataset.d;$$('.days button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});calc()})});
seen($('#mbars'),calc,null,.6);

/* вопросы */
$$('.qa button').forEach(function(b){b.addEventListener('click',function(){var o=b.parentNode.classList.toggle('open');b.setAttribute('aria-expanded',o)})});

/* ноутбук */
var shots=$$('#mac .in img'),mt=$$('#mtabs button'),mi=0,mtm;
function mac(i){mi=i;shots.forEach(function(s,k){s.classList.toggle('on',k===i)});mt.forEach(function(s,k){s.classList.toggle('on',k===i)})}
function mrun(){clearInterval(mtm);if(!reduce)mtm=setInterval(function(){mac((mi+1)%4)},2600)}
mt.forEach(function(b,i){b.addEventListener('click',function(){mac(i);mrun()})});
seen($('#mac'),mrun,function(){clearInterval(mtm)});

/* телефоны с гайдами */
var ph=$$('.gph'),gt=$$('#gtabs button'),gi=0,gtm,vis=false;
function vids(){ph.forEach(function(p,k){var v=$('video',p);if(!v)return;if(vis&&k===gi&&!reduce){if(!v.src)v.src=v.dataset.src;v.muted=true;var r=v.play();r&&r.catch(function(){})}else v.pause()})}
function guide(i){gi=i;ph.forEach(function(p,k){p.dataset.pos=(k-i+5)%5});gt.forEach(function(b,k){b.classList.toggle('on',k===i)});$('#gname').textContent=ph[i].dataset.name;vids()}
function grun(){clearInterval(gtm);if(!reduce)gtm=setInterval(function(){guide((gi+1)%5)},4200)}
gt.forEach(function(b,i){b.addEventListener('click',function(){guide(i);grun()})});
ph.forEach(function(p,i){p.addEventListener('click',function(){guide(i);grun()})});
seen($('#fan'),function(){vis=true;vids();grun()},function(){vis=false;vids();clearInterval(gtm)});

/* шапка и полоса прокрутки из образца */
var rail=$('#rail'),N=28,caps=[],COL=['y','sky','lav','ht'];
for(var i=0;i<N;i++){var c=document.createElement('i');c.className=COL[Math.floor(i/4)%4];c.style.width=(34+((i*37)%11)*6)+'%';rail.appendChild(c);caps.push(c)}
function scr(){var D=Math.max(1,document.documentElement.scrollHeight-innerHeight),x=Math.round(Math.min(1,scrollY/D)*(N-1));caps.forEach(function(c,k){c.classList.toggle('pass',k<=x);c.classList.toggle('cur',k===x)});$('#hdr').classList.toggle('scrolled',scrollY>10)}
addEventListener('scroll',scr,{passive:true});scr();

if(!G)return;
G.registerPlugin(ScrollTrigger);window.SplitText&&G.registerPlugin(SplitText);
ScrollTrigger.config({ignoreMobileResize:true});

/* первый экран: монетки падают в банку, счётчик растёт */
var n={v:0},t=G.timeline({repeat:-1,repeatDelay:2.2});
t.set('#jarN',{textContent:0})
 .from('.jar .coin',{y:-90,opacity:0,duration:.5,stagger:.22,ease:'bounce.out'},0)
 .fromTo(n,{v:0},{v:91,duration:2.2,ease:'none',onUpdate:function(){$('#jarN').textContent=Math.round(n.v)}},0)
 .fromTo('#hArc',{strokeDashoffset:100},{strokeDashoffset:0,duration:2.2,ease:'power1.inOut'},0);
seen($('.phones'),function(){t.play()},function(){t.pause()},.05);

document.fonts.ready.then(function(){
  if(window.SplitText){
    var w=new SplitText('.hero h1',{type:'words',wordsClass:'wd'});
    G.from(w.words,{yPercent:60,rotation:5,duration:.7,stagger:.05,ease:'back.out(1.7)'});
    $$('.h.sp').forEach(function(h){var s=new SplitText(h,{type:'words',wordsClass:'wd'});G.from(s.words,{scale:.7,opacity:0,duration:.5,stagger:.07,ease:'back.out(2)',scrollTrigger:{trigger:h,start:'top 88%'}})});
  }
  ScrollTrigger.refresh();
});
/* расчёт цены управляется прокруткой */
$$('.st').forEach(function(s,i){G.from(s,{xPercent:i%2?60:-60,opacity:0,ease:'none',scrollTrigger:{trigger:s,start:'top 98%',end:'top 70%',scrub:.6}})});
G.to('#reklama .coinman',{rotation:360,ease:'none',scrollTrigger:{trigger:'#math',start:'top 85%',end:'bottom 30%',scrub:.6}});
var cnt=$('[data-count]');G.from(cnt,{textContent:0,snap:{textContent:1},duration:1.2,scrollTrigger:{trigger:cnt,start:'top 85%'}});
G.from('#mac',{scale:.86,rotationX:14,transformPerspective:900,ease:'none',scrollTrigger:{trigger:'#mac',start:'top 95%',end:'top 45%',scrub:.5}});
$$('.rev').forEach(function(r,i){G.from(r,{x:i?120:-120,rotation:i?14:-14,opacity:0,duration:.8,ease:'back.out(1.4)',scrollTrigger:{trigger:r,start:'top 88%'}})});
G.from('.pr',{scale:.8,opacity:0,duration:.5,stagger:.12,ease:'back.out(2)',clearProps:'all',scrollTrigger:{trigger:'.prices',start:'top 85%'}});
})();
