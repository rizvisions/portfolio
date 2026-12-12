window.startPocket = function ({CONTENT, state, setWallpaper, discoverMediaLibrary, photosForCollection,
  projectDefinitions:projects, DOCK_CATALOG:icons, renderNotes, wireNotesApp, renderMessages, wireMessages,
  renderInstagram, renderSpotify, renderSafari, escapeHtml:esc}) {
  document.body.className='pocket-mode';
  const root=document.querySelector('#os');
  root.classList.add('pocket');
  root.innerHTML=`<div id="stage"><div id="wall" aria-hidden="true"><img class="p-sign" alt="" src="assets/brand/rizvisions-wordmark-black.png"></div><main id="launcher"><div class="p-stack">
    <div class="widgets"><button class="p-clock" data-go="calendar"><span><i></i> Chicago</span><strong></strong><small></small></button><button id="feature" aria-label="Desktop picks"><img class="empty-eye" alt="" src="assets/brand/rizvisions-eye-white.png"></button></div>
    <div class="p-icons"></div></div>
    <nav class="p-dock" aria-label="Dock"></nav></main></div>
    <section id="pane" hidden><header><button id="p-back"></button><strong></strong></header><div class="window-body"></div><button id="grab" aria-label="Go to home screen"></button></section>`;
  const q=s=>root.querySelector(s), home=q('#launcher'), pane=q('#pane'), body=q('.window-body');
  const names={about:'About Riz',work:'Selected Work',calendar:'Calendar',settings:'Settings',notes:'Notes',parker:'Parker',instagram:'Instagram',tiktok:'TikTok',photos:'Photos',messages:'Messages',safari:'Safari',spotify:'Spotify'};
  function icon(id){
    let art=id==='calendar'?'<span class="p-date"><small></small><b></b></span>':id==='tiktok'?'<span class="p-tiktok"><svg viewBox="0 0 24 24" aria-hidden="true"><defs><path id="music-note" d="M12.5 2h3.7a5.9 5.9 0 0 0 5.7 5.6v3.65a9.5 9.5 0 0 1-5.7-1.9v6.24a6.8 6.8 0 1 1-7.95-6.7v3.8a3.1 3.1 0 1 0 4.25 2.9Z"/></defs><use href="#music-note" x="-.85" y="-.72" fill="#25f4ee"/><use href="#music-note" x=".85" y=".72" fill="#fe2c55"/><use href="#music-note" fill="white"/></svg></span>':'<img alt="" src="'+icons[id].icon+'">';
    return '<button data-go="'+id+'" aria-label="'+names[id]+'">'+art+'<span class="p-label">'+names[id]+'</span></button>';
  }
  q('.p-icons').innerHTML=Object.keys(names).slice(0,8).map(icon).join('');
  q('.p-dock').innerHTML=Object.keys(names).slice(8).map(icon).join('');
  // Decode the launcher as one layer; a slow icon cannot block navigation.
  home.classList.add('preparing');
  const artwork=[...home.querySelectorAll('img')];
  artwork.forEach(img=>{img.fetchPriority='high'});
  Promise.race([Promise.allSettled(artwork.map(img=>img.decode())),new Promise(done=>setTimeout(done,650))])
    .then(()=>home.classList.remove('preparing'));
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
  function tint(active){
    const color=getComputedStyle(active?pane:root).backgroundColor;
    document.documentElement.style.backgroundColor=color;
    document.body.style.backgroundColor=color;
    document.querySelector('meta[name="theme-color"]').content=color;
  }
  function theme(id){
    setWallpaper(id);
    tint(!pane.hidden);
    root.querySelectorAll('[data-color]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.color===id));
  }
  theme(state.wallpaper);
  let page='',list=[],index=0,month=new Date(),filter='all',depth=0,offset=0;
  const stage=q('#stage');
  const pulse=()=>{if(!reduced.matches)navigator.vibrate?.(9)};
  const prompt=document.createElement('dialog');
  prompt.id='external';root.append(prompt);
  function external(url){
    const dest=new URL(url,location.href);
    if(dest.protocol!=='https:')return;
    prompt.innerHTML='<form method="dialog"><strong>Open '+esc(dest.hostname.replace(/^www\./,''))+'?</strong><p>This link opens in a new tab.</p><div><button>Cancel</button><a target="_blank" rel="noopener">Open</a></div></form>';
    const link=prompt.querySelector('a');link.href=dest.href;link.onclick=()=>prompt.close();
    prompt.showModal();
  }
  const title=t=>'<h1>'+esc(t)+'</h1>';
  const row=(key,label,sub='')=>'<button class="p-row" data-go="'+key+'"><span>'+esc(label)+'<small>'+esc(sub)+'</small></span>›</button>';
  let selectedDay=new Date();
  function calendar(){
    const y=month.getFullYear(),m=month.getMonth(),today=new Date();
    return '<div class="p-month"><button data-month="-1" aria-label="Previous month">‹</button><b>'+month.toLocaleString('en-US',{month:'long',year:'numeric'})+'</b><button data-month="1" aria-label="Next month">›</button></div><div class="p-days">'+[...'SMTWTFS'].map(d=>'<small>'+d+'</small>').join('')+'<i></i>'.repeat(new Date(y,m,1).getDay())+Array.from({length:new Date(y,m+1,0).getDate()},(_,i)=>'<button data-day="'+(i+1)+'" aria-pressed="'+(new Date(y,m,i+1).toDateString()===selectedDay.toDateString())+'" class="'+(new Date(y,m,i+1).toDateString()===today.toDateString()?'now':'')+'">'+(i+1)+'</button>').join('')+'</div><div class="day-detail">'+selectedDay.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})+'</div><button class="p-action" data-month="0">Today</button>';
  }
  function tiles(items){
    list=items.filter(m=>m.src);
    if(!list.length)return CONTENT.mediaLoading?'<p>Loading…</p>':CONTENT.mediaError?'<p>Photos couldn’t connect.</p><button class="p-action" data-retry>Try again</button>':'<p>No items yet.</p>';
    return '<div class="p-tiles">'+list.map((m,i)=>'<button data-pic="'+i+'" aria-label="'+esc(m.displayName)+'">'+(m.type==='video'&&!m.poster?'<video muted playsinline preload="metadata" src="'+esc(m.src)+'#t=0.1"></video>':'<img loading="lazy" decoding="async" alt="" src="'+esc(m.poster||m.src)+'">')+(m.type==='video'?'<span>▶︎</span>':'')+'</button>').join('')+'</div>';
  }
  function gallery(){
    const m=list[index];
    return '<div class="p-view">'+(m.type==='video'?'<video playsinline controls src="'+esc(m.src)+'"></video>':'<img src="'+esc(m.src)+'" alt="'+esc(m.alt)+'">')+'</div><div class="p-month"><button aria-label="Previous" data-step="-1">‹</button><b>'+ (index+1)+' / '+list.length+'</b><button aria-label="Next" data-step="1">›</button></div><div class="p-strip">'+list.map((n,i)=>Math.abs(i-index)>8?'':'<button data-pic="'+i+'" aria-label="Item '+(i+1)+'" aria-current="'+(i===index)+'">'+(n.poster||n.type!=='video'?'<img loading="lazy" alt="" src="'+esc(n.poster||n.src)+'">':'<span>▶︎</span>')+'</button>').join('')+'</div><details><summary aria-label="Information">ⓘ</summary><b>'+esc(m.displayName)+'</b>'+[m.caption,m.capturedAt?new Date(m.capturedAt).toLocaleDateString():m.date,m.cameraModel,m.lensModel,m.width&&m.height?m.width+' × '+m.height:''].filter(Boolean).map(v=>'<p>'+esc(v)+'</p>').join('')+'</details>';
  }
  const feature=q('#feature'), reduced=matchMedia('(prefers-reduced-motion:reduce)');
  let picks=[],slot=-1,shown=null,loading=false;
  let ticket=0;
  function rotate(attempt=0,dir=1){
    if(!picks.length||attempt>=picks.length)return;
    const key=++ticket;
    slot=(slot+dir+picks.length)%picks.length;
    const item=picks[slot],video=item.type==='video';
    const frame=document.createElement(video&&!item.poster?'video':'img');
    function ready(){
      if(key!==ticket)return;
      shown=item;
      feature.setAttribute('aria-label','Open '+item.displayName);
      feature.replaceChildren(frame);
      feature.classList.toggle('clip',video);
      animate(frame,[{opacity:.3},{opacity:1}],380);
    }
    frame.onerror=()=>{
      if(key!==ticket)return;
      frame.onerror=()=>{if(key===ticket)rotate(attempt+1)};
      if(item.poster&&!video)frame.src=item.src;
      else if(item.poster&&video){picks[slot]={...item,poster:''};slot=(slot+dir*-1+picks.length)%picks.length;rotate(attempt,dir);}
      else rotate(attempt+1);
    };
    if(frame.tagName==='VIDEO'){
      frame.muted=true;frame.playsInline=true;frame.preload='metadata';frame.onloadeddata=ready;
      frame.src=item.src+'#t=0.1';
    }else{frame.alt='';frame.onload=ready;frame.src=item.poster||item.src;}
  }
  setInterval(()=>{if(!document.hidden&&!page&&!reduced.matches&&picks.length>1&&!feature.matches(':active'))rotate()},12000);
  const clock=q('.p-clock');
  const face=document.createElement('span'),dateCard=document.createElement('span');
  face.className='timeFace';face.append(...clock.childNodes);
  dateCard.className='dateCard';clock.append(face,dateCard);
  function dateLabel(){
    const fmt=options=>new Date().toLocaleString('en-US',{timeZone:'America/Chicago',...options});
    dateCard.innerHTML='<b>'+fmt({weekday:'long'})+'</b><strong>'+fmt({day:'numeric'})+'</strong>'+fmt({month:'long',year:'numeric'});
  }
  dateLabel();setInterval(dateLabel,60000);
  function stack(button){
    let start,next,front,dir,suppress=false;
    button.onpointerdown=e=>{
      if(!e.isPrimary||button===feature&&picks.length<2)return;
      start=e.clientY;suppress=false;button.setPointerCapture(e.pointerId);
      front=button===clock?(clock.classList.contains('showDate')?dateCard:face):feature.firstElementChild;
      front?.getAnimations().forEach(a=>a.cancel());
    };
    button.onpointermove=e=>{
      if(start==null||!front)return;
      const dy=e.clientY-start;
      if(!suppress&&Math.abs(dy)<4)return;
      suppress=true;
      const sign=dy<0?1:-1;
      if(!next||dir!==sign){
        next?.remove();dir=sign;
        if(button===clock)next=(front===face?dateCard:face).cloneNode(true);
        else{
          const item=picks[(slot+dir+picks.length)%picks.length];
          const video=item.type==='video'&&!item.poster;
          next=document.createElement(video?'video':'img');
          if(video){next.muted=true;next.playsInline=true;next.preload='metadata'}
          next.src=video?item.src+'#t=0.1':item.poster||item.src;
        }
        next.classList.add('incoming');button.append(next);
      }
      const pct=Math.max(-100,Math.min(100,dy/button.clientHeight*100));
      front.style.transform='translateY('+pct+'%)';
      next.style.transform='translateY('+(pct+dir*100)+'%)';
    };
    button.onpointerup=button.onpointercancel=e=>{
      if(start==null)return;
      const commit=e.type==='pointerup'&&Math.abs(e.clientY-start)>20;
      start=null;if(!next)return;
      const from=front.style.transform,to=next.style.transform;
      front.style.transform='';
      if(commit){
        pulse();
        if(button===clock)clock.classList.toggle('showDate');
        else{
          ++ticket;slot=(slot+dir+picks.length)%picks.length;shown=picks[slot];
          feature.setAttribute('aria-label','Open '+shown.displayName);
          feature.classList.toggle('clip',shown.type==='video');
          next.classList.remove('incoming');next.style.transform='';feature.replaceChildren(next);
          next.onerror=()=>rotate(1);
        }
        const active=button===clock?(front===face?dateCard:face):next;
        animate(active,[{transform:to},{transform:'none'}],225);
        if(next!==active)next.remove();
      }else{next.remove();animate(front,[{transform:from},{transform:'none'}],210)}
      next=null;
    };
    button.addEventListener('click',e=>{if(suppress&&e.detail)e.stopPropagation()},true);
  }
  stack(clock);stack(feature);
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
      case 'messages':return renderMessages()
        .replace(/<button[^>]+data-message-compose[^>]*>.*?<\/button>/,'')
        .replace('⌕','<svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.3" fill="none"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/></svg>')
        .replace('Welcome to Rizvisions.','LinkedIn for work. Instagram for everything else.')
        .replace('placeholder="iMessage"','placeholder="iMessage · Demo"')
        .replace('class="conversation-scroll">','class="conversation-scroll"><button class="conversation sample" data-message-thread="studio"><span class="avatar">RV</span><span><strong>Rizvisions Studio</strong><small>Which shots made the cut?</small></span><time>Friday</time></button>');
      case 'instagram':return renderInstagram();
      case 'spotify':return renderSpotify().replace('utm_source=generator','theme=0&utm_source=generator');
      case 'safari':return renderSafari();
      case 'photos':
        return title('Photos')+'<div class="p-filters">'+['all','photos','videos',...(picks.length?['desktop']:[])].map((f,i)=>'<button aria-pressed="'+(filter===f)+'" data-filter="'+f+'">'+['All Photos','Photos','Videos','Desktop'][i]+'</button>').join('')+'</div>'+tiles(filter==='desktop'?picks:photosForCollection(filter));
      case 'view':return gallery();
    }
  }
  let origin,photoRect,zoom=1,messages;
  const positions=new Map();
  const lock=document.createElement('button');
  lock.id='lock';lock.setAttribute('aria-label','Unlock');
  lock.innerHTML='<span></span><time></time><small>Swipe up to open</small>';
  function lockTime(){
    const now=new Date();
    lock.querySelector('span').textContent=now.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'});
    lock.querySelector('time').textContent=now.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}).replace(/\s[AP]M/,'');
  }
  if(!sessionStorage.getItem('pocket-open')){
    root.append(lock);home.inert=true;root.classList.add('locked');lockTime();
    const timer=setInterval(lockTime,10000);
    let y,dist=0;
    lock.onpointerdown=e=>{y=e.clientY;dist=0;lock.setPointerCapture(e.pointerId)};
    lock.onpointermove=e=>{
      if(y==null)return;
      dist=Math.max(0,y-e.clientY);
      const p=Math.min(1,dist/220);
      lock.style.transform='translate3d(0,'+(-dist)+'px,0)';
      lock.style.opacity=1-p*.8;
      home.style.opacity=p;home.style.transform='scale('+(1.16-.16*p)+')';
    };
    function finish(ok){
      y=null;
      const start={transform:lock.style.transform||'none',opacity:lock.style.opacity||1};
      lock.removeAttribute('style');home.removeAttribute('style');
      if(!ok){animate(lock,[start,{transform:'none',opacity:1}]);return}
      clearInterval(timer);sessionStorage.setItem('pocket-open','1');pulse();
      root.classList.remove('locked');home.inert=false;
      lock.style.pointerEvents='none';
      const a=animate(lock,[start,{transform:'translateY(-100%)',opacity:0}],360);
      if(a)a.onfinish=()=>lock.remove();else lock.remove();
      animate(home,[{opacity:Math.min(1,dist/220),transform:'scale(1.09)'},{opacity:1,transform:'none'}],380);
    }
    lock.onpointerup=()=>finish(dist>40||dist<6);
    lock.onpointercancel=()=>finish(false);
    lock.onclick=e=>{if(!e.detail)finish(true)};
  }
  function animate(el,frames,duration=320){
    if(!el||reduced.matches)return;
    return el.animate(frames,{duration,easing:'cubic-bezier(.2,.8,.18,1)'});
  }
  function small(rect){
    const box=root.getBoundingClientRect();
    if(!rect||rect.bottom<0||rect.top>innerHeight)return {transform:'scale(.88)',opacity:0};
    return {transform:'translate('+(rect.left+rect.width/2-box.left-box.width/2)+'px,'+(rect.top+rect.height/2-box.top-box.height/2)+'px) scale('+Math.max(.09,rect.width/box.width)+')',opacity:.25,borderRadius:'90px'};
  }
  let leaving=false,ignoreTap=false;
  function closeApp(){
    if(!page||leaving)return;
    remember();
    leaving=true;
    history.go(-depth);
  }
  const recents=new Map();
  let app='',speed=0,hold,showAfter=false;
  function remember(){
    if(!app||!page)return;
    const preview=document.createElement('div');
    preview.className='snapshot';
    if(page==='messages')preview.append(q('.conversation-list').cloneNode(true));
    else if(page==='notes')preview.append(q('.notes-browser').cloneNode(true));
    else if(page==='view'){
      const item=list[index];
      if(item.poster||item.type!=='video')preview.innerHTML='<img class="still" alt="" src="'+esc(item.poster||item.src)+'">';
    }else if(page!=='spotify')preview.append(...Array.from(body.children,n=>n.cloneNode(true)));
    preview.querySelectorAll('video,iframe,form,input,textarea,[contenteditable],.chat-body,.note-editor,script').forEach(el=>el.remove());
    preview.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
    preview.inert=true;
    switchKey.hidden=false;recents.delete(app);
    recents.set(app,{preview,offset:body.scrollTop,filter,page,index,list,detail:history.state?.detail,thread:history.state?.thread});
    if(recents.size>8)recents.delete(recents.keys().next().value);
  }
  const tray=document.createElement('section');
  tray.id='recents';tray.hidden=true;tray.setAttribute('aria-label','App switcher');root.append(tray);
  const switchKey=document.createElement('button');
  switchKey.id='switchKey';switchKey.hidden=true;switchKey.textContent='Recent apps';home.querySelector('.p-dock').before(switchKey);
  switchKey.onclick=showTray;
  function hideTray(){
    switchKey.hidden=!recents.size;
    tray.hidden=true;tray.scrollLeft=0;tray.replaceChildren();home.inert=false;root.classList.remove('switching');
  }
  function showTray(){
    hideTray();
    if(!recents.size)return;
    home.inert=true;root.classList.add('switching');tray.hidden=false;
    for(const [id,item] of [...recents].reverse()){
      const card=document.createElement('article');
      card.innerHTML='<button class="resume" aria-label="Resume '+esc(names[id])+'"><span>'+esc(names[id])+'</span></button><button class="forget" aria-label="Dismiss '+esc(names[id])+'">×</button>';
      const resume=card.firstChild,forget=card.lastChild;
      const scene=document.createElement('div');scene.className='scene';
      scene.append(item.preview);resume.append(scene);tray.append(card);
      item.preview.scrollTop=item.offset;
      if(!item.preview.textContent.trim()&&!item.preview.querySelector('img'))scene.innerHTML='<b>'+icon(id).replace(/<button[^>]*>|<\/button>/g,'')+'</b>';
      resume.onclick=()=>{
        const r=scene.getBoundingClientRect();
        hideTray();origin=home.querySelector('.p-icons [data-go="'+id+'"],.p-dock [data-go="'+id+'"]');
        go(id);
        if(item.page==='view'&&item.list.length){list=item.list;index=item.index;go('view')}
        else if(item.page!==id&&(projects[item.page]||names[item.page]||item.page==='job'))go(item.page);
        else if(item.detail&&id==='messages')q('[data-message-thread="'+(item.thread||'riz')+'"]')?.click();
        else if(item.detail&&id==='notes')q('[data-note-id][aria-current="true"]')?.click();
        resetCard();animate(pane,[{transform:'translateX('+(r.left+r.width/2-root.getBoundingClientRect().left-root.clientWidth/2)+'px) scale(.7)',borderRadius:'48px'},full],310);
      };
      forget.onclick=()=>{recents.delete(id);if(id==='messages')messages=null;card.remove();if(!recents.size)hideTray()};
      let startY,downAt;
      resume.addEventListener('click',e=>{if(card.dataset.moved&&e.detail)e.stopImmediatePropagation()},true);
      resume.onpointerdown=e=>{delete card.dataset.moved;startY=e.clientY;downAt=performance.now();resume.setPointerCapture(e.pointerId)};
      resume.onpointermove=e=>{if(startY!=null&&Math.abs(startY-e.clientY)>6)card.dataset.moved='1';if(startY!=null)card.style.translate='0 '+Math.min(0,e.clientY-startY)+'px'};
      resume.onpointercancel=()=>{startY=null;card.style.translate=''};
      resume.onpointerup=e=>{
        if(startY!=null&&startY-e.clientY>(performance.now()-downAt<270?32:64)){
          startY=null;resume.onclick=null;pulse();
          const motion=animate(card,[{translate:card.style.translate||'0 0'},{translate:'0 -105vh'}],210);
          if(motion)motion.onfinish=()=>forget.click();else forget.click();
          return;
        }
        if(card.style.translate)animate(card,[{translate:card.style.translate},{translate:'0 0'}],220);
        startY=null;card.style.translate='';
      };
    }
    tray.scrollLeft=0;
    animate(tray,[{opacity:0,transform:'scale(.93)'},{opacity:1,transform:'none'}],210);
  }
  tray.onclick=e=>{if(e.target===tray)hideTray()};
  function iconFrame(){
    const box=root.getBoundingClientRect();
    const target=origin?.querySelector('img,.p-date,.p-tiktok')||origin;
    const r=target?.getBoundingClientRect();
    if(!r)return {transform:'scale(.85)',opacity:0};
    const s=Math.max(.08,r.width/box.width);
    const inset=Math.max(0,(box.height-r.height/s)/2);
    const x=r.left+r.width/2-box.left-box.width/2,y=r.top+r.height/2-box.top-box.height/2;
    return {transform:'translate3d('+x+'px,'+y+'px,0) scale('+s+')',clipPath:'inset('+inset+'px 0 round 88px)',borderRadius:'88px',opacity:0};
  }
  const full={transform:'translate3d(0,0,0) scale(1)',clipPath:'inset(0px 0 round 0px)',borderRadius:'0px',opacity:1};
  function currentFrame(){
    const style=getComputedStyle(pane);
    return {transform:style.transform,borderRadius:style.borderRadius,clipPath:style.clipPath==='none'?full.clipPath:style.clipPath,opacity:style.opacity};
  }
  let glyph;
  function depthEffect(amount){
    if(reduced.matches)return;
    stage.style.filter=amount?'blur('+(amount*8)+'px)':'';
    stage.style.transform=amount?'scale('+(1+.065*amount)+')':'';
  }
  function fly(opening,start){
    if(reduced.matches)return;
    stage.getAnimations().forEach(a=>a.cancel());
    const backdrop={filter:getComputedStyle(stage).filter,transform:getComputedStyle(stage).transform};
    depthEffect(0);
    const icon=iconFrame();
    const duration=opening?370:Math.max(275,405-Math.min(130,speed*70));
    speed=0;
    const soft={filter:'blur(8px)',transform:'scale(1.065)'},sharp={filter:'blur(0px)',transform:'scale(1)'};
    animate(stage,opening?[sharp,soft]:[backdrop,sharp],opening?280:duration+80);
    const art=origin?.querySelector('img,.p-date');
    if(art&&origin!==feature){
      glyph=art.cloneNode(true);
      glyph.classList.add('flight');glyph.setAttribute('aria-hidden','true');root.append(glyph);
      const dest={transform:icon.transform,opacity:1};
      const expanded={transform:opening?full.transform:start.transform,opacity:0};
      const motion=animate(glyph,opening?[dest,{opacity:0,offset:.38},expanded]:[expanded,{opacity:0,offset:.57},{opacity:1,offset:.92},dest],duration);
      const copy=glyph;motion.onfinish=()=>copy.remove();
    }
    const mid={offset:opening ? .46 : .36,borderRadius:'52px',clipPath:'inset(0px 0 round 52px)',opacity:1};
    return animate(pane,opening?[icon,mid,full]:[start,mid,icon],duration);
  }
  function resetCard(){
    glyph?.remove();clearTimeout(hold);
    pane.getAnimations().forEach(a=>a.cancel());
    pane.style.transform=pane.style.borderRadius=pane.style.clipPath='';
  }
  function draw(){
    clearTimeout(single);panX=panY=0;zoom=1;pane.classList.remove('immersive');
    home.inert=!!page;
    const start=currentFrame();
    resetCard();
    if(!page){
      tint(false);
      pane.inert=true;
      const end=()=>{if(!page){pane.hidden=true;body.replaceChildren()}};
      body.querySelectorAll('video').forEach(v=>v.pause());
      if(showAfter){
        showAfter=false;depthEffect(0);end();showTray();return;
      }
      const anim=fly(false,start);
      if(anim)anim.onfinish=end;else end();
      return;
    }
    if(!tray.hidden){hideTray();home.inert=true;}
    pane.inert=false;pane.hidden=false;
    pane.dataset.page=page;
    tint(true);
    pane.classList.remove('detail');
    if(page==='messages'&&messages)body.replaceChildren(messages);
    else body.innerHTML=content();
    if(!page)return;
    q('#p-back').hidden=depth<2;
    q('#p-back').textContent='‹ Back';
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
      const strip=q('.p-strip'),selected=strip.querySelector('[aria-current=true]');
      if(selected)strip.scrollLeft=selected.offsetLeft-(strip.clientWidth-selected.clientWidth)/2;
    }
    body.scrollTop=page==='view'?0:offset;
  }
  function go(id){
    if(id==='parker'||id==='tiktok')return external(id==='parker'?'https://heyparker.ai/':'https://www.tiktok.com/@riz.com');
    if(!page)app=id==='view'?'photos':id;
    history.replaceState({page,depth,offset:body.scrollTop,filter},'');
    if(page)positions.set(page,body.scrollTop);
    page=id;depth++;offset=positions.get(page)||0;
    if(id==='photos'){filter='all';offset=0;}
    const previous=recents.get(id);
    if(depth===1&&previous?.page===id){offset=previous.offset;filter=previous.filter;}
    history.pushState({page,depth,offset,filter,index},'');
    draw();
    if(depth===1)fly(true);
    else if(id==='view')animate(q('.p-view'),[small(photoRect),{transform:'none',opacity:1}]);
    else animate(body,[{transform:'translateX(45%)',opacity:0},{transform:'none',opacity:1}]);
  }
  history.replaceState({page,depth,offset,filter},'');
  window.addEventListener('popstate',e=>{
    leaving=false;drag=null;fingers.clear();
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
    if(!delta)return;
    const old=q('.p-view'),previous=old.style.transform;
    old.querySelector('video')?.pause();
    const w=old.clientWidth;
    index=(index+delta+list.length)%list.length;
    history.replaceState({...history.state,index},'');draw();
    const shift=Math.sign(delta)*(w+8);
    old.classList.add('outgoing');body.append(old);
    const slide=animate(old,[{transform:previous||'none'},{transform:'translateX('+(-shift)+'px)'}],255);
    if(slide)slide.onfinish=()=>old.remove();else old.remove();
    animate(q('.p-view'),[{transform:'translateX('+shift+'px) '+previous},{transform:'none'}],255);
  }
  root.addEventListener('click',e=>{
    const b=e.target.closest('button,[data-external]');
    if(!b||tray.contains(b)||prompt.contains(b)||b===switchKey||b===lock)return;
    const d=b.dataset;
    if(!page)origin=b;

    if(b===feature){
      if(!shown)return go('photos');
      list=picks;index=list.indexOf(shown);if(index<0)index=0;
      return go('view');
    }
    if(b.id==='grab'){
      if(e.detail&&ignoreTap)return;
      return closeApp();
    }
    if(b.id==='p-back')return history.back();
    if(d.external)return external(d.external);
    if(d.go||d.app)return go(d.go||d.app);
    if(d.color)return theme(d.color);
    if(d.day||d.month!=null){
      if(d.day)selectedDay=new Date(month.getFullYear(),month.getMonth(),Number(d.day));
      else selectedDay=month=+d.month?new Date(month.getFullYear(),month.getMonth()+Number(d.month),1):new Date();
      draw();
      if(+d.month)animate(q('.p-days'),[{transform:'translateX('+Number(d.month)*35+'%)',opacity:.25},{transform:'none',opacity:1}],245);
    }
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
    q('#p-back').hidden=false;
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
    if(leaving||drag?.mode==='home')return;
    if(mode==='media'&&e.target.tagName!=='VIDEO')pane.setPointerCapture(e.pointerId);
    if(mode==='home'){
      ignoreTap=false;clearTimeout(hold);
      e.target.setPointerCapture(e.pointerId);
      pane.getAnimations().forEach(a=>a.finish());
    }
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
    if(d.mode==='home'){
      if(Math.abs(y)<5&&!d.axis)return;
      d.axis='y';ignoreTap=true;
      const now=performance.now(),lift=Math.max(0,-y);
      d.speed=((d.lastY??d.y)-e.clientY)/Math.max(8,now-(d.lastTime??d.time));
      d.lastTime=now;d.lastY=e.clientY;
      const p=1-Math.exp(-lift/185);
      if(lift<38){
        clearTimeout(hold);d.waiting=d.held=false;root.classList.remove('readyTray');
      }else if(!d.waiting){
        d.waiting=true;
        hold=setTimeout(()=>{
          if(drag!==d)return;
          d.held=true;pulse();root.classList.add('readyTray');
        },210);
      }
      depthEffect(Math.min(1,lift/65));
      if(!reduced.matches){
        pane.style.transform='translate3d('+x*.24+'px,'+(-lift*.35)+'px,0) scale('+(1-.49*p)+')';
        pane.style.borderRadius=Math.min(60,Math.sqrt(lift)*6)+'px';
      }
      return;
    }
    if(d.pinch){if(fingers.size===2)scale(distance()/d.pinch);return}
    if(Math.hypot(x,y)<7&&!d.axis)return;
    d.axis||=Math.abs(x)>Math.abs(y)?'x':'y';
    if(d.mode==='media'&&zoom>1){panX=d.px+x;panY=d.py+y;scale(zoom);return}
    if(d.mode==='back'&&d.axis==='x')pane.style.borderRadius=Math.min(42,Math.max(0,x))+'px';
    if(d.mode==='media'&&d.axis==='x'||d.mode==='back'&&d.axis==='x')d.el.style.transform='translateX('+(d.mode==='back'?Math.max(0,x):x)+'px)';
    else if(d.mode!=='back')d.el.style.transform='translateY('+Math.max(0,y)+'px)';
  });
  function release(e){
    if(!fingers.delete(e.pointerId)||!drag)return;
    const d=drag;drag=null;fingers.clear();
    if(d.pinch)return;
    const x=e.clientX-d.x,y=e.clientY-d.y;
    if(d.mode==='home'){
      if(!d.axis)return;
      const velocity=performance.now()-d.lastTime<90?d.speed:0;
      const commit=e.type==='pointerup'&&velocity>-.4&&(-y>Math.min(76,pane.clientHeight*.1)||(-y>22&&velocity>.52));
      clearTimeout(hold);
      root.classList.remove('readyTray');
      if(d.held&&velocity<.65&&e.type==='pointerup'){showAfter=true;return closeApp()}
      if(commit){pulse();speed=Math.max(0,velocity);return closeApp()}
      depthEffect(0);
      const frame=currentFrame();
      resetCard();
      animate(pane,[frame,full],260);
      return;
    }
    if(!d.axis&&d.mode==='media'&&e.type==='pointerup'&&q('.p-view img')){
      clearTimeout(single);
      if(performance.now()-lastTap<290){scale(zoom>1?1:2.3);lastTap=0}
      else{lastTap=performance.now();single=setTimeout(()=>{if(page==='view')pane.classList.toggle('immersive')},290)}
      return;
    }
    if(d.mode==='back'&&d.axis==='x'){
      if(e.type==='pointerup'&&x>65)return history.back();
      const start=currentFrame();resetCard();animate(pane,[start,full],220);return;
    }
    const from=d.el.style.transform;d.el.style.transform='';
    if(!from)return;
    const block=ev=>{ev.preventDefault();ev.stopImmediatePropagation()};
    pane.addEventListener('click',block,{capture:true,once:true});
    setTimeout(()=>pane.removeEventListener('click',block,true),100);
    const limit=performance.now()-d.time<230?35:75;
    if(e.type==='pointerup'){
      if(d.mode==='back'&&x>limit)return history.back();
      if(d.mode==='sheet'&&y>limit){d.el.open=false;return}
      if(d.mode==='media'&&d.axis==='x'&&Math.abs(x)>limit){d.el.style.transform=from;return step(x<0?1:-1)}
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
    if(!tray.hidden&&e.key==='Escape')return hideTray();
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
