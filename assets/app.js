(function(){
  if(!('IntersectionObserver' in window))return;
  var els=document.querySelectorAll('.fcard,.pcard,.plc,.mi,.mapframe');
  els.forEach(function(e){e.style.opacity=0;e.style.transform='translateY(14px)';e.style.transition='opacity .6s ease, transform .6s ease'});
  var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){x.target.style.opacity=1;x.target.style.transform='none';io.unobserve(x.target)}})},{rootMargin:'0px 0px -6% 0px'});
  els.forEach(function(e){io.observe(e)});
})();
