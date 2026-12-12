window.startPocket = function ({CONTENT, state, setWallpaper, discoverMediaLibrary, photosForCollection,
  projectDefinitions:projects, DOCK_CATALOG:icons, renderNotes, wireNotesApp, renderMessages, wireMessages,
  renderInstagram, renderSpotify, renderSafari, escapeHtml:esc}) {
  document.body.className='pocket-mode';
  const root=document.querySelector('#os');
  root.classList.add('pocket');
  root.innerHTML=`<main id="launcher"><div class="p-stack">
    <div class="widgets"><button class="p-clock" data-go="calendar"><span><i></i> Chicago</span><strong></strong><small></small></button><button id="feature" aria-label="Desktop picks"><span>Photos</span></button></div>
    <div class="p-icons"></div></div>
    <img class="p-sign" alt="" src="assets/brand/rizvisions-wordmark-black.png">
    <nav class="p-dock" aria-label="Dock"></nav></main>
    <section id="pane" hidden><header><button id="p-back"></button><strong></strong><button id="p-home" aria-label="Home"><svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path d="M3 11 12 3l9 8v10h-6v-7H9v7H3Z" stroke-linejoin="round"/></svg></button></header><div class="window-body"></div><button id="grab" aria-label="Go to home screen"></button></section>`;
  const q=s=>root.querySelector(s), home=q('#launcher'), pane=q('#pane'), body=q('.window-body');
  const names={about:'About Riz',work:'Selected Work',calendar:'Calendar',settings:'Settings',notes:'Notes',parker:'Parker',instagram:'Instagram',tiktok:'TikTok',photos:'Photos',messages:'Messages',safari:'Safari',spotify:'Spotify'};
  function icon(id){
    let art=id==='calendar'?'<span class="p-date"><small></small><b></b></span>':id==='tiktok'?'<span class="p-tiktok"><svg viewBox="0 0 48 48"><path fill="white" d="M25 5h7c0 6 4 10 11 11v7q-6 0-11-4v13a13 13 0 1 1-15-13v7a6 6 0 1 0 8 6Z"/></svg></span>':'<img alt="" src="'+icons[id].icon+'">';
    return '<button data-go="'+id+'" aria-label="'+names[id]+'">'+art+'<span class="p-label">'+names[id]+'</span></button>';
  }
  q('.p-icons').innerHTML=Object.keys(names).slice(0,8).map(icon).join('');
  q('.p-dock').innerHTML=Object.keys(names).slice(8).map(icon).join('');
  function tick(){
    const now=new Date(), fmt=opts=>now.toLocaleString('en-US',{timeZone:'America/Chicago',...opts});
    q('.p-clock strong').textContent=fmt({hour:'numeric',minute:'2-digit',hour12:true});
    q('.p-clock strong').innerHTML=q('.p-clock strong').textContent.replace(/\s([AP]M)/,'<em>$1</em>');
    q('.p-clock small').textContent=fmt({weekday:'short',month:'short',day:'numeric'});
    q('.p-date small').textContent=now.toLocaleString('en-US',{weekday:'short'}).toUpperCase();
    q('.p-date b').textContent=now.getDate();
  }
  tick();setInterval(tick,15000);
  const themes={grid:['Light','#f6f6f5'],dark:['Dark','#0f1012'],maroon:['Maroon','#3d101c'],forest:['Forest','#0e3023']};
  function theme(id){
    setWallpaper(id);
    document.querySelector('meta[name="theme-color"]').content=themes[state.wallpaper][1];
    root.querySelectorAll('[data-color]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.color===id));
  }
  theme(state.wallpaper);
  let page='',list=[],index=0,month=new Date(),filter='all',depth=0,offset=0;
  const external=url=>window.open(url,'_blank','noopener');
  const title=t=>'<h1>'+esc(t)+'</h1>';
  const row=(key,label,sub='')=>'<button class="p-row" data-go="'+key+'"><span>'+esc(label)+'<small>'+esc(sub)+'</small></span>›</button>';
  function calendar(){
    const y=month.getFullYear(),m=month.getMonth(),today=new Date();
    return '<div class="p-month"><button data-month="-1" aria-label="Previous month">‹</button><b>'+month.toLocaleString('en-US',{month:'long',year:'numeric'})+'</b><button data-month="1" aria-label="Next month">›</button></div><div class="p-days">'+[...'SMTWTFS'].map(d=>'<small>'+d+'</small>').join('')+'<i></i>'.repeat(new Date(y,m,1).getDay())+Array.from({length:new Date(y,m+1,0).getDate()},(_,i)=>'<span class="'+(new Date(y,m,i+1).toDateString()===today.toDateString()?'now':'')+'">'+(i+1)+'</span>').join('')+'</div><button class="p-action" data-month="0">Today</button>';
  }
  function tiles(items){
    list=items.filter(m=>m.src);
    if(!list.length)return CONTENT.mediaLoading?'<p>Loading…</p>':CONTENT.mediaError?'<p>Photos couldn’t connect.</p><button class="p-action" data-retry>Try again</button>':'<p>No items yet.</p>';
    return '<div class="p-tiles">'+list.map((m,i)=>'<button data-pic="'+i+'" aria-label="'+esc(m.displayName)+'">'+(m.type==='video'&&!m.poster?'<video muted playsinline preload="metadata" src="'+esc(m.src)+'#t=0.1"></video>':'<img loading="lazy" decoding="async" alt="" src="'+esc(m.poster||m.src)+'">')+(m.type==='video'?'<span>▶︎</span>':'')+'</button>').join('')+'</div>';
  }
  function gallery(){
    const m=list[index];
    return '<div class="p-view">'+(m.type==='video'?'<video playsinline controls src="'+esc(m.src)+'"></video>':'<img src="'+esc(m.src)+'" alt="'+esc(m.alt)+'">')+'</div><div class="p-month"><button aria-label="Previous" data-step="-1">‹</button><b>'+ (index+1)+' / '+list.length+'</b><button aria-label="Next" data-step="1">›</button></div><div class="p-strip">'+list.map((n,i)=>'<button data-pic="'+i+'" aria-label="Item '+(i+1)+'" aria-current="'+(i===index)+'">'+(n.poster||n.type!=='video'?'<img loading="lazy" alt="" src="'+esc(n.poster||n.src)+'">':'<video muted playsinline preload="metadata" src="'+esc(n.src)+'#t=0.1"></video>')+'</button>').join('')+'</div><details><summary aria-label="Information">ⓘ</summary><b>'+esc(m.displayName)+'</b>'+[m.caption,m.capturedAt?new Date(m.capturedAt).toLocaleDateString():m.date,m.cameraModel,m.lensModel,m.width&&m.height?m.width+' × '+m.height:''].filter(Boolean).map(v=>'<p>'+esc(v)+'</p>').join('')+'</details>';
  }
  const feature=q('#feature'), reduced=matchMedia('(prefers-reduced-motion:reduce)');
  let picks=[],slot=-1,shown=null,loading=false;
  function rotate(attempt=0){
    if(!picks.length||attempt>=picks.length)return;
    slot=(slot+1)%picks.length;
    const item=picks[slot],video=item.type==='video';
    const frame=document.createElement(video&&!item.poster?'video':'img');
    function ready(){
      shown=item;
      feature.setAttribute('aria-label','Open '+item.displayName);
      feature.replaceChildren(frame);
      feature.classList.toggle('clip',video);
      animate(frame,[{opacity:.3},{opacity:1}],380);
    }
    frame.onerror=()=>{
      frame.onerror=()=>rotate(attempt+1);
      if(item.poster&&!video)frame.src=item.src;
      else if(item.poster&&video){picks[slot]={...item,poster:''};slot--;rotate(attempt);}
      else rotate(attempt+1);
    };
    if(frame.tagName==='VIDEO'){
      frame.muted=true;frame.playsInline=true;frame.preload='metadata';frame.onloadeddata=ready;
      frame.src=item.src+'#t=0.1';
    }else{frame.alt='';frame.onload=ready;frame.src=item.poster||item.src;}
  }
  setInterval(()=>{if(!document.hidden&&!page&&!reduced.matches&&picks.length>1&&!feature.matches(':active'))rotate()},12000);
  function content(){
    if(projects[page]&&page!=='parker'||page==='job'){
      const id=page==='job'?'parker':page,p=projects[id];
      return title(p.title)+'<p>'+esc(p.description)+'</p>'+p.facts.map(x=>'<div class="p-fact">'+esc(x)+'</div>').join('')+(id==='parker'?row('parker','Visit Parker'):'')+(CONTENT.projectMedia[id]?.length?tiles(CONTENT.projectMedia[id]):'');
    }
    switch(page){
      case 'about':return '<img class="p-eye" src="'+icons.about.icon+'" alt="">'+title('Riz Zaheer')+'<small>Chicago, Illinois</small>'+'<p>I live in Chicago, work at Parker, and take my camera everywhere. I’ve been making things under the name Rizvisions since middle school.</p>'+row('work','Selected Work')+row('photos','Photos')+row('messages','Message Riz');
      case 'work':return title('Selected Work')+Object.entries(projects).map(([id,p])=>row(id==='parker'?'job':id,p.title,p.eyebrow)).join('');
      case 'settings':return title('Wallpaper')+'<div class="p-themes">'+Object.entries(themes).map(([id,[name,color]])=>'<button data-color="'+id+'" aria-pressed="'+(state.wallpaper===id)+'"><span style="background-color:'+color+'"></span>'+name+'</button>').join('')+'</div>';
      case 'calendar':return calendar();
      case 'notes':return '<input id="findNote" type="search" placeholder="Search notes" aria-label="Search notes">'+renderNotes();
      case 'messages':return renderMessages();
      case 'instagram':return renderInstagram();
      case 'spotify':return renderSpotify() + '<a href="https://open.spotify.com/playlist/76WzEHradeFZfSUMLsxH7I" target="_blank" rel="noopener">Open in Spotify ↗</a>';
      case 'safari':return renderSafari()+'<div class="address">rizvisions.com</div>';
      case 'photos':
        return title('Photos')+'<div class="p-filters">'+['all','photos','videos',...(picks.length?['desktop']:[])].map((f,i)=>'<button aria-pressed="'+(filter===f)+'" data-filter="'+f+'">'+['All Photos','Photos','Videos','Desktop'][i]+'</button>').join('')+'</div>'+tiles(filter==='desktop'?picks:photosForCollection(filter));
      case 'view':return gallery();
    }
  }
  let origin,photoRect,zoom=1,messages;
  const positions=new Map();
  function animate(el,frames,duration=320){
    if(!el||reduced.matches)return;
    return el.animate(frames,{duration,easing:'cubic-bezier(.2,.8,.18,1)'});
  }
  function small(rect){
    const box=root.getBoundingClientRect();
    if(!rect||rect.bottom<0||rect.top>innerHeight)return {transform:'scale(.88)',opacity:0};
    return {transform:'translate('+(rect.left+rect.width/2-box.left-box.width/2)+'px,'+(rect.top+rect.height/2-box.top-box.height/2)+'px) scale('+Math.max(.09,rect.width/box.width)+')',opacity:.25,borderRadius:'90px'};
  }
  function draw(){
    clearTimeout(single);panX=panY=0;zoom=1;pane.classList.remove('immersive');
    home.inert=!!page;
    pane.getAnimations().forEach(a=>a.cancel());
    if(!page){
      pane.inert=true;
      const end=()=>{if(!page){pane.hidden=true;body.replaceChildren()}};
      body.querySelectorAll('video').forEach(v=>v.pause());
      const anim=animate(pane,[{transform:getComputedStyle(pane).transform,opacity:1},small(origin?.getBoundingClientRect())],245);
      if(anim)anim.onfinish=end;else end();
      return;
    }
    pane.inert=false;pane.hidden=false;
    pane.dataset.page=page;
    pane.classList.remove('detail');
    if(page==='messages'&&messages)body.replaceChildren(messages);
    else body.innerHTML=content();
    if(!page)return;
    q('#p-back').textContent=depth>1?'‹ Back':'‹ Home';
    q('#p-home').hidden=depth<2;
    q('#pane header strong').textContent=names[page]|| (page==='view'?list[index].displayName:'Selected Work');
    if(page==='notes'){
      q('.notes-browser-toolbar').after(q('#findNote'));
      wireNotesApp(pane);
      q('#findNote').oninput=e=>pane.querySelectorAll('[data-note-id]').forEach(n=>n.hidden=!n.textContent.toLowerCase().includes(e.target.value.toLowerCase()));
    }
    if(page==='messages'&&!messages){
      wireMessages(pane);
      messages=q('.messages-shell');
      const drafts=new Map(),field=q('[data-message-input]');
      let active='riz';
      messages.addEventListener('click',e=>{
        const target=e.target.closest('[data-message-thread],[data-message-compose]');
        if(!target)return;
        drafts.set(active,field.value);
        active=target.dataset.messageThread||'riz';
        field.value=drafts.get(active)||'';
      },true);
    }
    if(page==='view'){
      for(const i of [index-1,index+1])if(list[i]&&list[i].type!=='video'&&!navigator.connection?.saveData)new Image().src=list[i].src;
      q('[aria-current=true]')?.scrollIntoView({block:'nearest',inline:'center'});
    }
    body.scrollTop=page==='view'?0:offset;
  }
  function go(id){
    if(id==='parker'||id==='tiktok')return external(id==='parker'?'https://heyparker.ai/':'https://www.tiktok.com/@riz.com');
    history.replaceState({page,depth,offset:body.scrollTop,filter},'');
    if(page)positions.set(page,body.scrollTop);
    page=id;depth++;offset=positions.get(page)||0;
    if(id==='photos'){filter='all';offset=0;}
    history.pushState({page,depth,offset,filter,index},'');
    draw();
    if(depth===1)animate(pane,[small(origin?.getBoundingClientRect()),{transform:'none',opacity:1,borderRadius:'0px'}],390);
    else if(id==='view')animate(q('.p-view'),[small(photoRect),{transform:'none',opacity:1}]);
    else animate(body,[{transform:'translateX(45%)',opacity:0},{transform:'none',opacity:1}]);
  }
  history.replaceState({page,depth,offset,filter},'');
  window.addEventListener('popstate',e=>{
    const old=page;
    const entry=e.state||{};
    page=entry.page||'';depth=entry.depth||0;offset=entry.offset||0;filter=entry.filter||'all';
    if(page==='view'){
      index=Math.min(entry.index||0,list.length-1);
      if(index<0){page='photos';index=0;}
    }
    draw();
    if(page&&old==='view'){
      const tile=q('.p-tiles [data-pic="'+index+'"]');
      animate(tile,[{transform:'scale(.85)',opacity:.4},{transform:'none',opacity:1}]);
    }else if(page)animate(body,[{transform:'translateX(-12%)',opacity:.4},{transform:'none',opacity:1}],240);
    if(entry.detail){
      if(page==='notes'){pane.classList.add('detail');}
      else q('[data-message-thread="'+(entry.thread||'riz')+'"]')?.click();
    }
  });
  function step(delta){
    index=(index+delta+list.length)%list.length;
    history.replaceState({...history.state,index},'');draw();
    animate(q('.p-view'),[{transform:'translateX('+Math.sign(delta)*70+'%)'},{transform:'none'}],240);
  }
  root.addEventListener('click',e=>{
    const b=e.target.closest('button,[data-external]');
    if(!b)return;
    const d=b.dataset;
    if(!page)origin=b;

    if(b===feature){
      if(!shown)return go('photos');
      list=picks;index=list.indexOf(shown);if(index<0)index=0;
      return go('view');
    }
    if(b.id==='grab'||b.id==='p-home')return history.go(-depth);
    if(b.id==='p-back')return history.back();
    if(d.external)return external(d.external);
    if(d.go||d.app)return go(d.go||d.app);
    if(d.color)return theme(d.color);
    if(d.month!=null){month=+d.month?new Date(month.getFullYear(),month.getMonth()+Number(d.month),1):new Date();draw();}
    if(d.pic!=null){if(page==='view')return step(Number(d.pic)-index);photoRect=b.getBoundingClientRect();index=Number(d.pic);go('view');}
    if(d.step)return step(Number(d.step));
    if(d.filter){filter=d.filter;offset=0;draw();}
    if('retry' in d)loadMedia();
  });
  root.addEventListener('click',e=>{
    const b=e.target.closest('[data-note-id],[data-notes-new],[data-message-thread],[data-message-compose]');
    if(!b)return;
    animate(body,[{transform:'translateX(30%)',opacity:.1},{transform:'none',opacity:1}]);
    pane.classList.add('detail');q('#p-back').textContent='‹ '+names[page];
    q('#p-home').hidden=false;
    if(!history.state.detail){
      depth++;history.pushState({page,depth,detail:true,thread:b.dataset.messageThread},'');
    }
  },true);
  const fingers=new Map();
  let drag,lastTap=0,single,panX=0,panY=0;
  const distance=()=>{const [a,b]=[...fingers.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
  function scale(value){
    zoom=Math.min(4,Math.max(1,value));
    const img=q('.p-view img');
    if(!img)return;
    const limit=(n,size)=>Math.sign(n)*Math.min(Math.abs(n),size*(zoom-1)/2);
    panX=limit(panX,img.clientWidth);panY=limit(panY,img.clientHeight);
    img.style.transform='translate('+panX+'px,'+panY+'px) scale('+zoom+')';
  }
  pane.addEventListener('pointerdown',e=>{
    const view=e.target.closest('.p-view'),sheet=e.target.closest('summary');
    const mode=e.target.id==='grab'?'home':sheet?'sheet':view?'media':e.clientX-root.getBoundingClientRect().left<30?'back':'';
    if(view&&e.target.tagName==='VIDEO'&&view.getBoundingClientRect().bottom-e.clientY<65)return;
    if(!mode||e.target.closest('input,textarea,[contenteditable=true]'))return;
    fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(fingers.size===2&&q('.p-view img')&&drag){
      drag.pinch=distance()/zoom;clearTimeout(single);return;
    }
    drag={mode,x:e.clientX,y:e.clientY,time:performance.now(),el:sheet?.parentElement||view||pane,px:panX,py:panY};
  });
  pane.addEventListener('pointermove',e=>{
    if(!drag||!fingers.has(e.pointerId))return;
    fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    const d=drag,x=e.clientX-d.x,y=e.clientY-d.y;
    if(d.pinch){if(fingers.size===2)scale(distance()/d.pinch);return}
    if(Math.hypot(x,y)<7&&!d.axis)return;
    d.axis||=Math.abs(x)>Math.abs(y)?'x':'y';
    if(d.mode==='media'&&zoom>1){panX=d.px+x;panY=d.py+y;scale(zoom);return}
    if(d.mode==='media'&&d.axis==='x'||d.mode==='back'&&d.axis==='x')d.el.style.transform='translateX('+(d.mode==='back'?Math.max(0,x):x)+'px)';
    else if(d.mode==='home')pane.style.transform='translateY('+Math.min(0,y)/2+'px) scale('+Math.max(.56,1+y/900)+')';
    else if(d.mode!=='back')d.el.style.transform='translateY('+Math.max(0,y)+'px)';
  });
  function release(e){
    if(!fingers.delete(e.pointerId)||!drag)return;
    const d=drag;drag=null;fingers.clear();
    if(d.pinch)return;
    const x=e.clientX-d.x,y=e.clientY-d.y;
    if(!d.axis&&d.mode==='media'&&e.type==='pointerup'&&q('.p-view img')){
      clearTimeout(single);
      if(performance.now()-lastTap<290){scale(zoom>1?1:2.3);lastTap=0}
      else{lastTap=performance.now();single=setTimeout(()=>{if(page==='view')pane.classList.toggle('immersive')},290)}
      return;
    }
    const from=d.el.style.transform;d.el.style.transform='';
    if(!from)return;
    const block=ev=>{ev.preventDefault();ev.stopImmediatePropagation()};
    pane.addEventListener('click',block,{capture:true,once:true});
    setTimeout(()=>pane.removeEventListener('click',block,true),100);
    const limit=performance.now()-d.time<230?35:75;
    if(e.type==='pointerup'){
      if(d.mode==='home'&&y<-limit)return history.go(-depth);
      if(d.mode==='back'&&x>limit)return history.back();
      if(d.mode==='sheet'&&y>limit){d.el.open=false;return}
      if(d.mode==='media'&&d.axis==='x'&&Math.abs(x)>limit)return step(x<0?1:-1);
      if(d.mode==='media'&&d.axis==='y'&&y>limit){
        if(depth>1&&!reduced.matches){
          const anim=animate(d.el,[{transform:from},small(photoRect)],180);
          const key=history.state;
          anim.onfinish=()=>{if(page==='view'&&history.state===key)history.back()};
          anim.fill='forwards';
          return;
        }
        return history.back();
      }
    }
    animate(d.el,[{transform:from},{transform:'none'}],210);
  }
  window.addEventListener('pointerup',release);
  window.addEventListener('pointercancel',release);
  document.addEventListener('keydown',e=>{
    if(page&&e.key==='Escape')history.back();
    if(page==='view'&&['ArrowLeft','ArrowRight'].includes(e.key))step(e.key==='ArrowLeft'?-1:1);
  });
  async function loadMedia(){
    if(loading)return;loading=true;
    CONTENT.mediaError=false;CONTENT.mediaLoading=true;
    if(page==='photos')draw();
    await discoverMediaLibrary();
    loading=false;
    picks=(CONTENT.desktopPhotos||[]).filter(m=>m.src);
    if(!picks.length)picks=photosForCollection('all').filter(m=>m.src);
    if(picks.length)rotate();
    else feature.innerHTML='<img class="empty-eye" alt="" src="assets/brand/rizvisions-eye-white.png">';
    if(page==='photos'||page==='job'||projects[page])draw();
  }
  root.addEventListener('error',event=>{
    const tile=event.target.closest('.p-tiles button');
    if(tile)event.target.replaceWith(event.target.tagName==='VIDEO'?'Video':'Unavailable');
    const view=event.target.closest('.p-view');
    if(view&&!view.querySelector('[data-reload]')){
      const retry=document.createElement('button');
      retry.dataset.reload='';
      retry.textContent='Media unavailable · Retry';
      retry.onclick=()=>draw();
      view.append(retry);
    }
  },true);
  loadMedia();
  if('serviceWorker' in navigator && (navigator.standalone||matchMedia('(display-mode: standalone)').matches)){
    navigator.serviceWorker.register('./phone-worker.js').catch(()=>{});
  }
};
