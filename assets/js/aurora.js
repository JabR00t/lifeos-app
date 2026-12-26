/* LifeOS — Aurora : fond animé, apparition des cartes et halo qui suit la souris.
   Purement visuel : ne lit ni n'écrit aucune donnée. Chargé avec « defer » sur toutes les pages. */
(function(){
  'use strict';
  var calm=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Ciel aurore derrière la page */
  if(!document.querySelector('.aurora')){
    var sky=document.createElement('div');
    sky.className='aurora';sky.setAttribute('aria-hidden','true');
    sky.innerHTML='<i></i><i></i><i></i><i></i>';
    document.body.insertBefore(sky,document.body.firstChild);
  }

  /* 2. Apparition progressive des cartes (la page Lecture a déjà ses propres animations) */
  var page=document.body.dataset.page;
  if(!calm&&page!=='reading'){
    var items=[].slice.call(document.querySelectorAll('main .card, .home-metrics a'));
    if('IntersectionObserver' in window&&items.length){
      items.forEach(function(el,i){el.classList.add('au-reveal');el.style.setProperty('--au-d',Math.min(i,8)*70+'ms')});
      var io=new IntersectionObserver(function(entries){
        entries.forEach(function(e){if(e.isIntersecting){e.target.classList.add('au-in');io.unobserve(e.target)}});
      },{rootMargin:'0px 0px -6% 0px',threshold:.06});
      items.forEach(function(el){io.observe(el)});
      /* Filet de sécurité : rien ne reste caché */
      setTimeout(function(){items.forEach(function(el){el.classList.add('au-in')})},2200);
      /* Une fois apparue, la carte retrouve ses transitions normales */
      items.forEach(function(el){el.addEventListener('transitionend',function done(ev){if(ev.propertyName==='opacity'){el.classList.remove('au-reveal','au-in');el.style.removeProperty('--au-d');el.removeEventListener('transitionend',done)}})});
    }
  }

  /* 3. Halo lumineux qui suit le pointeur sur les cartes */
  if(!calm&&window.matchMedia&&window.matchMedia('(pointer:fine)').matches){
    var raf=0,last=null;
    document.addEventListener('pointermove',function(e){
      last=e;if(raf)return;
      raf=requestAnimationFrame(function(){
        raf=0;var t=last.target&&last.target.closest&&last.target.closest('.card, .pillars a, .home-metrics a');
        if(!t)return;var r=t.getBoundingClientRect();
        t.style.setProperty('--mx',(last.clientX-r.left)+'px');t.style.setProperty('--my',(last.clientY-r.top)+'px');
      });
    },{passive:true});
  }
})();
