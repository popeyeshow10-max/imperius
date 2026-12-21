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
    bar.querySelectorAll('.fchip').forEach(function(b){
      var on=b.dataset.val===val;
      b.classList.toggle('on',on);
      b.setAttribute('aria-selected',on?'true':'false');
    });
    sec.querySelectorAll('.group').forEach(function(g){
      g.classList.toggle('fhidden', val!=='ALL' && g.dataset.gname!==val);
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
      location.hash='people';
      setTimeout(function(){applyFilter('people','people','people-fbar',grp);window.scrollTo({top:0,behavior:'smooth'})},20);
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
    {x:51.3,y:44.5,t:'수도 에를란 · 중앙 권역',s:'성(聖) 아우렐 신정국 수도',c:'리베르티드',k:'gold'},
    {x:11.7,y:34.4,t:'발트헤임 연합 제국',s:'서쪽 바깥 변경 · 세베린의 기지',c:'세베린',k:'gold'},
    {x:12.1,y:54.0,t:'에스텔 병기 공방',s:'총책임자 셀레네 · 병기·메카 공방',c:'셀레네',k:'gold'},
    {x:48.0,y:12.8,t:'북부 슈탈',s:'하겐부르크 요새 · 서열 1위 카이렌',c:'카이렌',k:'gold'},
    {x:29.0,y:15.5,t:'북서 투렌',s:'메르텐 탑 · 서열 6위 엘비라',c:'엘비라',k:'gold'},
    {x:67.3,y:15.4,t:'북동 라우던',s:'살롱 샤를로트 · 서열 8위 미라벨',c:'미라벨',k:'gold'},
    {x:55.6,y:24.8,t:'중부 오스텐',s:'성 오트마르 수도원 · 서열 5위 모르간트',c:'모르간트',k:'gold'},
    {x:79.0,y:31.8,t:'동부 카르센',s:'에르켄성 · 서열 2위 실베르트',c:'실베르트',k:'gold'},
    {x:35.6,y:28.0,t:'서부 피엘렌 수렵림',s:'브룬발트 산장 · 서열 10위 하슬',c:'하슬',k:'gold'},
    {x:65.5,y:54.6,t:'동남 헤르비크령',s:'리젠호프성 · 서열 3위 벨사라',c:'벨사라',k:'gold'},
    {x:70.1,y:68.5,t:'남동 페르젠',s:'볼켄 저택 · 서열 4위 제르카인',c:'제르카인',k:'gold'},
    {x:30.2,y:58.6,t:'남서 드로벤',s:'아우레움 투기장 · 서열 7위 레오폴드',c:'레오폴드',k:'gold'},
    {x:42.1,y:73.2,t:'남부 세디안',s:'베르니크 저수궁 · 서열 9위 솔란',c:'솔란',k:'gold'},
    {x:78.9,y:14.2,t:'그라이프 첨탑',s:'레이드 SSS · 수호자 폭풍의 아즈말',c:'폭풍의 아즈말',k:'dung'},
    {x:30.1,y:19.8,t:'그림멜 대공동',s:'레이드 SSS · 수호자 거신 켈트',c:'거신 켈트',k:'dung'},
    {x:28.2,y:34.4,t:'알바렌 정원',s:'레이드 SSS · 수호자 시든 나쉬',c:'시든 나쉬',k:'dung'},
    {x:33.7,y:41.5,t:'미메른 성소',s:'레이드 SSS · 수호자 뿌리의 어미 브리겐',c:'뿌리의 어미 브리겐',k:'dung'},
    {x:58.5,y:13.8,t:'히엘마르 빙폭',s:'던전 A~S급 · 서리의 유른',c:'서리의 유른',k:'dung'},
    {x:88.0,y:52.0,t:'콜그룬트 잿불 협곡',s:'던전 S~SS급 · 이그나토르',c:'이그나토르',k:'dung'},
    {x:82.8,y:70.2,t:'네벨린 소택',s:'던전 C~B급 · 로운델',c:'로운델',k:'dung'},
    {x:87.3,y:80.5,t:'바르크하임 수로',s:'던전 B~A급 · 수문장 카브로',c:'수문장 카브로',k:'dung'},
    {x:52.6,y:76.2,t:'셰르바란 갱도',s:'던전 E~D급 · 솔트퀸',c:'솔트퀸',k:'dung'},
    {x:46.8,y:88.7,t:'아스카론 폐허',s:'던전 D~C급 · 모래바람의 카사르',c:'모래바람의 카사르',k:'dung'}
  ];
  var wmap=document.getElementById('wmap'), mapTip=document.getElementById('map-tip');
  if(wmap&&mapTip){
    PINS.forEach(function(p){
      var b=document.createElement('button');
      b.type='button';
      b.className='pmk'+(p.k==='dung'?' pmk-dung':'');
      b.style.left=p.x+'%';b.style.top=p.y+'%';
      b.setAttribute('aria-label',p.t+' — '+p.c+' 자세히 보기');
      function showTip(){
        mapTip.innerHTML='<strong>'+p.t+'</strong><span>'+p.s+'</span><small>클릭해서 '+p.c+' 보기</small>';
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
        if(charMap[p.c])openM(charMap[p.c]);
      });
      wmap.appendChild(b);
    });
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
  function openM(card){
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
    if(!mapLb||mapLb.hidden)document.body.classList.remove('mopen');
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
    if(ev.target.closest('[data-close]')){closeM();return}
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
    if(ev.key==='Escape'){if(mapLb&&!mapLb.hidden)closeLb();else closeM();return}
    if(!modal.hidden){
      if(ev.key==='ArrowLeft'){ev.preventDefault();stepM(-1);return}
      if(ev.key==='ArrowRight'){ev.preventDefault();stepM(1);return}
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

  /* ===== 분위기 전환 스위치 (공식 기록 ↔ 이면 기록) ===== */
  var modeBtn=document.getElementById('mode-toggle');
  function setCrimson(on){
    document.body.classList.toggle('crimson',on);
    if(modeBtn){
      modeBtn.setAttribute('aria-pressed',on?'true':'false');
      var lbl=modeBtn.querySelector('.mlabel');
      if(lbl)lbl.textContent=on?'이면 기록':'공식 기록';
    }
  }
  if(modeBtn){
    modeBtn.addEventListener('click',function(){
      var on=!document.body.classList.contains('crimson');
      setCrimson(on);
      if(typeof showToast==='function'){
        showToast(on?'금지된 기록 열람 중 — 세력·세계관·거점의 이면 주석이 공개됐다':'신정국 공식 기록으로 복귀');
        clearTimeout(toastTimer);
        toastTimer=setTimeout(function(){toast.hidden=true},3200);
      }
    });
  }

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
      var crim=document.body.classList.contains('crimson');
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

  /* ===== Web Audio API 다크 판타지 앰비언트 BGM (기본 OFF) ===== */
  var bgmBtn=document.getElementById('fab-bgm');
  var audioCtx=null, masterGain=null, bgmNodes=[], bgmOn=false;
  function startBgm(){
    var AC=window.AudioContext||window.webkitAudioContext;
    if(!AC)return;
    if(!audioCtx){
      audioCtx=new AC();
      masterGain=audioCtx.createGain();
      masterGain.gain.value=0.0001;
      var filter=audioCtx.createBiquadFilter();
      filter.type='lowpass';filter.frequency.value=440;filter.Q.value=0.9;
      /* slow filter breath */
      var lfo=audioCtx.createOscillator();
      var lfoG=audioCtx.createGain();
      lfo.frequency.value=0.09;lfoG.gain.value=150;
      lfo.connect(lfoG);lfoG.connect(filter.frequency);lfo.start();
      filter.connect(masterGain);masterGain.connect(audioCtx.destination);
      /* D minor atmospheric pad: D2, A2, F3, A3, C4 */
      var freqs=[73.42,110.0,174.61,220.0,261.63];
      var gains=[0.26,0.22,0.16,0.12,0.08];
      freqs.forEach(function(f,idx){
        var o=audioCtx.createOscillator();
        var g=audioCtx.createGain();
        o.type=idx<2?'triangle':'sine';
        o.frequency.value=f;
        o.detune.value=(idx%2===0?-4:4);
        g.gain.value=gains[idx];
        o.connect(g);g.connect(filter);o.start();
        bgmNodes.push(o);
      });
    }
    if(audioCtx.state==='suspended')audioCtx.resume();
    var now=audioCtx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(Math.max(0.0001,masterGain.gain.value),now);
    masterGain.gain.exponentialRampToValueAtTime(0.065,now+1.1);
    bgmOn=true;
    updateBgmUi();
  }
  function stopBgm(){
    if(audioCtx&&masterGain){
      var now=audioCtx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(Math.max(0.0001,masterGain.gain.value),now);
      masterGain.gain.exponentialRampToValueAtTime(0.0001,now+0.5);
    }
    bgmOn=false;
    updateBgmUi();
  }
  function updateBgmUi(){
    if(!bgmBtn)return;
    bgmBtn.classList.toggle('on',bgmOn);
    bgmBtn.setAttribute('aria-pressed',bgmOn?'true':'false');
    var t=bgmBtn.querySelector('.bgm-txt');
    if(t)t.textContent=bgmOn?'BGM ON':'BGM OFF';
  }
  if(bgmBtn){
    bgmBtn.addEventListener('click',function(){
      if(bgmOn)stopBgm();else startBgm();
    });
  }

  route();
  onScroll();
})();
