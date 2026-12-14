(function(){
  var NAMES=['main','factions','world','map','people','monsters'];
  var pages=document.querySelectorAll('.page'), links=document.querySelectorAll('.topnav .menu a');
  function show(name){
    pages.forEach(function(p){p.classList.toggle('on',p.getAttribute('data-page')===name)});
    links.forEach(function(a){ if(a.getAttribute('data-r')===name)a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current')});
    document.title=(name==='main'?'':(label(name)+' · '))+'IMPERIUS 제국의 지배자들';
  }
  function label(n){var a=document.querySelector('.topnav .menu a[data-r="'+n+'"]');return a?a.textContent:''}
  function route(){
    var h=decodeURIComponent((location.hash||'').slice(1))||'main';
    if(NAMES.indexOf(h)>=0){show(h);window.scrollTo(0,0);reveal();return}
    var t=document.getElementById(h), pg=t&&t.closest('.page');
    if(pg){show(pg.getAttribute('data-page'));reveal();setTimeout(function(){t.scrollIntoView()},30);return}
    show('main');window.scrollTo(0,0);reveal();
  }
  window.addEventListener('hashchange',route);
  /* 등장 효과 */
  var io=null;
  function reveal(){
    if(!('IntersectionObserver' in window))return;
    if(!io)io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){x.target.style.opacity=1;x.target.style.transform='none';io.unobserve(x.target)}})},{rootMargin:'0px 0px -4% 0px'});
    document.querySelectorAll('.page.on .fcard,.page.on .pcard,.page.on .plc,.page.on .mi,.page.on .mapframe,.page.on .dcard,.page.on .tile').forEach(function(e){
      if(e.dataset.rv)return;e.dataset.rv=1;e.style.opacity=0;e.style.transform='translateY(14px)';e.style.transition='opacity .5s ease, transform .5s ease, border-color .25s';io.observe(e)});
  }
  /* 인물 상세 모달 */
  var modal=document.getElementById('modal'), last=null;
  function openM(card){
    last=card;
    var img=card.querySelector('.ph img');
    document.getElementById('m-img').src=img.getAttribute('data-full')||img.getAttribute('src');document.getElementById('m-img').alt=img.alt;
    document.getElementById('m-lab').textContent=card.querySelector('.lab').textContent;
    document.getElementById('m-name').textContent=card.querySelector('h4').textContent;
    document.getElementById('m-tag').textContent=card.querySelector('.tag').textContent;
    document.getElementById('m-body').innerHTML=card.querySelector('.full').innerHTML;
    modal.hidden=false;modal.setAttribute('aria-hidden','false');document.body.classList.add('mopen');
    modal.querySelector('.mtxt').scrollTop=0;modal.querySelector('.mclose').focus();
  }
  function closeM(){
    if(modal.hidden)return;modal.hidden=true;modal.setAttribute('aria-hidden','true');document.body.classList.remove('mopen');
    if(last)last.focus();
  }
  document.addEventListener('click',function(ev){
    var c=ev.target.closest('.pcard');
    if(c&&!modal.contains(ev.target)){openM(c);return}
    if(ev.target.closest('[data-close]'))closeM();
  });
  document.addEventListener('keydown',function(ev){
    if(ev.key==='Escape'){closeM();return}
    if((ev.key==='Enter'||ev.key===' ')&&document.activeElement&&document.activeElement.classList.contains('pcard')){ev.preventDefault();openM(document.activeElement)}
    if(ev.key==='Tab'&&!modal.hidden){var f=[modal.querySelector('.mclose')];ev.preventDefault();f[0].focus()}
  });
  route();
})();
