(function(){
  var NAMES=['main','factions','world','map','people','monsters'];
  var pages=document.querySelectorAll('.page'), links=document.querySelectorAll('.topnav .menu a');
  var activePage='main';

  /* ===== 인물/몬스터 인덱스 ===== */
  var allCards=Array.prototype.slice.call(document.querySelectorAll('.pcard'));
  var charMap={};
  allCards.forEach(function(c){
    var h4=c.querySelector('h4');
    if(!h4)return;
    var name=h4.textContent.trim();
    charMap[name]=c;
  });

  function show(name){
    activePage=name;
    pages.forEach(function(p){p.classList.toggle('on',p.getAttribute('data-page')===name)});
    links.forEach(function(a){
      if(a.getAttribute('data-r')===name)a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    });
    document.title=(name==='main'?'':(label(name)+' · '))+'IMPERIUS';
    if(window._heroParticles)window._heroParticles(name==='main');
  }
  function label(n){var a=document.querySelector('.topnav .menu a[data-r="'+n+'"]');return a?a.textContent:''}

  /* ===== 소속 필터 (검색창 없음) ===== */
  var activeFilter={people:'ALL',monsters:'ALL'};
  function buildFilter(pageKey, secId, barId){
    var sec=document.getElementById(secId), bar=document.getElementById(barId);
    if(!sec||!bar)return;
    var groups=Array.prototype.slice.call(sec.querySelectorAll('.group'));
    var total=sec.querySelectorAll('.pcard').length;
    function makeChip(val, txt, cnt){
      var b=document.createElement('button');
      b.type='button';b.className='fchip'+(val==='ALL'?' on':'');
      b.setAttribute('role','tab');b.setAttribute('aria-selected',val==='ALL'?'true':'false');
      b.dataset.val=val;
      b.innerHTML='<span>'+txt+'</span><span class="fcnt">'+cnt+'</span>';
      b.addEventListener('click',function(){applyFilter(pageKey,secId,barId,val)});
      return b;
    }
    bar.appendChild(makeChip('ALL','전체',total));
    groups.forEach(function(g){
      var h3=g.querySelector('.ghead h3');
      if(!h3)return;
      var name=h3.textContent.trim();
      var cnt=g.querySelectorAll('.pcard').length;
      g.dataset.gname=name;
      bar.appendChild(makeChip(name,name,cnt));
    });
  }
  function applyFilter(pageKey, secId, barId, val){
    activeFilter[pageKey]=val;
    var sec=document.getElementById(secId), bar=document.getElementById(barId);
    if(!sec||!bar)return;
    var vals=String(val).split('|');
    bar.querySelectorAll('.fchip').forEach(function(b){
      var on=b.dataset.val===val || (vals.length>1 && vals.indexOf(b.dataset.val)>=0);
      b.classList.toggle('on',on);
      b.setAttribute('aria-selected',on?'true':'false');
    });
    sec.querySelectorAll('.group').forEach(function(g){
      g.classList.toggle('fhidden', val!=='ALL' && vals.indexOf(g.dataset.gname)<0);
    });
    reveal();
  }
  buildFilter('people','people','people-fbar');
  buildFilter('monsters','monsters','monsters-fbar');

  /* ===== 세력 카드 미니 아바타 + 소속 인물 보기 ===== */
  document.querySelectorAll('#page-factions .fcard[data-chars]').forEach(function(fc){
    var chars=(fc.getAttribute('data-chars')||'').split(',').map(function(s){return s.trim()}).filter(Boolean);
    var grp=fc.getAttribute('data-group')||'ALL';
    var foot=document.createElement('div');foot.className='fcard-foot';
    var list=document.createElement('div');list.className='mini-list';
    chars.forEach(function(name){
      var card=charMap[name];if(!card)return;
      var img=card.querySelector('.ph img');
      var b=document.createElement('button');b.type='button';b.className='mini-av';
      b.title=name+' 자세히 보기';b.setAttribute('aria-label',name+' 자세히 보기');
      b.dataset.char=name;
      b.innerHTML='<img src="'+img.getAttribute('src')+'" alt="'+name+'" loading="lazy">';
      list.appendChild(b);
    });
    var jmp=document.createElement('button');jmp.type='button';jmp.className='fjump';
    jmp.textContent='소속 인물 보기 ›';
    jmp.addEventListener('click',function(){
      /* 등장인물 페이지로 이동하지 않고, 장소 확대 모달과 같은 방식으로 세력 소속 인물 모달을 띄운다 */
      openFaction(fc);
    });
    foot.appendChild(list);foot.appendChild(jmp);fc.appendChild(foot);
  });

  /* ===== 거점/던전 카드 하단 관련 인물 미니 칩 (이미지 위 오버레이 금지) ===== */
  document.querySelectorAll('.plc[data-chars], .dcard[data-chars]').forEach(function(el){
    var chars=(el.getAttribute('data-chars')||'').split(',').map(function(s){return s.trim()}).filter(Boolean);
    var row=document.createElement('div');row.className='rel-row';
    chars.forEach(function(name){
      var card=charMap[name];if(!card)return;
      var img=card.querySelector('.ph img');
      var b=document.createElement('button');b.type='button';b.className='rel-chip';
      b.dataset.char=name;
      b.innerHTML='<img src="'+img.getAttribute('src')+'" alt="" loading="lazy"><span>'+name+'</span>';
      row.appendChild(b);
    });
    if(row.children.length)el.appendChild(row);
  });

  /* ===== 인터랙티브 월드맵 핀 23곳 ===== */
  var PINS=[
    {x:54.6,y:43.0,t:'수도 에를란 · 중앙 권역',place:'에를란',s:'성(聖) 아우렐 신정국 수도',c:'리베르티드',k:'gold'},
    {x:12.2,y:32.8,t:'발트헤임 연합 제국',place:'발트헤임 연합 제국',s:'서쪽 바깥 변경 · 세베린의 기지',c:'세베린',k:'gold'},
    {x:12.8,y:59.0,t:'에스텔 병기 공방',place:'에스텔 병기 공방',s:'총책임자 셀레네 · 병기·메카 공방',c:'셀레네',k:'gold'},
    {x:50.5,y:10.8,t:'북부 슈탈',place:'하겐부르크 요새',s:'하겐부르크 요새 · 서열 1위 카이렌',c:'카이렌',k:'gold'},
    {x:30.6,y:13.8,t:'북서 투렌',place:'메르텐 탑',s:'메르텐 탑 · 서열 6위 엘비라',c:'엘비라',k:'gold'},
    {x:69.5,y:16.0,t:'북동 라우던',place:'살롱 샤를로트',s:'살롱 샤를로트 · 서열 8위 미라벨',c:'미라벨',k:'gold'},
    {x:58.4,y:26.2,t:'중부 오스텐',place:'성 오트마르 수도원',s:'성 오트마르 수도원 · 서열 5위 모르간트',c:'모르간트',k:'gold'},
    {x:83.0,y:33.2,t:'동부 카르센',place:'에르켄성',s:'에르켄성 · 서열 2위 실베르트',c:'실베르트',k:'gold'},
    {x:39.2,y:28.5,t:'서부 피엘렌 수렵림',place:'브룬발트 산장',s:'브룬발트 산장 · 서열 10위 하슬',c:'하슬',k:'gold'},
    {x:72.3,y:57.0,t:'동남 헤르비크령',place:'리젠호프성',s:'리젠호프성 · 서열 3위 벨사라',c:'벨사라',k:'gold'},
    {x:73.0,y:70.0,t:'남동 페르젠',place:'볼켄 저택',s:'볼켄 저택 · 서열 4위 제르카인',c:'제르카인',k:'gold'},
    {x:31.5,y:60.5,t:'남서 드로벤',place:'아우레움 투기장',s:'아우레움 투기장 · 서열 7위 레오폴드',c:'레오폴드',k:'gold'},
    {x:43.3,y:76.8,t:'남부 세디안',place:'베르니크 저수궁',s:'베르니크 저수궁 · 서열 9위 솔란',c:'솔란',k:'gold'},
    {x:82.8,y:12.5,t:'그라이프 첨탑',place:'그라이프 첨탑',s:'레이드 SSS · 수호자 폭풍의 아즈말',c:'폭풍의 아즈말',k:'dung'},
    {x:31.0,y:34.0,t:'그림멜 대공동',place:'그림멜 대공동',s:'레이드 SSS · 수호자 거신 켈트',c:'거신 켈트',k:'dung'},
    {x:26.8,y:47.5,t:'알바렌 정원',place:'알바렌 정원',s:'레이드 SSS · 수호자 시든 나쉬',c:'시든 나쉬',k:'dung'},
    {x:41.6,y:58.8,t:'미메른 성소',place:'미메른 성소',s:'레이드 SSS · 수호자 뿌리의 어미 브리겐',c:'뿌리의 어미 브리겐',k:'dung'},
    {x:60.0,y:15.0,t:'히엘마르 빙폭',place:'히엘마르 빙폭',s:'던전 A~S급 · 서리의 유른',c:'서리의 유른',k:'dung'},
    {x:91.5,y:55.0,t:'콜그룬트 잿불 협곡',place:'콜그룬트 잿불 협곡',s:'던전 S~SS급 · 이그나토르',c:'이그나토르',k:'dung'},
    {x:91.3,y:80.2,t:'네벨린 소택',place:'네벨린 소택',s:'던전 C~B급 · 로운델',c:'로운델',k:'dung'},
    {x:90.2,y:87.6,t:'바르크하임 수로',place:'바르크하임 수로',s:'던전 B~A급 · 수문장 카브로',c:'수문장 카브로',k:'dung'},
    {x:55.0,y:83.0,t:'셰르바란 갱도',place:'셰르바란 갱도',s:'던전 E~D급 · 솔트퀸',c:'솔트퀸',k:'dung'},
    {x:49.8,y:91.6,t:'아스카론 폐허',place:'아스카론 폐허',s:'던전 D~C급 · 모래바람의 카사르',c:'모래바람의 카사르',k:'dung'}
  ];
  var wmap=document.getElementById('wmap'), mapTip=document.getElementById('map-tip');
  if(wmap&&mapTip){
    PINS.forEach(function(p){
      var b=document.createElement('button');
      b.type='button';
      b.className='pmk'+(p.k==='dung'?' pmk-dung':'');
      b.style.left=p.x+'%';b.style.top=p.y+'%';
      b.setAttribute('aria-label',p.t+' 장소 크게 보기');
      function showTip(){
        mapTip.innerHTML='<strong>'+p.t+'</strong><span>'+p.s+'</span><small>클릭해서 장소 크게 보기</small>';
        mapTip.style.left=p.x+'%';mapTip.style.top=p.y+'%';
        mapTip.className='map-tip'+(p.y<26?' below':'')+(p.x>76?' left':(p.x<22?' right':''));
        mapTip.hidden=false;
      }
      function hideTip(){mapTip.hidden=true}
      b.addEventListener('mouseenter',showTip);
      b.addEventListener('focus',showTip);
      b.addEventListener('mouseleave',hideTip);
      b.addEventListener('blur',hideTip);
      b.addEventListener('click',function(){
        hideTip();
        openPlace(p);
      });
      wmap.appendChild(b);
    });
  }


  /* ===== v1248 장소 스포트라이트: 지도 핀 → 장소 크게 보기 → 관련 인물 → 장소로 돌아가기 ===== */
  var pmodal=document.getElementById('pmodal'), pmLast=null, pmCurrent=null, fromPlace=null;
  var backBtn=document.getElementById('m-back-place');
  function txt(el){return el?el.textContent.replace(/\s+/g,' ').trim():''}
  function findPlace(p){
    var list=Array.prototype.slice.call(document.querySelectorAll('.plc, .dcard'));
    var hit=list.filter(function(el){var im=el.querySelector('img');return im&&txt(im)===''&&im.alt===p.place});
    if(!hit.length){
      /* 발트헤임 연합 제국 핀: 같은 카드에 묶인 인물(세베린)의 장소 카드 */
      hit=list.filter(function(el){return (el.getAttribute('data-chars')||'').split(',').map(function(x){return x.trim()}).indexOf(p.c)>=0});
    }
    return hit[0]||null;
  }
  function placeData(p){
    var el=(p&&p.el)||findPlace(p);
    if(!el)return null;
    var im=el.querySelector('img');
    var d={img:im.getAttribute('src'),alt:im.alt,chars:[],desc:[]};
    d.chars=(el.getAttribute('data-chars')||'').split(',').map(function(x){return x.trim()}).filter(Boolean);
    if(el.classList.contains('dcard')){
      ['.boss','.boss2'].forEach(function(sel){var t=txt(el.querySelector(sel));if(t)d.desc.push(t)});
      var ps=el.querySelectorAll(':scope > p:not(.boss):not(.boss2)');
      Array.prototype.forEach.call(ps,function(x){var t=txt(x);if(t)d.desc.push(t)});
    }else{
      ['.one','.more'].forEach(function(sel){var t=txt(el.querySelector(sel));if(t)d.desc.push(t)});
    }
    /* 지도 아래 기존 지역 설명(에를란·발트헤임 연합 제국) */
    Array.prototype.forEach.call(document.querySelectorAll('#map .mapinfo .mi'),function(mi){
      var h=txt(mi.querySelector('h3'));
      if(h&&(p.t.indexOf(h)===0||p.place===h)){var t=txt(mi.querySelector('p'));if(t&&d.desc.indexOf(t)<0)d.desc.unshift(t)}
    });
    return d;
  }
  /* 장소 카드 이미지 → 같은 장소 스포트라이트 모달 */
  function openPlaceCard(el){
    var im=el.querySelector('img');
    openPlace({el:el,place:im?im.alt:'',t:im?im.alt:'',c:''});
  }
  document.querySelectorAll('.plc .frame, .dcard .dimg').forEach(function(fr){
    var im=fr.querySelector('img'); if(!im)return;
    fr.classList.add('place-zoom');
    fr.setAttribute('tabindex','0');fr.setAttribute('role','button');
    fr.setAttribute('aria-label',im.alt+' 크게 보기');
    var ic=document.createElement('span');ic.className='pz-ic';ic.setAttribute('aria-hidden','true');
    ic.innerHTML='<svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 1.5H12.5V5.5M12.5 1.5L8 6M5.5 12.5H1.5V8.5M1.5 12.5L6 8"/></svg>';
    fr.appendChild(ic);
  });

  function openPlace(p,keepFocus){
    var d=placeData(p);
    if(!d||!pmodal){ if(charMap[p.c])openM(charMap[p.c]); return; }
    pmCurrent=p;
    if(!keepFocus)pmLast=document.activeElement;
    var img=document.getElementById('pm-img');
    img.src=d.img;img.alt=d.alt;
    document.getElementById('pm-name').textContent=d.alt;
    var desc=document.getElementById('pm-desc');desc.innerHTML='';
    d.desc.forEach(function(t){var pe=document.createElement('p');pe.textContent=t;desc.appendChild(pe)});
    var chips=document.getElementById('pm-chips');chips.innerHTML='';
    d.chars.forEach(function(name){
      var card=charMap[name];if(!card)return;
      var ci=card.querySelector('.ph img');
      var b=document.createElement('button');b.type='button';b.className='pm-chip';
      b.dataset.pmChar=name;b.setAttribute('aria-label',name+' 자세히 보기');
      var lab=card.querySelector('.ph .lab');
      b.innerHTML='<img src="'+ci.getAttribute('src')+'" alt="" loading="lazy"><span><span class="pm-cn"></span><span class="pm-cf"></span></span>';
      b.querySelector('.pm-cn').textContent=name;
      b.querySelector('.pm-cf').textContent=txt(lab);
      chips.appendChild(b);
    });
    document.getElementById('pm-rel').hidden=!chips.children.length;
    pmodal.hidden=false;pmodal.setAttribute('aria-hidden','false');document.body.classList.add('mopen');document.body.classList.add('popen');
    pmodal.querySelector('.pdlg').scrollTop=0;
    pmodal.querySelector('.mclose').focus();
  }
  function closePlace(){
    if(!pmodal||pmodal.hidden)return;
    pmodal.hidden=true;pmodal.setAttribute('aria-hidden','true');document.body.classList.remove('popen');
    pmCurrent=null;
    if(modal.hidden&&(!mapLb||mapLb.hidden)&&(!fmodal||fmodal.hidden))document.body.classList.remove('mopen');
    if(pmLast&&pmLast.focus)pmLast.focus();
  }
  function setFromPlace(p){
    fromPlace=p||null;
    fromFaction=null;
    if(backBtn)backBtn.textContent='← 장소로 돌아가기';
    modal.classList.toggle('from-place',!!fromPlace);
    if(backBtn)backBtn.hidden=!fromPlace;
  }
  function backToPlace(){
    if(!fromPlace)return;
    var p=fromPlace;
    closeM();
    openPlace(p,true);
  }
  if(backBtn)backBtn.addEventListener('click',function(){if(fromFaction)backToFaction();else backToPlace()});

  /* ===== 세력 소속 인물 모달: 세력 카드 → 세력 확대(소속 인물) → 인물 → 세력으로 돌아가기 ===== */
  var fmodal=document.getElementById('fmodal'), fmLast=null, fmCurrent=null, fromFaction=null;
  function openFaction(fc,keepFocus){
    if(!fmodal||!fc)return;
    fmCurrent=fc;
    if(!keepFocus)fmLast=document.activeElement;
    var ico=fc.querySelector('.ico'), box=document.getElementById('fm-ico');
    box.innerHTML='';
    if(ico)box.appendChild(ico.cloneNode(true));
    document.getElementById('fm-name').textContent=txt(fc.querySelector('h3'));
    var chip=document.getElementById('fm-chip'), ct=txt(fc.querySelector('.chip'));
    chip.textContent=ct;chip.hidden=!ct;
    var desc=document.getElementById('fm-desc');desc.innerHTML='';
    Array.prototype.forEach.call(fc.children,function(ch){
      if(ch.tagName==='P')desc.appendChild(ch.cloneNode(true));
    });
    var chips=document.getElementById('fm-chips');chips.innerHTML='';
    (fc.getAttribute('data-chars')||'').split(',').map(function(x){return x.trim()}).filter(Boolean).forEach(function(name){
      var card=charMap[name];if(!card)return;
      var ci=card.querySelector('.ph img');
      var b=document.createElement('button');b.type='button';b.className='pm-chip';
      b.dataset.fmChar=name;b.setAttribute('aria-label',name+' 자세히 보기');
      b.innerHTML='<img src="'+ci.getAttribute('src')+'" alt="" loading="lazy"><span><span class="pm-cn"></span><span class="pm-cf"></span></span>';
      b.querySelector('.pm-cn').textContent=name;
      b.querySelector('.pm-cf').textContent=txt(card.querySelector('.ph .lab'));
      chips.appendChild(b);
    });
    document.getElementById('fm-rel').hidden=!chips.children.length;
    fmodal.hidden=false;fmodal.setAttribute('aria-hidden','false');
    document.body.classList.add('mopen');document.body.classList.add('popen');
    fmodal.querySelector('.fdlg').scrollTop=0;
    fmodal.querySelector('.mclose').focus();
  }
  function closeFaction(){
    if(!fmodal||fmodal.hidden)return;
    fmodal.hidden=true;fmodal.setAttribute('aria-hidden','true');document.body.classList.remove('popen');
    fmCurrent=null;
    if(modal.hidden&&(!pmodal||pmodal.hidden)&&(!mapLb||mapLb.hidden))document.body.classList.remove('mopen');
    if(fmLast&&fmLast.focus)fmLast.focus();
  }
  function setFromFaction(fc){
    fromFaction=fc||null;
    if(fromFaction){
      fromPlace=null;
      modal.classList.add('from-place');
      if(backBtn){backBtn.hidden=false;backBtn.textContent='← 세력으로 돌아가기'}
    }else if(backBtn&&!fromPlace){
      backBtn.textContent='← 장소로 돌아가기';
    }
  }
  function backToFaction(){
    if(!fromFaction)return;
    var fc=fromFaction;
    setFromFaction(null);
    closeM();
    openFaction(fc,true);
  }

  /* ===== 월드맵 전체화면 확대 뷰어 ===== */
  var mapLb=document.getElementById('map-lb'), mapLbImg=document.getElementById('map-lb-img');
  var zoomBtn=document.getElementById('map-zoom-btn'), wmapImg=document.getElementById('wmap-img');
  function openLb(){
    if(!mapLb||!wmapImg)return;
    mapLbImg.src=wmapImg.src;
    mapLb.hidden=false;mapLb.setAttribute('aria-hidden','false');document.body.classList.add('mopen');
  }
  function closeLb(){
    if(!mapLb||mapLb.hidden)return;
    mapLb.hidden=true;mapLb.setAttribute('aria-hidden','true');
    if(modal.hidden)document.body.classList.remove('mopen');
  }
  if(zoomBtn)zoomBtn.addEventListener('click',openLb);
  var zoomBtnM=document.getElementById('map-zoom-btn-m');
  if(zoomBtnM)zoomBtnM.addEventListener('click',openLb);

  /* ===== 등장 효과 ===== */
  var io=null;
  function reveal(){
    if(!('IntersectionObserver' in window))return;
    if(!io)io=new IntersectionObserver(function(en){
      en.forEach(function(x){if(x.isIntersecting){x.target.style.opacity=1;x.target.style.transform='none';io.unobserve(x.target)}});
    },{rootMargin:'0px 0px -4% 0px'});
    document.querySelectorAll('.page.on .fcard,.page.on .pcard,.page.on .plc,.page.on .mi,.page.on .mapframe,.page.on .dcard,.page.on .timeline li').forEach(function(e){
      if(e.dataset.rv)return;
      e.dataset.rv=1;e.style.opacity=0;e.style.transform='translateY(14px)';
      e.style.transition='opacity .45s ease, transform .45s ease, border-color .25s';
      io.observe(e);
    });
  }

  /* v1248 중심 장면 은은한 등장 */
  (function(){
    var els=document.querySelectorAll('.wt-banner, #factions .sh, #factions .fgrid, #map .sh, #map .mapframe');
    if(!('IntersectionObserver' in window))return;
    var so=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){x.target.classList.add('rv-in');so.unobserve(x.target)}})},{rootMargin:'0px 0px -6% 0px'});
    els.forEach(function(e){e.classList.add('rv-soft');so.observe(e)});
  })();

  /* ===== 인물·몬스터 모달 (1.png 단일 표시 + 이전/다음 + 스와이프 + 링크 복사) ===== */
  var modal=document.getElementById('modal'), last=null, curList=[], curIdx=-1, curName='';
  function getNavList(card){
    var pg=card.closest('.page');
    if(!pg)return allCards;
    var vis=Array.prototype.slice.call(pg.querySelectorAll('.group:not(.fhidden) .pcard'));
    return vis.indexOf(card)>=0?vis:Array.prototype.slice.call(pg.querySelectorAll('.pcard'));
  }
  function renderM(card){
    var img=card.querySelector('.ph img');
    curName=card.querySelector('h4').textContent.trim();
    document.getElementById('m-img').src=img.getAttribute('data-full')||img.getAttribute('src');
    document.getElementById('m-img').alt=img.alt;
    document.getElementById('m-lab').textContent=card.querySelector('.lab').textContent;
    document.getElementById('m-name').textContent=curName;
    document.getElementById('m-tag').textContent=card.querySelector('.tag').textContent;
    document.getElementById('m-body').innerHTML=card.querySelector('.full').innerHTML;
    var posEl=document.getElementById('m-pos');
    if(posEl&&curList.length)posEl.textContent=(curIdx+1)+' / '+curList.length;
    modal.querySelector('.mtxt').scrollTop=0;
  }
  function openM(card,srcPlace){
    setFromPlace(srcPlace||null);
    last=document.activeElement;
    curList=getNavList(card);
    curIdx=curList.indexOf(card);
    renderM(card);
    modal.hidden=false;modal.setAttribute('aria-hidden','false');document.body.classList.add('mopen');
    modal.querySelector('.mclose').focus();
  }
  function stepM(dir){
    if(modal.hidden||!curList.length)return;
    curIdx=(curIdx+dir+curList.length)%curList.length;
    renderM(curList[curIdx]);
  }
  function closeM(){
    if(modal.hidden)return;
    modal.hidden=true;modal.setAttribute('aria-hidden','true');
    if((!mapLb||mapLb.hidden)&&(!fmodal||fmodal.hidden))document.body.classList.remove('mopen');
    if(last&&last.focus)last.focus();
  }
  var mPrev=document.getElementById('m-prev'), mNext=document.getElementById('m-next');
  if(mPrev)mPrev.addEventListener('click',function(){stepM(-1)});
  if(mNext)mNext.addEventListener('click',function(){stepM(1)});

  /* 모달 터치 스와이프 */
  var touchX=0, touchY=0;
  var mdlg=modal.querySelector('.mdlg');
  if(mdlg){
    mdlg.addEventListener('touchstart',function(ev){
      if(ev.touches.length!==1)return;
      touchX=ev.touches[0].clientX;touchY=ev.touches[0].clientY;
    },{passive:true});
    mdlg.addEventListener('touchend',function(ev){
      if(!ev.changedTouches.length)return;
      var dx=ev.changedTouches[0].clientX-touchX, dy=ev.changedTouches[0].clientY-touchY;
      if(Math.abs(dx)>52 && Math.abs(dx)>Math.abs(dy)*1.3)stepM(dx<0?1:-1);
    },{passive:true});
  }

  /* 링크 복사 + 토스트 */
  var toast=document.getElementById('toast'), toastTimer=null;
  function showToast(msg){
    if(!toast)return;
    toast.textContent=msg;toast.hidden=false;
    clearTimeout(toastTimer);
    toastTimer=setTimeout(function(){toast.hidden=true},2000);
  }
  var mCopy=document.getElementById('m-copy');
  if(mCopy){
    mCopy.addEventListener('click',function(){
      var url=location.origin+location.pathname+'#char/'+encodeURIComponent(curName);
      if(navigator.clipboard&&navigator.clipboard.writeText){
        navigator.clipboard.writeText(url).then(function(){showToast(curName+' 링크를 복사했다')}).catch(function(){showToast(url)});
      }else{
        showToast(url);
      }
    });
  }

  /* 클릭 & 키보드 이벤트 */
  document.addEventListener('click',function(ev){
    var mnavBtn=ev.target.closest('[data-mnav]');
    if(mnavBtn){stepM(parseInt(mnavBtn.getAttribute('data-mnav'),10));return}
    if(ev.target.closest('[data-lb-close]')){closeLb();return}
    var pmc=ev.target.closest('[data-pm-char]');
    if(pmc&&pmodal&&!pmodal.hidden){
      var pc=charMap[pmc.getAttribute('data-pm-char')], src=pmCurrent;
      if(pc){pmodal.hidden=true;pmodal.setAttribute('aria-hidden','true');document.body.classList.remove('popen');openM(pc,src);}
      return;
    }
    var fmc=ev.target.closest('[data-fm-char]');
    if(fmc&&fmodal&&!fmodal.hidden){
      var fpc=charMap[fmc.getAttribute('data-fm-char')], fsrc=fmCurrent;
      if(fpc){fmodal.hidden=true;fmodal.setAttribute('aria-hidden','true');document.body.classList.remove('popen');openM(fpc);setFromFaction(fsrc);}
      return;
    }
    if(ev.target.closest('[data-fclose]')){closeFaction();return}
    if(ev.target.closest('[data-pclose]')){closePlace();return}
    var pzoom=ev.target.closest('.place-zoom');
    if(pzoom){var pel=pzoom.closest('.plc, .dcard');if(pel){openPlaceCard(pel);return}}
    if(ev.target.closest('[data-close]')){if(fromFaction&&ev.target.closest('.mback')){backToFaction();}else if(fromPlace&&ev.target.closest('.mback')){backToPlace();}else{closeM();setFromFaction(null);setFromPlace(null);}return}
    var cl=ev.target.closest('[data-char]');
    if(cl&&!modal.contains(ev.target)){
      var target=charMap[cl.getAttribute('data-char')];
      if(target)openM(target);
      return;
    }
    var c=ev.target.closest('.pcard');
    if(c&&!modal.contains(ev.target)){openM(c);return}
  });
  document.addEventListener('keydown',function(ev){
    if(ev.key==='Escape'){if(mapLb&&!mapLb.hidden)closeLb();else if(pmodal&&!pmodal.hidden)closePlace();else if(fmodal&&!fmodal.hidden)closeFaction();else if(!modal.hidden&&fromFaction){backToFaction();}else if(fromPlace){backToPlace();}else closeM();return}
    if(!modal.hidden&&!fromPlace){
      if(ev.key==='ArrowLeft'){ev.preventDefault();stepM(-1);return}
      if(ev.key==='ArrowRight'){ev.preventDefault();stepM(1);return}
    }
    if((ev.key==='Enter'||ev.key===' ')&&document.activeElement&&document.activeElement.classList.contains('place-zoom')){
      var kpel=document.activeElement.closest('.plc, .dcard');
      if(kpel){ev.preventDefault();openPlaceCard(kpel);return}
    }
    if((ev.key==='Enter'||ev.key===' ')&&document.activeElement&&document.activeElement.classList.contains('pcard')){
      ev.preventDefault();openM(document.activeElement);
    }
  });

  /* ===== 라우팅 (딥링크 #char/<이름> 포함) ===== */
  function route(){
    var raw=(location.hash||'').slice(1);
    var h=decodeURIComponent(raw)||'main';
    if(h.indexOf('char/')===0||h.indexOf('people/')===0){
      var cname=h.slice(h.indexOf('/')+1);
      var card=charMap[cname];
      if(card){
        var pg=card.closest('.page');
        show(pg?pg.getAttribute('data-page'):'people');
        reveal();
        openM(card);
        return;
      }
    }
    if(NAMES.indexOf(h)>=0){show(h);window.scrollTo(0,0);reveal();return}
    var t=document.getElementById(h), pg2=t&&t.closest('.page');
    if(pg2){show(pg2.getAttribute('data-page'));reveal();setTimeout(function(){t.scrollIntoView()},30);return}
    show('main');window.scrollTo(0,0);reveal();
  }
  window.addEventListener('hashchange',route);

  /* ===== 스크롤 진행 바 & 플로팅 맨 위로 버튼 ===== */
  var prog=document.getElementById('scroll-prog'), fabTop=document.getElementById('fab-top');
  function onScroll(){
    var sh=document.documentElement.scrollHeight-window.innerHeight;
    var pct=sh>0?Math.min(100,Math.max(0,(window.scrollY/sh)*100)):0;
    if(prog)prog.style.width=pct+'%';
    if(fabTop)fabTop.hidden=window.scrollY<280;
  }
  window.addEventListener('scroll',onScroll,{passive:true});
  if(fabTop)fabTop.addEventListener('click',function(){window.scrollTo({top:0,behavior:'smooth'})});
  /* ===== 히어로 미세 금분/잿불 파티클 ===== */
  (function initParticles(){
    var cv=document.getElementById('hero-canvas');
    if(!cv||!cv.getContext)return;
    if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    var ctx=cv.getContext('2d'), w=0, h=0, raf=0, running=false;
    var pts=[];
    function resize(){
      var rect=cv.parentElement.getBoundingClientRect();
      w=cv.width=Math.max(300,Math.floor(rect.width));
      h=cv.height=Math.max(300,Math.floor(rect.height));
      if(!pts.length){
        for(var i=0;i<38;i++){
          pts.push({x:Math.random()*w,y:Math.random()*h,r:0.9+Math.random()*2.1,vy:0.18+Math.random()*0.42,vx:(Math.random()-0.5)*0.22,a:0.18+Math.random()*0.5,ph:Math.random()*6.28});
        }
      }
    }
    function tick(){
      if(!running)return;
      ctx.clearRect(0,0,w,h);
      var crim=false;
      for(var i=0;i<pts.length;i++){
        var p=pts[i];
        p.y-=p.vy;p.x+=p.vx+Math.sin(p.ph)*0.12;p.ph+=0.018;
        if(p.y<-10){p.y=h+10;p.x=Math.random()*w}
        if(p.x<-10)p.x=w+10;if(p.x>w+10)p.x=-10;
        var alpha=p.a*(0.6+0.4*Math.sin(p.ph));
        ctx.beginPath();
        ctx.arc(p.x,p.y,p.r,0,6.283);
        ctx.fillStyle=crim?('rgba(234,116,132,'+alpha.toFixed(3)+')'):('rgba(230,204,142,'+alpha.toFixed(3)+')');
        ctx.fill();
      }
      raf=requestAnimationFrame(tick);
    }
    window.addEventListener('resize',resize);
    window._heroParticles=function(on){
      if(on&&!running){resize();running=true;tick()}
      else if(!on&&running){running=false;cancelAnimationFrame(raf)}
    };
  })();

  /* ===== BGM: PeriTune 「Hesitation」 (들어오면 즉시 자동 ON, 페이드인 없음) ===== */
  var bgmBtn=document.getElementById('fab-bgm');
  var bgmAudio=document.getElementById('bgm-audio');
  var bgmOn=false, bgmFadeTimer=null, userMuted=false, bgmArmed=false;
  var BGM_TARGET=0.40, BGM_START=0.02, BGM_FADE_MS=1200;
  var BGM_KEY='imperius-bgm-v2'; /* index.html · webtoon.html 공통 ON/OFF 저장 */
  var BGM_GESTURES=['click','touchend','pointerup','keydown'];
  function bgmPref(){ try{ return localStorage.getItem(BGM_KEY); }catch(_){ return null; } }
  function bgmSavePref(v){ try{ localStorage.setItem(BGM_KEY,v); }catch(_){} }
  userMuted = bgmPref()==='off';
  function bgmFade(from,to,ms,done){
    if(bgmFadeTimer){clearInterval(bgmFadeTimer);bgmFadeTimer=null;}
    if(!bgmAudio)return;
    var t0=Date.now();
    try{bgmAudio.volume=from;}catch(_){}
    bgmFadeTimer=setInterval(function(){
      var k=Math.min(1,(Date.now()-t0)/ms);
      var e=k<0.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
      try{bgmAudio.volume=Math.max(0,Math.min(1,from+(to-from)*e));}catch(_){}
      if(k>=1){clearInterval(bgmFadeTimer);bgmFadeTimer=null;if(done)done();}
    },40);
  }
  function updateBgmUi(){
    if(!bgmBtn)return;
    bgmBtn.classList.toggle('on',bgmOn);
    bgmBtn.classList.toggle('playing',bgmOn);
    bgmBtn.setAttribute('aria-pressed',bgmOn?'true':'false');
    var t=bgmBtn.querySelector('.bgm-txt');
    if(t)t.textContent=bgmOn?'BGM ON':'BGM OFF';
  }
  function disarmBgmGesture(){
    if(!bgmArmed)return;
    bgmArmed=false;
    BGM_GESTURES.forEach(function(ev){document.removeEventListener(ev,onFirstGesture,true);});
  }
  function onFirstGesture(e){
    if(userMuted||(bgmOn&&bgmAudio&&!bgmAudio.paused)){disarmBgmGesture();return;}
    if(bgmBtn&&e.target&&bgmBtn.contains(e.target))return; /* 버튼은 자체 클릭 처리 */
    startBgm(true);
  }
  function armBgmGesture(){
    if(bgmArmed||userMuted)return;
    bgmArmed=true;
    BGM_GESTURES.forEach(function(ev){document.addEventListener(ev,onFirstGesture,true);});
  }
  /* auto=true: 페이지 로드 시 즉시 자동 시도 (막히면 첫 조작 순간 바로 시작) */
  function startBgm(auto){
    if(!bgmAudio)return;
    if(bgmFadeTimer){clearInterval(bgmFadeTimer);bgmFadeTimer=null;}
    bgmOn=true;
    updateBgmUi();
    try{bgmAudio.volume=BGM_TARGET;}catch(_){}
    var p;
    try{ p=bgmAudio.play(); }catch(_){ p=null; }
    if(p&&typeof p.then==='function'){
      p.then(function(){ disarmBgmGesture(); if(bgmOn&&!auto) showToast('BGM 재생 중'); })
       .catch(function(err){
         bgmOn=false;
         updateBgmUi();
         if(auto){ armBgmGesture(); }
         else { showToast('브라우저가 재생을 막았어. 다시 눌러줘'); }
       });
    }else if(!auto){
      showToast('BGM 재생 중');
    }
  }
  function stopBgm(){
    bgmOn=false;
    userMuted=true;
    bgmSavePref('off');
    disarmBgmGesture();
    updateBgmUi();
    if(!bgmAudio)return;
    var cur=bgmAudio.volume;
    bgmFade(cur,0,500,function(){ if(!bgmOn){ bgmAudio.pause(); } });
    showToast('BGM 정지');
  }
  if(bgmBtn){
    bgmBtn.addEventListener('click',function(){
      if(bgmOn&&!bgmAudio.paused){ stopBgm(); }
      else { userMuted=false; bgmSavePref('on'); disarmBgmGesture(); startBgm(false); }
    });
  }
  if(bgmAudio){
    bgmAudio.addEventListener('error',function(){
      if(bgmOn){bgmOn=false;updateBgmUi();showToast('BGM을 불러오지 못했어');}
    });
    if(userMuted){ try{bgmAudio.volume=BGM_TARGET;bgmAudio.autoplay=false;bgmAudio.pause();}catch(_){} updateBgmUi(); }
    else { startBgm(true); }
  }


  /* ===== v1251 IMPERIUS 입장 게이트: 입장 클릭(사용자 제스처) 안에서 즉시 BGM 재생 ===== */
  var impGate=document.getElementById('imp-gate');
  var impGateOpen=false;
  function impGateEntered(){ try{ return sessionStorage.getItem('imperius-entered')==='1'; }catch(_){ return false; } }
  function impGateDismiss(animate){
    var root=document.documentElement;
    if(!impGate){
      root.classList.remove('imp-gate-lock'); root.classList.add('imp-entered'); return;
    }
    if(!animate){
      impGate.style.display='none';
      root.classList.remove('imp-gate-lock'); root.classList.add('imp-entered','imp-gate-done'); return;
    }
    /* v1252: 연출이 끝날 때(약 2.2초)까지 imp-entered(=display:none)를 붙이지 않음.
       v1251 버그: 클릭 즉시 imp-entered가 붙어 게이트가 0초 만에 사라졌음 */
    void impGate.offsetWidth; /* 강제 리플로우: 시작 상태를 먼저 확정 */
    impGate.classList.add('opening');
    impGate.setAttribute('aria-hidden','true');
    requestAnimationFrame(function(){ requestAnimationFrame(function(){ root.classList.add('imp-gate-revealing'); }); });
    setTimeout(function(){
      impGate.style.display='none';
      root.classList.remove('imp-gate-lock');
      root.classList.add('imp-entered');
      setTimeout(function(){ root.classList.add('imp-gate-done'); root.classList.remove('imp-gate-revealing'); }, 60);
    }, 2200);
  }
  function impGateEnter(){
    if(impGateOpen)return;
    impGateOpen=true;
    /* 동기 재생: await/타이머 없이 클릭 핸들러 안에서 바로 호출 */
    if(bgmAudio){
      if(bgmFadeTimer){clearInterval(bgmFadeTimer);bgmFadeTimer=null;}
      try{ bgmAudio.muted=false; bgmAudio.volume=BGM_TARGET; }catch(_){}
      var gp=null;
      try{ gp=bgmAudio.play(); }catch(_){}
      if(gp&&typeof gp.then==='function'){
        gp.then(function(){ bgmOn=true; updateBgmUi(); disarmBgmGesture(); })
          .catch(function(){ bgmOn=false; updateBgmUi(); armBgmGesture(); });
      }
    }
    bgmOn=true; userMuted=false;
    bgmSavePref('on');
    updateBgmUi();
    try{ sessionStorage.setItem('imperius-entered','1'); }catch(_){}
    impGateDismiss(true);
  }
  if(impGate){
    if(impGateEntered()||document.documentElement.classList.contains('imp-entered')){
      impGateOpen=true;
      impGateDismiss(false);
    }else{
      document.documentElement.classList.add('imp-gate-lock');
      impGate.addEventListener('click',impGateEnter);
      impGate.addEventListener('keydown',function(e){
        if(e.key==='Enter'||e.key===' '||e.key==='Spacebar'){ e.preventDefault(); impGateEnter(); }
      });
    }
  }

  route();
  onScroll();
})();
