window.startPocket = function ({CONTENT, state, setWallpaper, discoverMediaLibrary, photosForCollection,
  projectDefinitions:projects, DOCK_CATALOG:icons, renderNotes, wireNotesApp, renderMessages, wireMessages,
  renderInstagram, renderSpotify, renderSafari, escapeHtml:esc}) {
  document.body.className='pocket-mode';
  const root=document.querySelector('#os');
  root.classList.add('pocket');
  root.innerHTML=`<div id="stage"><div id="wall" aria-hidden="true"></div><main id="launcher"><div class="p-stack">
    <div class="widgets"><button class="p-clock" data-go="calendar"><span><i></i> Chicago</span><strong></strong><small></small></button><button id="feature" aria-label="Desktop picks"></button></div>
    <div class="p-icons"></div></div>
    <nav class="p-dock" aria-label="Dock"></nav></main></div>
    <section id="pane" hidden><header><button id="p-back"></button><strong></strong></header><div class="window-body"></div><button id="grab" aria-label="Go to home screen"></button></section>`;
  const q=s=>root.querySelector(s), home=q('#launcher'), pane=q('#pane'), body=q('.window-body');
  // Never detach or reparent a live iframe: either operation reloads its document.
  const player=document.createElement('div');
  player.id='musicHost';root.append(player);
  const names={about:'About Riz',work:'Selected Work',calendar:'Calendar',settings:'Settings',notes:'Notes',parker:'Parker',instagram:'Instagram',tiktok:'TikTok',photos:'Photos',messages:'Messages',safari:'Safari',spotify:'Spotify'};
  function icon(id){
    let art=id==='calendar'?'<span class="p-date"><small></small><b></b></span>':id==='tiktok'?'<span class="p-tiktok"><img alt="" src="data:image/webp;base64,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"></span>':'<img alt="" src="'+icons[id].icon+'">';
    return '<button data-go="'+id+'" aria-label="'+names[id]+'">'+art+'<span class="p-label">'+names[id]+'</span></button>';
  }
  q('.p-icons').innerHTML=Object.keys(names).slice(0,8).map(icon).join('');
  q('.p-dock').innerHTML=Object.keys(names).slice(8).map(icon).join('');
  const tilesById=new Map([...home.querySelectorAll('.p-icons button,.p-dock button')].map(n=>[n.dataset.go,n]));
  function layout(ids){
    if(new Set(ids).size!==tilesById.size||ids.length!==tilesById.size||ids.some(id=>!tilesById.has(id)))return;
    ids.forEach((id,i)=>q(i<8?'.p-icons':'.p-dock').append(tilesById.get(id)));
  }
  layout((localStorage.getItem('pocketOrder')||'').split(','));
  root.addEventListener('change',e=>{
    if(e.target.dataset.pref)localStorage.setItem(e.target.dataset.pref,e.target.checked?'1':'0');
  });
  for(const [id,project] of Object.entries(projects))names[id==='parker'?'job':id]=project.title;
  let moving,blockTap=0;
  for(const event of ['selectstart','dragstart','contextmenu'])home.addEventListener(event,e=>e.preventDefault(),true);
  home.addEventListener('pointerdown',e=>{
    if(e.isPrimary&&!e.button)blockTap=0; // A new press is independent of the preceding drag.
    const node=e.target.closest('.p-icons button,.p-dock button');
    if(!node||moving||!e.isPrimary||e.button)return;
    const m=moving={node,x:e.clientX,y:e.clientY,id:e.pointerId};
    node.setPointerCapture(m.id);
    m.timer=setTimeout(()=>{
      m.active=true;pulse();home.classList.add('sorting');node.classList.add('picked');
      m.slots=[...home.querySelectorAll('.p-icons button,.p-dock button')];
      m.rects=m.slots.map(n=>n.getBoundingClientRect());
      const r=node.firstElementChild.getBoundingClientRect(),box=root.getBoundingClientRect();
      m.float=document.createElement('div');
      m.float.className='liftedIcon p-icons';
      m.float.setAttribute('aria-hidden','true');
      const art=node.firstElementChild.cloneNode(true);
      art.style.cssText='width:100%;height:100%;margin:0';
      m.float.append(art);
      Object.assign(m.float.style,{left:r.left-box.left+'px',top:r.top-box.top+'px',width:r.width+'px',height:r.height+'px'});
      root.append(m.float);
      m.float.style.transform='scale(1.12)';
    },320);
  });
  home.addEventListener('pointermove',e=>{
    const m=moving;if(!m||m.id!==e.pointerId)return;
    const dx=e.clientX-m.x,dy=e.clientY-m.y;
    if(!m.active){
      if(Math.hypot(dx,dy)>10){clearTimeout(m.timer);m.cancel=true}
      return;
    }
    m.float.style.transform='translate3d('+dx+'px,'+dy+'px,0) scale(1.12)';
    const i=m.rects.findIndex(r=>e.clientX>=r.left-4&&e.clientX<=r.right+4&&e.clientY>=r.top&&e.clientY<=r.bottom);
    if(i!==m.to){
      m.to=i;
      const order=m.slots.slice();
      if(i>=0)order.splice(i,0,...order.splice(order.indexOf(m.node),1));
      order.forEach((n,j)=>{
        if(n===m.node)return;
        const a=m.rects[m.slots.indexOf(n)],b=m.rects[j];
        n.style.translate=(b.left+b.width/2-a.left-a.width/2)+'px '+(b.top-a.top)+'px';
      });
    }
  });
  function drop(e){
    const m=moving;if(!m||e.pointerId!==m.id)return;
    clearTimeout(m.timer);moving=null;
    if(m.cancel||m.active)blockTap=performance.now()+360;
    if(!m.active)return;
    m.float.remove();
    home.classList.remove('sorting');m.node.classList.remove('picked');
    const old=m.slots.map(n=>n.firstElementChild.getBoundingClientRect());
    m.slots.forEach(n=>n.style.translate='');
    if(e.type!=='pointerup'||!(m.to>=0))return;
    const ids=m.slots.map(n=>n.dataset.go),i=m.slots.indexOf(m.node);
    ids.splice(m.to,0,ids.splice(i,1)[0]);
    layout(ids);
    m.slots.forEach((n,k)=>{
      const r=n.firstElementChild.getBoundingClientRect();
      const dx=old[k].left-r.left+(i===k?e.clientX-m.x:0),dy=old[k].top-r.top+(i===k?e.clientY-m.y:0);
      if(dx||dy)animate(n,[{transform:'translate('+dx+'px,'+dy+'px)'},{transform:'none'}],245);
    });
    localStorage.setItem('pocketOrder',ids.join(','));pulse();
  }
  home.addEventListener('pointerup',drop);home.addEventListener('pointercancel',drop);
  home.addEventListener('click',e=>{if(e.detail&&performance.now()<blockTap)e.stopImmediatePropagation()},true);
  // Decode the launcher as one layer; a slow icon cannot block navigation.
  const artwork=[...q('#stage').querySelectorAll('img')];
  artwork.forEach(img=>{img.fetchPriority='high'});
  const decoded=Promise.allSettled(artwork.map(img=>img.decode()));
  let posterDone,disposeGlass,frozen=false,queueAfterUnlock=false;
  const posterReady=new Promise(done=>posterDone=done);
  function tick(){
    const now=new Date(), fmt=opts=>now.toLocaleString('en-US',{timeZone:'America/Chicago',...opts});
    q('.p-clock strong').textContent=fmt({hour:'numeric',minute:'2-digit',hour12:true});
    q('.p-clock strong').innerHTML=q('.p-clock strong').textContent.replace(/\s([AP]M)/,'<em>$1</em>');
    q('.p-clock small').textContent=fmt({weekday:'short',month:'short',day:'numeric'});
    q('.p-date small').textContent=now.toLocaleString('en-US',{weekday:'short'}).toUpperCase();
    q('.p-date b').textContent=now.getDate();
  }
  const locked=()=>root.classList.contains('locked');
  tick();setInterval(()=>{if(!locked())tick()},15000);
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
  // iOS pans the visual viewport instead of shrinking the layout viewport.
  const viewport=window.visualViewport;
  function fitMessages(){
    const focused=page==='messages'&&pane.contains(document.activeElement)&&document.activeElement.matches('input,textarea');
    if(focused&&viewport?.scale===1&&viewport.height<root.clientHeight-80){
      pane.style.height=viewport.height+'px';
      pane.style.top=Math.max(0,viewport.offsetTop-root.getBoundingClientRect().top)+'px';
    }else{
      pane.style.height=pane.style.top='';
    }
  }
  viewport?.addEventListener('resize',fitMessages);
  viewport?.addEventListener('scroll',fitMessages);
  pane.addEventListener('focusin',fitMessages);
  pane.addEventListener('focusout',()=>requestAnimationFrame(fitMessages));
  const stage=q('#stage');
  const pulse=()=>{if(!reduced.matches)navigator.vibrate?.(9)};
  function external(url){
    const dest=new URL(url,location.href);
    if(dest.hostname==='heyparker.ai'&&dest.protocol==='https:')return window.open(dest.href,'_blank','noopener,noreferrer');
    if(dest.protocol==='https:')location.assign(dest.href);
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
    return '<div class="p-tiles">'+list.map((m,i)=>'<button data-pic="'+i+'" aria-label="'+esc(m.displayName)+'">'+(m.type==='video'&&!m.poster?'<video muted playsinline preload="metadata" src="'+esc(m.src)+'#t=0.1"></video>':'<img loading="'+(i<12?'eager':'lazy')+'" fetchpriority="'+(i<6?'high':'auto')+'" decoding="async" alt="" src="'+esc(m.poster||m.src)+'">')+(m.type==='video'?'<span>▶︎</span>':'')+'</button>').join('')+'</div>';
  }
  function gallery(){
    const m=list[index];
    return '<div class="p-view">'+(m.type==='video'?'<video playsinline autoplay muted controls preload="auto" src="'+esc(m.src)+'"></video>':'<img src="'+esc(m.src)+'" alt="'+esc(m.alt)+'">')+'</div><div class="p-month"><button aria-label="Previous" data-step="-1">‹</button><b>'+ (index+1)+' / '+list.length+'</b><button aria-label="Next" data-step="1">›</button></div><div class="p-strip">'+list.map((n,i)=>Math.abs(i-index)>8?'':'<button data-pic="'+i+'" aria-label="Item '+(i+1)+'" aria-current="'+(i===index)+'">'+(n.poster||n.type!=='video'?'<img loading="lazy" alt="" src="'+esc(n.poster||n.src)+'">':'<span>▶︎</span>')+'</button>').join('')+'</div><details><summary aria-label="Information">ⓘ</summary><b>'+esc(m.displayName)+'</b>'+[m.caption,m.capturedAt?new Date(m.capturedAt).toLocaleDateString():m.date,m.cameraModel,m.lensModel,m.width&&m.height?m.width+' × '+m.height:''].filter(Boolean).map(v=>'<p>'+esc(v)+'</p>').join('')+'</details>';
  }
  const feature=q('#feature'),systemMotion=matchMedia('(prefers-reduced-motion:reduce)');
  const reduced={get matches(){return systemMotion.matches||localStorage.getItem('quietMotion')==='1'}};
  const autoPicks=()=>localStorage.getItem('autoPicks')!=='0';
  let picks=[],slot=-1,shown=null,loading=false;
  let ticket=0;
  function rotate(attempt=0,dir=1){
    if(!picks.length||attempt>=picks.length)return;
    const key=++ticket;
    slot=(slot+dir+picks.length)%picks.length;
    const item=picks[slot],video=item.type==='video';
    const live=video&&!reduced.matches&&!navigator.connection?.saveData;
    const frame=document.createElement(video&&(live||!item.poster)?'video':'img');
    function ready(){
      if(key!==ticket)return;
      shown=item;
      feature.setAttribute('aria-label','Open '+item.displayName);
      feature.replaceChildren(frame);
      if(locked())return;
      if(live&&!page)frame.play().catch(()=>{});
      feature.classList.toggle('clip',video);
      animate(frame,[{opacity:.3},{opacity:1}],380);
    }
    frame.onerror=()=>{
      if(key!==ticket)return;
      frame.onerror=()=>{if(key===ticket)rotate(attempt+1)};
      if(item.poster&&live){
        const fallback=new Image();fallback.alt='';fallback.onerror=()=>{if(key===ticket)rotate(attempt+1)};
        fallback.onload=()=>{if(key===ticket){shown=item;feature.replaceChildren(fallback);feature.classList.add('clip')}};
        fallback.src=item.poster;
      }else if(item.poster&&!video)frame.src=item.src;
      else if(item.poster&&video){picks[slot]={...item,poster:''};slot=(slot+dir*-1+picks.length)%picks.length;rotate(attempt,dir);}
      else rotate(attempt+1);
    };
    if(frame.tagName==='VIDEO'){
      frame.muted=true;frame.playsInline=true;frame.loop=live;frame.preload=live?'auto':'metadata';
      if(item.poster)frame.poster=item.poster;
      frame.onloadeddata=()=>{frame.onloadeddata=null;ready()};
      frame.src=item.src+'#t=0.1';
    }else{frame.alt='';frame.onload=ready;frame.src=item.poster||item.src;}
  }
  setInterval(()=>{if(!locked()&&autoPicks()&&!document.hidden&&!page&&!reduced.matches&&picks.length>1&&!feature.matches(':active'))rotate()},12000);
  const clock=q('.p-clock');
  const face=document.createElement('span'),dateCard=document.createElement('span');
  face.className='timeFace';face.append(...clock.childNodes);
  dateCard.className='dateCard';clock.append(face,dateCard);
  function dateLabel(){
    const fmt=options=>new Date().toLocaleString('en-US',{timeZone:'America/Chicago',...options});
    dateCard.innerHTML='<b>'+fmt({weekday:'long'})+'</b><strong>'+fmt({day:'numeric'})+'</strong>'+fmt({month:'long',year:'numeric'});
  }
  dateLabel();setInterval(()=>{if(!locked())dateLabel()},60000);
  function stack(button){
    let start,next,front,dir,suppress=false,owner;
    button.onpointerdown=e=>{
      if(!e.isPrimary||moving||button===feature&&picks.length<2)return;
      owner=e.pointerId;button.querySelectorAll('.departing').forEach(n=>n.remove());
      start=e.clientY;suppress=false;button.setPointerCapture(e.pointerId);
      front=button===clock?(clock.classList.contains('showDate')?dateCard:face):feature.firstElementChild;
      front?.getAnimations().forEach(a=>a.cancel());
    };
    button.onpointermove=e=>{
      if(owner!==e.pointerId||start==null||!front)return;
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
      if(owner!==e.pointerId||start==null)return;
      const commit=e.type==='pointerup'&&Math.abs(e.clientY-start)>20;
      start=null;if(!next)return;
      const from=front.style.transform,to=next.style.transform;
      front.style.transform='';
      // Keep both faces in flight until the seam clears the mask.
      const tail=commit?(button===clock?front.cloneNode(true):front):next;
      tail.classList.add('departing');
      tail.setAttribute('aria-hidden','true');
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
      }else animate(front,[{transform:from},{transform:'none'}],225);
      tail.classList.remove('incoming');button.append(tail);
      const leave=animate(tail,[{transform:commit?from:to},{transform:'translateY('+(commit?-dir:dir)*100+'%)'}],225);
      if(leave)leave.finished.then(()=>tail.remove(),()=>tail.remove());else tail.remove();
      next=null;
    };
    button.addEventListener('click',e=>{if(suppress&&e.detail)e.stopPropagation()},true);
  }
  stack(clock);stack(feature);
  let profile=0;
  function social(){
    const accounts=document.createElement('div');
    accounts.innerHTML=renderInstagram();
    const rows=[...accounts.querySelectorAll('[data-external]')],active=rows[profile];
    if(!active)return renderInstagram();
    const url=active.dataset.external;
    return '<div class="profileBrowser"><h1>Instagram</h1><nav>'+rows.map((r,i)=>'<button data-profile="'+i+'" aria-pressed="'+(i===profile)+'">'+esc(r.querySelector('strong').textContent)+'</button>').join('')+'</nav><a href="'+esc(url)+'">'+esc(active.querySelector('strong').textContent)+' ↗</a><small>'+esc(active.querySelector('small').textContent)+'</small><iframe title="Instagram profile" src="'+esc(url)+'embed/" loading="lazy"></iframe></div>';
  }
  function content(){
    if(projects[page]&&page!=='parker'||page==='job'){
      const id=page==='job'?'parker':page,p=projects[id];
      return title(p.title)+'<p>'+esc(p.description)+'</p>'+p.facts.map(x=>'<div class="p-fact">'+esc(x)+'</div>').join('')+(id==='parker'?row('parker','Visit Parker'):'')+(CONTENT.projectMedia[id]?.length?tiles(CONTENT.projectMedia[id]):'');
    }
    switch(page){
      case 'about':return '<img class="p-eye" src="'+icons.about.icon+'" alt="">'+title('Riz Zaheer')+'<small>Chicago, Illinois</small>'+'<p>I live in Chicago, work at Parker, and take my camera everywhere. I’ve been making things under the name Rizvisions since middle school.</p>'+row('work','Selected Work')+row('photos','Photos')+row('messages','Message Riz');
      case 'work':return title('Selected Work')+Object.entries(projects).map(([id,p])=>row(id==='parker'?'job':id,p.title,p.eyebrow)).join('');
      case 'settings':return title('Settings')+'<div class="prefs"><button data-relock><svg aria-hidden="true" width="18" height="21" viewBox="0 0 18 21" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="2" y="9" width="14" height="11" rx="3"/><path d="M5 9V6a4 4 0 0 1 8 0v3M9 13v3"/></svg>Lock Screen</button></div>'+'<h2>Wallpaper</h2>'+'<div class="p-themes">'+Object.entries(themes).map(([id,[name,color]])=>'<button data-color="'+id+'" aria-pressed="'+(state.wallpaper===id)+'"><span style="background-color:'+color+'"></span>'+name+'</button>').join('')+'</div><div class="prefs"><label>Reduce Motion<input type="checkbox" role="switch" data-pref="quietMotion" '+(reduced.matches?'checked':'')+(systemMotion.matches?' disabled':'')+'></label><label>Rotate Photo Widget<input type="checkbox" role="switch" data-pref="autoPicks" '+(autoPicks()?'checked':'')+'></label><button data-reset>Reset Home Screen Layout</button></div>'+row('about','About Rizvisions');
      case 'calendar':return calendar();
      case 'notes':return '<input id="findNote" type="search" placeholder="Search notes" aria-label="Search notes">'+renderNotes();
      case 'messages':return renderMessages()
        .replace(/<button[^>]+data-message-compose[^>]*>.*?<\/button>/,'')
        .replace('⌕','<svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.3" fill="none"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/></svg>')
        .replace('Welcome to Rizvisions.','LinkedIn for work. Instagram for everything else.')
        .replace('placeholder="iMessage"','placeholder="iMessage · Demo"')
        .replace('class="conversation-scroll">','class="conversation-scroll"><button class="conversation sample" data-message-thread="studio"><span class="avatar">RV</span><span><strong>Rizvisions Studio</strong><small>Which shots made the cut?</small></span><time>Friday</time></button>');
      case 'instagram':return social();
      case 'spotify':return renderSpotify().replace('utm_source=generator','theme=0&utm_source=generator');
      case 'safari':return renderSafari();
      case 'photos':
        return title('Photos')+'<div class="p-filters">'+['all','photos','videos',...(picks.length?['desktop']:[])].map((f,i)=>'<button aria-pressed="'+(filter===f)+'" data-filter="'+f+'">'+['All Photos','Photos','Videos','Desktop'][i]+'</button>').join('')+'</div>'+tiles(filter==='desktop'?picks:photosForCollection(filter));
      case 'view':return gallery();
    }
  }
  let origin,photoRect,zoom=1,messages;
  const positions=new Map();
  // Build one screen-space texture at rest. A lock widget opts in with
  // data-frost. Its aperture travels with the pane while the texture stays put.
  function frostWidgets(lock,scene){
    const sample=document.createElement('canvas');
    sample.width=Math.ceil(scene.width/8);sample.height=Math.ceil(scene.height/9);
    const c=sample.getContext('2d');c.imageSmoothingQuality='high';
    c.drawImage(scene,0,0,sample.width,sample.height);
    const base=lock.getBoundingClientRect();
    for(const widget of lock.querySelectorAll('[data-frost]')){
      let aperture=widget.querySelector(':scope > .frostWindow');
      if(!aperture){
        aperture=document.createElement('i');aperture.className='frostWindow';
        aperture.setAttribute('aria-hidden','true');
        widget.prepend(aperture);
        const source=document.createElement('canvas');source.className='frostSource';
        aperture.append(source);
      }
      const source=aperture.firstElementChild,rect=aperture.getBoundingClientRect();
      source.width=sample.width;source.height=sample.height;
      source.getContext('2d').drawImage(sample,0,0);
      Object.assign(source.style,{left:(base.left-rect.left)+'px',top:(base.top-rect.top)+'px',
        width:scene.width+'px',height:scene.height+'px'});
    }
  }
  function makePane(lock){
    if(matchMedia('(prefers-reduced-transparency:reduce)').matches)return;
    const film=document.createElement('div'),canvas=document.createElement('canvas');
    film.className='glassFilm';
    film.setAttribute('aria-hidden','true');
    film.append(canvas);
    function render(){
      const box=stage.getBoundingClientRect(),w=Math.round(box.width),h=Math.round(box.height);
      if(!w||!h)return;
      const source=document.createElement('canvas');
      source.width=w;source.height=h;
      const ctx=source.getContext('2d',{willReadFrequently:true});
      ctx.imageSmoothingQuality='high';
      const colors=getComputedStyle(root);
      ctx.fillStyle=colors.getPropertyValue('--wall-base');
      ctx.fillRect(0,0,w,h);
      function tile(el,fill,img,radius){
        const rect=el.getBoundingClientRect(),x=rect.left-box.left,y=rect.top-box.top;
        const a=rect.width,b=rect.height;
        if(!a||!b)return;
        ctx.save();
        ctx.beginPath();ctx.roundRect(x,y,a,b,radius);ctx.clip();
        if(fill){ctx.fillStyle=fill;ctx.fillRect(x,y,a,b)}
        if(img?.naturalWidth){
          const scale=Math.max(a/img.naturalWidth,b/img.naturalHeight);
          const iw=img.naturalWidth*scale,ih=img.naturalHeight*scale;
          ctx.drawImage(img,x+(a-iw)/2,y+(b-ih)/2,iw,ih);
        }
        if(el.classList.contains('p-date')){
          ctx.fillStyle='#222';ctx.textAlign='center';ctx.font='bold 30px sans-serif';
          ctx.fillText(el.querySelector('b').textContent,x+a/2,y+b*.8);
        }
        ctx.restore();
      }
      const sky=ctx.createLinearGradient(0,0,0,h*.3);
      sky.addColorStop(0,'#0a162e');sky.addColorStop(.75,'#2e5593');sky.addColorStop(1,'#9385ba');
      tile(q('.p-clock'),sky,null,26);
      const photo=feature.querySelector('img');
      tile(feature,'#283345',photo?.crossOrigin||photo?.src.startsWith('data:')?photo:null,26);
      tile(q('.p-dock'),colors.getPropertyValue('--dock-glass-top'),null,36);
      for(const button of tilesById.values()){
        const art=button.firstElementChild;
        tile(art,art.matches('.p-date')?'white':null,art.matches('img')?art:art.querySelector('img'),15);
      }
      // Three box passes approximate Satin's 3.2 x 17 CSS px Gaussian.
      // Average every row before refraction so thin white strokes never
      // turn into entire columns when Safari changes the viewport height.
      const pixels=ctx.getImageData(0,0,w,h),data=pixels.data;
      const scratch=new Uint8ClampedArray(data.length);
      function blur(src,dst,length,lines,step,stride,radius){
        const count=2*radius+1;
        for(let line=0;line<lines;line++){
          for(let c=0;c<3;c++){
            const start=line*stride+c;
            let sum=src[start]*(radius+1);
            for(let i=1;i<=radius;i++)sum+=src[start+Math.min(i,length-1)*step];
            for(let i=0;i<length;i++){
              dst[start+i*step]=sum/count;
              sum+=src[start+Math.min(length-1,i+radius+1)*step]-src[start+Math.max(0,i-radius)*step];
            }
          }
        }
      }
      for(let pass=0;pass<3;pass++){
        blur(data,scratch,w,h,4,w*4,pass===0?2:3);
        blur(scratch,data,h,w,w*4,4,pass===0?16:17);
      }
      // Bake the original Satin field, saturation and soft-light blend once.
      // The compositor only moves the resulting bitmap during the gesture.
      canvas.width=w;canvas.height=h;
      const out=canvas.getContext('2d'),frame=out.createImageData(w,h);
      const dest=frame.data,ribs=Math.round(w/13);
      const field=Array.from({length:w},(_,x)=>{
        const a=2*Math.PI*(x+.5)*ribs/w;
        const light=((1+Math.cos(a-.8))/2)**6,dark=((1+Math.cos(a+1))/2)**3;
        return {dx:-2.8*(Math.sin(a)-.18*Math.sin(2*a)),dy:.65*Math.cos(a),
          shine:(light>dark?1:-1)*Math.abs(58*light-30*dark)/255};
      });
      const rgb=new Float32Array(3);
      for(let y=0;y<h;y++){
        const v=(y+.5)/h,strength=Math.min(1,v*14,(1-v)*13)*(1-.38*v);
        for(let x=0;x<w;x++){
          const {dx,dy,shine}=field[x],i=4*(y*w+x);
          const u=Math.max(0,Math.min(w-1,x+dx*strength));
          const t=Math.max(0,Math.min(h-1,y+dy*strength));
          const left=Math.floor(u),top=Math.floor(t),fx=u-left,fy=t-top;
          const p=4*(top*w+left),q=p+(left<w-1?4:0),row=top<h-1?w*4:0;
          for(let c=0;c<3;c++){
            rgb[c]=((1-fy)*(data[p+c]*(1-fx)+data[q+c]*fx)+
              fy*(data[p+row+c]*(1-fx)+data[q+row+c]*fx))/255;
          }
          const luma=.213*rgb[0]+.715*rgb[1]+.072*rgb[2];
          for(let c=0;c<3;c++){
            const base=Math.max(0,Math.min(1,luma+1.32*(rgb[c]-luma)));
            const highlight=base<=.25?((16*base-12)*base+4)*base:Math.sqrt(base);
            const delta=shine>0?highlight-base:base*(1-base);
            dest[i+c]=255*(base+shine*strength*delta);
          }
          dest[i+3]=255;
        }
      }
      out.putImageData(frame,0,0);
      frostWidgets(lock,canvas);
      const time=lock.querySelector('time');
      paintDial(time,time.getAttribute('aria-label'),canvas);
    }
    render();
    lock.prepend(film);lock.classList.add('reeded');
    let size=stage.clientWidth+":"+stage.clientHeight;
    const resize=new ResizeObserver(async()=>{
      const next=stage.clientWidth+":"+stage.clientHeight;
      if(next===size)return;
      size=next;
      await lock.parentElement?.waitForRest();
      if(lock.isConnected&&next===size)render();
    });
    resize.observe(stage);
    return ()=>resize.disconnect();
  }
  let lock,relock=false;
  function mountLock(){
    lock=document.createElement('button');
    lock.id='lock';lock.setAttribute('aria-label','Unlock');
    lock.innerHTML='<i class="veil"></i><span></span><time data-frost></time><i class="rim"></i>';
    function lockTime(){
      const now=new Date();
      lock.querySelector(':scope > span').textContent=now.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}).replaceAll(',','');
      const digits=now.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',hour12:true}).split(/\s/)[0];
      const time=lock.querySelector('time');
      if(time.getAttribute('aria-label')!==digits)paintDial(time,digits,lock.querySelector('.glassFilm canvas'));
    }
    const touch=document.createElement('div');touch.id='unlockSurface';touch.append(lock);root.append(touch);home.inert=true;root.classList.add('locked');lockTime();
    const timer=setInterval(lockTime,10000);
    const rim=lock.querySelector('.rim');
    let drag=null,dist=0,open=false,flight=null,surfaces=[];
    function captureSurfaces(){
      surfaces=[...lock.querySelectorAll('.glassFilm,.frostSource')];
      if(!surfaces.length)surfaces.push(lock.querySelector('.veil'));
    }
    const translate=d=>'translate3d(0,'+d+'px,0)';
    let idle,attempt=0,interacted=false;
    function stopIdle(){interacted=true;clearTimeout(idle)}
    function nudge(){
      if(interacted||drag||flight||open||!touch.isConnected||reduced.matches)return;
      if(document.hidden||!lock.classList.contains('ready')){idle=setTimeout(nudge,800);return}
      captureSurfaces();
      const lift=46;
      const g=1320,frames=[],back=[],radius=[],shine=[];
      let start=0,height=lift;
      // Each flight starts at the floor. Gravity is constant, impact loses energy.
      for(const bounce of [1,.23,.045]){
        height=lift*bounce;
        const duration=2*Math.sqrt(2*height/g);
        for(let j=frames.length?1:0;j<=24;j++){
          const f=j/24,d=4*height*f*(1-f),offset=start+duration*f;
          frames.push({transform:translate(-d),offset});back.push({transform:translate(d),offset});
          radius.push({borderRadius:'0 0 '+d*.64+'px '+d*.64+'px',offset});
          shine.push({opacity:Math.min(1,d/20),offset});
        }
        start+=duration;
      }
      for(const list of [frames,back,radius,shine])for(const frame of list)frame.offset/=start;
      const opts={duration:start*1000,easing:'linear'};
      const tracks=[lock.animate(frames,opts),...surfaces.map(layer=>layer.animate(back,opts)),lock.animate(radius,opts),rim.animate(shine,opts)];
      flight=tracks;
      Promise.all(tracks.map(a=>a.finished)).then(()=>{
        if(flight!==tracks)return;
        flight=null;touch.dispatchEvent(new Event('rest'));
        if(++attempt<2&&!interacted)idle=setTimeout(nudge,7400);
      },()=>{});
    }
    idle=setTimeout(nudge,2600);
    function clearGlass(){
      stopIdle();
      disposeGlass?.();touch.remove();root.classList.remove('locked');home.inert=!!page;
      tick();dateLabel();
      if(queueAfterUnlock&&picks.length){queueAfterUnlock=false;slot=-1;rotate()}
      if(!page)feature.querySelector('video[loop]')?.play().catch(()=>{});
    }
    function paint(d){
      dist=d;
      lock.style.transform=translate(-d);
      for(const layer of surfaces)layer.style.transform=translate(d);
      if(d<90||lock.style.borderBottomLeftRadius!=='48px'){
        const radius=Math.min(48,d*.55)+'px';
        lock.style.borderRadius='0 0 '+radius+' '+radius;
      }
      rim.style.opacity=Math.min(1,d/42);
    }
    function settle(ok,speed=0){
      const height=touch.clientHeight;
      if(drag)paint(drag.d);
      drag=null;
      if(ok){open=true;frozen=true;clearInterval(timer);sessionStorage.setItem('pocket-open','1');pulse()}
      const target=ok?height:0;
      const remaining=Math.abs(target-dist);
      function complete(){
        flight=null;
        if(ok)clearGlass();else paint(0);
        touch.dispatchEvent(new Event('rest'));
      }
      if(reduced.matches||remaining<1){complete();return}
      // Equal and opposite compositor tracks keep the optical layer registered.
      const velocity=Math.max(0,ok?speed:-speed);
      const duration=Math.max(225,Math.min(460,255+remaining/height*265-velocity*55));
      const slope=Math.min(.83,.30+velocity*duration/remaining*.24);
      const opts={duration,easing:'cubic-bezier(.24,'+slope+',.28,1)',fill:'forwards'};
      const from=dist;
      const tracks=[lock.animate([{transform:translate(-from)},{transform:translate(-target)}],opts)];
      for(const layer of surfaces)tracks.push(layer.animate([{transform:translate(from)},{transform:translate(target)}],opts));
      if(!ok){
        tracks.push(rim.animate([{opacity:rim.style.opacity},{opacity:0}],opts));
        tracks.push(lock.animate([{borderRadius:lock.style.borderRadius},{borderRadius:'0px'}],opts));
      }
      flight=tracks;
      Promise.all(tracks.map(a=>a.finished)).then(()=>{
        if(flight!==tracks)return;
        complete();
        tracks.forEach(a=>a.cancel());
      },()=>{}); // A new touch can catch a returning pane mid-flight.
    }
    touch.onpointerdown=e=>{
      if(open||drag||!e.isPrimary)return;
      stopIdle();
      if(flight){
        const current=touch.getBoundingClientRect().top-lock.getBoundingClientRect().top;
        flight.forEach(a=>a.cancel());flight=null;paint(Math.max(0,current));
      }
      captureSurfaces();
      drag={id:e.pointerId,origin:e.clientY+dist,d:dist,h:touch.clientHeight,samples:[[e.timeStamp,dist]]};
      touch.setPointerCapture(e.pointerId);
    };
    function sample(e){
      const d=Math.min(drag.h,Math.max(0,drag.origin-e.clientY));
      drag.d=d;
      drag.samples.push([e.timeStamp,d]);
      while(drag.samples.length>1&&drag.samples[0][0]<e.timeStamp-95)drag.samples.shift();
    }
    touch.onpointermove=e=>{
      if(e.pointerId!==drag?.id)return;
      sample(e);
      paint(drag.d);
    };
    touch.onpointerup=e=>{
      if(e.pointerId!==drag?.id)return;
      sample(e);
      const [t,start]=drag.samples[0],v=(drag.d-start)/Math.max(16,e.timeStamp-t);
      const fraction=drag.d/drag.h;
      // A deliberate flick can travel less. A pause discards old momentum.
      settle(fraction>=.16&&fraction+Math.max(-.18,Math.min(.19,v*125/drag.h))>=.34,v);
    };
    touch.onpointercancel=touch.onlostpointercapture=e=>{if(e.pointerId===drag?.id)settle(false)};
    lock.onclick=e=>{
      if(open||drag||e.detail!==0)return;
      stopIdle();
      if(flight){flight.forEach(a=>a.cancel());flight=null}
      captureSurfaces();
      settle(true);
    };
    touch.waitForRest=()=>drag||flight?new Promise(done=>touch.addEventListener('rest',done,{once:true})):Promise.resolve();
  }
  if(!sessionStorage.getItem('pocket-open'))mountLock();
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
  // Reopen from the currently painted rectangle when tapping the returning icon.
  let returningCard;
  
  function closeApp(){
    if(!page||leaving)return;
    leaving=true;
    remember();
    history.go(-depth);
  }
  const recents=new Map();
  let app='',speed=0,showAfter=false;
  // Save pixels while the source is still attached. Never start another decoder in Recents.
  function mediaStill(source,item){
    const box=document.createElement('span');
    box.className='mediaStill';
    const label=document.createElement('span');
    label.textContent=(item?.type==='video'?'▶︎  ':'')+(item?.displayName||'Photos');
    box.append(label);
    if(source?.tagName==='VIDEO'&&source.readyState>=2&&source.videoWidth){
      const canvas=document.createElement('canvas');
      const ratio=Math.min(1,(page==='view'?640:180)/Math.max(source.videoWidth,source.videoHeight));
      canvas.width=Math.max(1,Math.round(source.videoWidth*ratio));
      canvas.height=Math.max(1,Math.round(source.videoHeight*ratio));
      try{
        canvas.getContext('2d').drawImage(source,0,0,canvas.width,canvas.height);
        box.append(canvas);return box;
      }catch{/* A protected or unavailable frame can still have a poster. */}
    }
    const src=item?.poster||(item?.type!=='video'&&item?.src);
    if(src){
      const img=new Image();img.alt='';img.onerror=()=>img.remove();img.src=src;box.append(img);
    }
    return box;
  }
  function remember(){
    if(!app||!page)return;
    const preview=document.createElement('div');
    preview.className='snapshot';preview.dataset.page=page;
    const detail=pane.classList.contains('detail');
    const scroller=body.querySelector(detail?'.chat-body,.notes-scroll':'.conversation-scroll,.notes-note-list');
    if(detail&&page==='messages'){
      preview.classList.add('detail');preview.append(body.querySelector('.chat-pane').cloneNode(true));
    }else if(detail&&page==='notes'){
      preview.classList.add('detail');preview.append(body.querySelector('.note-editor').cloneNode(true));
      preview.querySelectorAll('[contenteditable]').forEach(n=>n.removeAttribute('contenteditable'));
    }else if(page==='messages')preview.append(q('.conversation-list').cloneNode(true));
    else if(page==='notes')preview.append(q('.notes-browser').cloneNode(true));
    else if(page==='view'){
      const item=list[index];
      preview.append(mediaStill(body.querySelector('.p-view video'),item));
      const caption=document.createElement('strong');
      caption.textContent=item.displayName;preview.append(caption);
    }else if(page==='spotify'){
      // The original player is composited above this placeholder, never reparented.
      preview.setAttribute('aria-label','Spotify');
    }else{
      // Shallow-copy tiles individually so no detached video ever requests a stream.
      for(const child of body.children){
        if(child.matches('.profileBrowser')){
          const copy=child.cloneNode(false);
          for(const n of child.children)if(n.tagName!=='IFRAME')copy.append(n.cloneNode(true));
          preview.append(copy);continue;
        }
        if(!child.matches('.p-tiles')){preview.append(child.cloneNode(true));continue}
        const grid=child.cloneNode(false);
        for(const tile of child.children){
          const copy=tile.cloneNode(false),item=list[Number(tile.dataset.pic)];
          copy.append(mediaStill(tile.querySelector('video'),item));grid.append(copy);
        }
        preview.append(grid);
      }
    }
    preview.querySelectorAll('iframe').forEach(n=>n.remove());
    preview.querySelectorAll('video,iframe,form,input,textarea,[contenteditable],script').forEach(el=>el.remove());
    preview.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
    preview.querySelectorAll('[hidden]').forEach(el=>el.remove());
    preview.inert=true;
    switchKey.hidden=false;recents.delete(app);
    recents.set(app,{preview,innerOffset:scroller?.scrollTop||0,offset:body.scrollTop,filter,page,index,list,detail:history.state?.detail,thread:history.state?.thread});

  }
  const tray=document.createElement('section');
  tray.id='recents';tray.hidden=true;tray.setAttribute('aria-label','App switcher');root.append(tray);
  const switchKey=document.createElement('button');
  switchKey.id='switchKey';switchKey.hidden=true;switchKey.textContent='Recent apps';home.querySelector('.p-dock').before(switchKey);
  switchKey.onclick=()=>showTray();
  let maskedScene,resuming=false,musicCard,tracking=0,busy=false;
  function followMusic(){
    if(!musicCard||(tray.hidden&&!peekMusic))return;
    const r=musicCard.getBoundingClientRect(),box=root.getBoundingClientRect();
    // The iframe must stay mounted below the scroll surface. Cut its rounded
    // silhouette out of the preceding card, including during vertical dismissal.
    const left=musicCard.closest('article')?.previousElementSibling?.querySelector('.scene');
    if(left!==maskedScene){
      if(maskedScene)maskedScene.style.clipPath='';
      maskedScene=left;
    }
    if(left){
      const a=left.getBoundingClientRect(),s=a.width/left.offsetWidth;
      const x=(r.left-a.left)/s,y=(r.top-a.top)/s,w=r.width/s,h=r.height/s;
      const k=Math.min(32,w/2,h/2);
      left.style.clipPath='path(evenodd, "M-100 -100H1500V2500H-100Z M'+(x+k)+' '+y+
        'h'+(w-2*k)+'q'+k+' 0 '+k+' '+k+'v'+(h-2*k)+'q0 '+k+' '+(-k)+' '+k+
        'h'+(2*k-w)+'q'+(-k)+' 0 '+(-k)+' '+(-k)+'v'+(2*k-h)+'q0 '+(-k)+' '+k+' '+(-k)+'Z")';
    }
    player.style.borderRadius=32*box.width/r.width+'px';
    player.style.transform='translate3d('+(r.left-box.left)+'px,'+(r.top-box.top)+'px,0) scale('+(r.width/box.width)+','+(r.height/box.height)+')';
    tracking=requestAnimationFrame(followMusic);
  }
  function parkMusic(){
    cancelAnimationFrame(tracking);tracking=0;musicCard=null;maskedScene=null;player.style.borderRadius='';
    player.classList.remove('musicPreview','behindPane');player.style.transform='';
    player.setAttribute('aria-hidden','true');
  }
  function hideTray(){
    parkMusic();busy=false;tray.style.scrollSnapType='';
    switchKey.hidden=!recents.size;
    tray.hidden=true;tray.scrollLeft=0;tray.replaceChildren();home.inert=false;root.classList.remove('switching');
  }
  function showTray(start){
    hideTray();
    if(!recents.size)return;
    home.inert=true;root.classList.add('switching');tray.hidden=false;
    for(const [id,item] of recents){
      const card=document.createElement('article');
      card.innerHTML='<button class="resume" aria-label="Resume '+esc(names[id])+'"><span>'+esc(names[id])+'</span></button>';
      const resume=card.firstChild;
      const scene=document.createElement('div');scene.className='scene';
      scene.append(item.preview);resume.append(scene);tray.append(card);
      item.preview.scrollTop=item.page==='view'?0:item.offset;
      const inner=item.preview.querySelector('.chat-body,.notes-scroll,.conversation-scroll,.notes-note-list');
      if(inner)inner.scrollTop=item.innerOffset;
      resume.onclick=()=>{
        if(busy)return;
        const r=scene.getBoundingClientRect();
        hideTray();origin=home.querySelector('.p-icons [data-go="'+id+'"],.p-dock [data-go="'+id+'"]');
        resuming=true;go(id);
        if(item.page==='view'&&item.list.length){list=item.list;index=item.index;go('view')}
        else if(item.page!==id&&(projects[item.page]||names[item.page]||item.page==='job'))go(item.page);
        else if(item.detail&&id==='messages')q('[data-message-thread="'+(item.thread||'riz')+'"]')?.click();
        else if(item.detail&&id==='notes')q('[data-note-id][aria-current="true"]')?.click();
        resuming=false;
        const live=body.querySelector('.chat-body,.notes-scroll,.conversation-scroll,.notes-note-list');
        if(live)live.scrollTop=item.innerOffset;
        resetCard();
        if(origin?.matches('.p-icons button,.p-dock button')){masked=origin;masked.classList.add('inFlight')}
        const frames=[{transform:'translateX('+(r.left+r.width/2-root.getBoundingClientRect().left-root.clientWidth/2)+'px) scale(.7)',borderRadius:'48px'},full];
        animate(pane,frames,310);if(id==='spotify')animate(player,frames,310);
      };
      if(id==='spotify'&&player.firstChild){
        scene.classList.add('liveMusic');musicCard=scene;player.inert=true;player.classList.add('musicPreview');
      }
      function dismiss(){
        if(busy||!card.isConnected||card.inert)return;
        busy=true;card.inert=true;pulse();
        const target=card.previousElementSibling||card.nextElementSibling;
        tray.style.scrollSnapType='none';
        const done=()=>{
          if(!card.isConnected)return;
          if(id==='spotify'){parkMusic();player.replaceChildren()}
          recents.delete(id);if(id==='messages')messages=null;
          const neighbors=[...tray.children].filter(n=>n!==card);
          const before=neighbors.map(n=>n.getBoundingClientRect().left);
          card.remove();
          if(!target){hideTray();return}
          tray.scrollLeft+=target.getBoundingClientRect().left+target.offsetWidth/2-tray.getBoundingClientRect().left-tray.clientWidth/2;
          stackCards();
          const shifts=neighbors.map((n,i)=>{
            const dx=before[i]-n.getBoundingClientRect().left;
            return dx&&animate(n,[{transform:'translateX('+dx+'px)'},{transform:'none'}],310);
          });
          Promise.allSettled(shifts.filter(Boolean).map(a=>a.finished)).then(()=>{
            tray.style.scrollSnapType='';busy=false;
          });
        };
        if(reduced.matches)return done();
        const motion=card.animate([{transform:card.style.transform||'none'},
          {transform:'translate3d(0,-102dvh,0) scale(.94)'}],
          {duration:365,easing:'cubic-bezier(.32,.08,.48,.94)',fill:'forwards'});
        motion.onfinish=done;
      }
      resume.onkeydown=e=>{if(e.key==='Delete'||e.key==='Backspace')dismiss()};
      let startY,startX,downAt,axis,initial;
      resume.addEventListener('click',e=>{if(card.dataset.moved&&e.detail)e.stopImmediatePropagation()},true);
      resume.onpointerdown=e=>{if(busy||!e.isPrimary)return;axis='';initial=tray.scrollLeft;startX=e.clientX;delete card.dataset.moved;startY=e.clientY;downAt=performance.now();resume.setPointerCapture(e.pointerId)};
      function restore(){
        startY=null;
        const from=card.style.transform;card.style.transform='';
        if(from)animate(card,[{transform:from},{transform:'none'}],300);
      }
      resume.onpointermove=e=>{
        if(startY==null)return;
        const dy=e.clientY-startY;
        if(!axis){
          const dx=e.clientX-startX;
          if(Math.hypot(dx,dy)<7)return;
          axis=Math.abs(dy)>Math.abs(dx)?'y':'x';
          card.dataset.moved='1';
        }
        if(axis==='x'){
          tray.style.scrollSnapType='none';
          const projected=initial+startX-e.clientX;
          tray.scrollLeft=projected;
          const excess=projected-tray.scrollLeft;
          tray.style.translate=(-Math.sign(excess)*Math.min(36,Math.abs(excess)*.19))+'px 0';
          return;
        }
        card.style.transform='translate3d(0,'+(dy<0?dy:dy*.13)+'px,0)';
      };
      function settleRow(dx){
        const from=tray.style.translate;tray.style.translate='';if(from)animate(tray,[{translate:from},{translate:'0px 0px'}],220);
        const stride=tray.children[1]?.offsetLeft-tray.children[0].offsetLeft;
        tray.style.scrollSnapType='';
        if(!stride)return;
        const step=Math.abs(dx)>tray.clientWidth*.19||(Math.abs(dx)>27&&performance.now()-downAt<245)?Math.sign(dx):0;
        tray.scrollTo({left:(Math.round(initial/stride)+step)*stride,behavior:reduced.matches?'instant':'smooth'});
      }
      resume.onpointercancel=()=>{if(axis==='x')settleRow(0);restore()};
      resume.onpointerup=e=>{
        if(axis==='x'&&startY!=null){settleRow(startX-e.clientX);startY=null;return}
        if(axis==='y'&&startY!=null&&startY-e.clientY>(performance.now()-downAt<270?32:64)){
          startY=null;dismiss();
        }else restore();
      };
    }
    tray.scrollLeft=tray.scrollWidth;
    stackCards();
    if(start?.transform&&!reduced.matches){
      const first=tray.lastElementChild;
      const matrix=new DOMMatrix(start.transform==='none'?undefined:start.transform);
      const r=first.querySelector('.scene').getBoundingClientRect(),box=root.getBoundingClientRect();
      const dy=box.top+box.height/2+matrix.m42-r.top-r.height/2;
      animate(first,[{transform:'translate3d('+matrix.m41+'px,'+dy+'px,0) scale('+(matrix.a/.7)+')'},{transform:'none'}],315);
      for(const n of [...tray.children].slice(0,-1)){
        // Unfold from behind the active window toward the left.
        animate(n,[{transform:'translateX(44%) scale(.90)'},{transform:'none'}],315);
      }
    }else animate(tray,[{opacity:0},{opacity:1}],210);
    if(musicCard)followMusic();
  }
  function stackCards(){
    if(tray.hidden)return;
    const cards=[...tray.children],stride=cards[1]?.offsetLeft-cards[0]?.offsetLeft;
    const center=stride?tray.scrollLeft/stride:0;
    cards.forEach((card,i)=>{
      const d=Math.abs(center-i);
      card.style.zIndex=String(i+1);
      card.firstChild.style.transform=reduced.matches?'none':'scale('+(1-.045*Math.min(2,d))+')';
    });
  }
  tray.onscroll=stackCards;
  tray.onclick=e=>{if(e.target===tray)hideTray()};
  let masked,flightFace;
  function clearArtwork(){
    flightFace?.remove();flightFace=null;
    masked?.classList.remove('inFlight');masked=null;
  }
  function handoff(opening,start,timing){
    const box=root.getBoundingClientRect(),W=box.width,H=box.height;
    const tile=origin?.matches('.p-icons button,.p-dock button')?origin:null;
    const node=tile?.firstElementChild||origin;
    const r=node?.getBoundingClientRect();
    if(!r||!r.width||r.right<=box.left||r.left>=box.right){
      const small={transform:'scale(.8)',opacity:0};
      return opening?[small,full]:[start,small];
    }
    const x=r.left+r.width/2-box.left-W/2,y=r.top+r.height/2-box.top-H/2;
    // Desktop PNGs have a transparent border. Keep the flightFace at its
    // original size and match the moving window to the painted square.
    const size=r.width*(tile&&node.tagName==='IMG'?.82:1);
    const m=new DOMMatrix(!opening&&start.transform!=='none'?start.transform:undefined);
    const radius=opening?0:parseFloat(start.borderRadius)||0;
    const crop=opening?0:parseFloat(start.clipPath.slice(6))||0;
    const frames=[],faces=[];
    if(tile){
      masked=tile;tile.classList.add('inFlight');
      flightFace=node.cloneNode(true);flightFace.classList.add('flightArt');
      flightFace.setAttribute('aria-hidden','true');
      Object.assign(flightFace.style,{width:r.width+'px',height:r.height+'px'});
      root.append(flightFace);
    }
    for(let i=0;i<=24;i++){
      const t=i/24,u=opening?t:1-t;
      const w=size+(W*m.a-size)*u,s=w/W;
      const inset=crop*u+(H-W)*.5*Math.pow(1-u,5);
      const round=radius*u+W*.225*(1-u);
      const dx=x+(m.m41-x)*u;
      const dy=y+(m.m42-y)*u-Math.min(40,H*.045)*4*u*(1-u);
      const pos='translate3d('+dx+'px,'+dy+'px,0)';
      const tilt=opening?0:Math.atan2(m.m23,m.m22)*u;
      const mix=tile?Math.min(1,Math.max(0,(u-.045)/.35)):1;
      frames.push({transform:pos+' perspective(1250px) rotateX('+tilt+'rad) scale('+s+')',
        clipPath:'inset('+inset+'px 0 round '+round+'px)',borderRadius:round+'px',
        opacity:tile?Math.min(1,mix*3):Math.min(1,u*5)});
      faces.push({transform:pos+' scale('+(w/size)+','+((H-inset*2)*s/size)+')',opacity:1-mix});
    }
    if(flightFace)flightFace.animate(faces,{...timing,fill:'both'});
    return frames;
  }
  const full={transform:'translate3d(0,0,0) scale(1)',clipPath:'inset(0px 0 round 0px)',borderRadius:'0px',opacity:1};
  function currentFrame(){
    const style=getComputedStyle(pane);
    return {transform:style.transform,borderRadius:style.borderRadius,clipPath:style.clipPath==='none'?full.clipPath:style.clipPath,opacity:style.opacity};
  }
  function depthEffect(amount){
    if(reduced.matches)return;
    stage.style.filter=amount?'blur('+(amount*8)+'px)':'';
    stage.style.transform=amount?'scale('+(1+amount*.045)+')':'';
  }
  function fly(opening,start){
    if(reduced.matches)return;
    const backdrop={filter:getComputedStyle(stage).filter,transform:getComputedStyle(stage).transform};
    stage.getAnimations().forEach(a=>a.cancel());
    depthEffect(0);
    clearArtwork();
    const duration=opening?365:398-Math.min(88,speed*39);speed=0;
    const sharp={filter:'blur(0px)',transform:'scale(1)'};
    const soft={filter:'blur(8px)',transform:'scale(1.045)'};
    const timing={duration,easing:opening?'cubic-bezier(.24,.65,.24,1)':'cubic-bezier(.26,.58,.32,1)'};

    const frames=opening&&start?[start,full]:handoff(opening,start,timing);
    stage.animate(opening?[start?backdrop:sharp,soft]:[backdrop,sharp],{...timing,fill:opening?'forwards':'none'});
    if(player.classList.contains('playingView')){
      player.style.transform=player.style.borderRadius='';
      player.animate(frames,{...timing,fill:opening?'none':'forwards'});
    }
    return pane.animate(frames,{...timing,fill:opening?'none':'forwards'});
  }
  let peekCard,peekMusic=false;
  function stopPeek(){
    peekCard?.remove();peekCard=null;
    if(peekMusic){parkMusic();peekMusic=false}
  }
  function pullPrevious(progress){
    if(!peekCard){
      const previous=[...recents].reverse().find(([id])=>id!==app);
      if(!previous)return;
      const [id,item]=previous;
      peekCard=document.createElement('div');
      peekCard.className='scene pullPrevious';peekCard.inert=true;
      root.insertBefore(peekCard,pane);
      if(id==='spotify'&&player.firstChild){
        peekMusic=true;musicCard=peekCard;player.inert=true;
        player.classList.add('musicPreview','behindPane');
      }else{
        peekCard.append(item.preview);item.preview.scrollTop=item.offset;
      }
    }
    peekCard.style.transform='translate3d('+(-103+progress*44)+'%,0,0) scale(' +(.91+.09*progress)+')';
    if(peekMusic&&!tracking)followMusic();
  }
  function resetCard(){
    stopPeek();
    root.classList.remove('readyTray');
    player.getAnimations().forEach(a=>a.cancel());
    pane.getAnimations().forEach(a=>a.cancel());
    pane.style.transform=pane.style.borderRadius=pane.style.clipPath=pane.style.opacity='';
    player.style.clipPath=player.style.opacity='';
  }
  function draw(){
    clearTimeout(single);panX=panY=0;zoom=1;
    home.inert=!!page;fitMessages();
    const featured=feature.querySelector('video[loop]');
    if(featured){if(page||locked())featured.pause();else featured.play().catch(()=>{})}
    const start=currentFrame();
    resetCard();
    if(!page){
      tint(false);
      pane.inert=true;
      const end=()=>{if(!page){clearArtwork();player.inert=true;player.getAnimations().forEach(a=>a.cancel());player.classList.remove('playingView');player.style.transform=player.style.borderRadius='';pane.hidden=true;body.replaceChildren();pane.getAnimations().forEach(a=>a.cancel())}};
      body.querySelectorAll('video').forEach(v=>v.pause());
      if(showAfter){
        showAfter=false;stage.getAnimations().forEach(a=>a.cancel());depthEffect(0);end();showTray(start);return;
      }
      returningCard=app;const anim=fly(false,start);
      if(anim)anim.onfinish=end;else end();
      return;
    }
    if(!tray.hidden){hideTray();home.inert=true;}
    pane.inert=false;pane.hidden=false;
    pane.dataset.page=page;
    tint(true);
    pane.classList.remove('detail','immersive');
    player.classList.toggle('playingView',page==='spotify');
    player.inert=page!=='spotify';player.setAttribute('aria-hidden',String(player.inert));
    body.hidden=page==='spotify';
    if(page==='spotify'){
      body.replaceChildren();
      if(!player.firstChild){
        const template=document.createElement('template');
        template.innerHTML=content();
        const frame=template.content.querySelector('iframe');
        frame.loading='eager';frame.style.opacity='0';
        frame.addEventListener('load',()=>{frame.style.opacity='1'},{once:true});
        player.append(template.content);
      }
    }else if(page==='messages'&&messages)body.replaceChildren(messages);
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
      const movie=body.querySelector('.p-view video');
      if(movie){movie.muted=true;movie.play().catch(()=>{});}
      for(const i of [index-1,index+1])if(list[i]&&list[i].type!=='video'&&!navigator.connection?.saveData)new Image().src=list[i].src;
      const strip=q('.p-strip'),selected=strip.querySelector('[aria-current=true]');
      if(selected)strip.scrollLeft=selected.offsetLeft-(strip.clientWidth-selected.clientWidth)/2;
    }
    body.scrollTop=page==='view'?0:offset;
  }
  function go(id){
    if(id==='parker'||id==='tiktok')return external(id==='parker'?'https://heyparker.ai/':'https://www.tiktok.com/@riz.com');
    const interrupted=!page&&!pane.hidden&&returningCard===id?currentFrame():null;
    if(!page)app=id==='view'?'photos':id;
    history.replaceState({page,depth,offset:body.scrollTop,filter},'');
    if(page)positions.set(page,body.scrollTop);
    page=id;depth++;offset=positions.get(page)||0;
    if(id==='photos'){filter='all';offset=0;}
    const previous=recents.get(id);
    if(depth===1&&previous?.page===id){offset=previous.offset;filter=previous.filter;}
    history.pushState({page,depth,offset,filter,index},'');
    draw();
    if(depth===1&&!resuming)fly(true,interrupted);
    else if(resuming)return;
    else if(id==='view')animate(q('.p-view'),[small(photoRect),{transform:'none',opacity:1}]);
    else animate(body,[{transform:'translateX(45%)',opacity:0},{transform:'none',opacity:1}]);
  }
  history.replaceState({page,depth,offset,filter},'');
  window.addEventListener('popstate',e=>{
    if(locked())return;
    const returning=leaving;leaving=false;drag=null;fingers.clear();
    const old=page;
    if(old==='spotify'&&!returning&&!e.state?.page)remember();
    const entry=e.state||{};
    page=entry.page||'';depth=entry.depth||0;offset=entry.offset||0;filter=entry.filter||'all';
    if(page==='view'){
      index=Math.min(entry.index||0,list.length-1);
      if(index<0){page='photos';index=0;}
    }
    if(relock&&!page){
      relock=false;sessionStorage.removeItem('pocket-open');
      feature.querySelector('video')?.pause();
      resetCard();clearArtwork();stage.getAnimations().forEach(a=>a.cancel());depthEffect(0);
      pane.hidden=true;pane.inert=true;body.replaceChildren();tint(false);
      tick();dateLabel();queueAfterUnlock=false;disposeGlass=null;
      mountLock();
      const paneLock=lock;
      paneLock.focus({preventScroll:true});
      requestAnimationFrame(async()=>{
        if(!paneLock.isConnected)return;
        await paneLock.parentElement.waitForRest();
        if(!paneLock.isConnected)return;
        try{disposeGlass=makePane(paneLock)}catch{paneLock.classList.remove('reeded')}
        paneLock.classList.add('ready');
      });
      return;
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
    const w=old.clientWidth,h=old.clientHeight,immersive=pane.classList.contains('immersive');
    index=(index+delta+list.length)%list.length;
    history.replaceState({...history.state,index},'');draw();
    pane.classList.toggle('immersive',immersive);old.style.height=h+'px';
    const shift=Math.sign(delta)*(w+8);
    old.classList.add('outgoing');body.append(old);
    const slide=animate(old,[{transform:previous||'none'},{transform:'translateX('+(-shift)+'px)'}],255);
    if(slide)slide.onfinish=()=>old.remove();else old.remove();
    animate(q('.p-view'),[{transform:'translateX('+shift+'px) '+previous},{transform:'none'}],255);
  }
  root.addEventListener('click',e=>{
    const b=e.target.closest('button,[data-external]');
    if(!b||tray.contains(b)||b===switchKey||b===lock)return;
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
    if(d.profile!=null){profile=Number(d.profile);draw();return}
    if(d.external)return external(d.external);
    if(d.go||d.app)return go(d.go||d.app);
    if('relock' in d){relock=true;closeApp();return}
    if('reset' in d){layout([...tilesById.keys()]);localStorage.removeItem('pocketOrder');pulse();b.animate?.([{opacity:.4},{opacity:1}],260);return}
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
    let catchFrame;
    const view=e.target.closest('.p-view'),sheet=e.target.closest('summary');
    const mode=e.target.id==='grab'?'home':sheet?'sheet':view?'media':e.clientX-root.getBoundingClientRect().left<30?'back':'';
    if(view&&e.target.tagName==='VIDEO'&&view.getBoundingClientRect().bottom-e.clientY<65)return;
    if(!mode||e.target.closest('input,textarea,[contenteditable=true]'))return;
    if(leaving||drag?.mode==='home')return;
    if(mode==='media'&&e.target.tagName!=='VIDEO')pane.setPointerCapture(e.pointerId);
    if(mode==='home'){
      ignoreTap=false;
      e.target.setPointerCapture(e.pointerId);
      if(pane.getAnimations().length&&!reduced.matches){
        catchFrame=currentFrame();flightFace?.remove();flightFace=null;
        for(const el of page==='spotify'?[pane,player]:[pane]){
          el.getAnimations().forEach(a=>a.cancel());Object.assign(el.style,catchFrame);
        }
      }
      stage.getAnimations().forEach(a=>a.cancel());depthEffect(1);
    }
    fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(fingers.size===2&&q('.p-view img')&&drag){
      drag.pinch=distance()/zoom;clearTimeout(single);return;
    }
    drag={mode,catchFrame,x:e.clientX,y:e.clientY,time:performance.now(),el:sheet?.parentElement||view||pane,px:panX,py:panY};
  });
  pane.addEventListener('pointermove',e=>{
    if(!drag||!fingers.has(e.pointerId))return;
    fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    const d=drag,x=e.clientX-d.x,y=e.clientY-d.y;
    if(d.mode==='home'){
      if(Math.abs(y)<5&&!d.axis)return;
      d.axis='y';ignoreTap=true;
      const now=performance.now(),lift=Math.max(0,-y);
      const instant=((d.lastY??d.y)-e.clientY)/Math.max(8,now-(d.lastTime??d.time));
      d.speed=d.speed==null?instant:d.speed*.38+instant*.62;
      d.lastTime=now;d.lastY=e.clientY;
      const p=1-Math.exp(-lift/202);
      const h=pane.clientHeight;
      d.peek=lift>h*.075&&lift<h*.195;
      root.classList.toggle('readyTray',d.peek);
      depthEffect(Math.min(1,Math.max(.18,1-(lift/h-.16)*2.6)));
      if(!reduced.matches){
        const reveal=Math.max(0,Math.min(1,(lift/h-.025)/.12,(.29-lift/h)/.095));
        if(reveal)pullPrevious(reveal);else stopPeek();
        const a=d.catchFrame;
        const blend=a?Math.max(0,1-Math.abs(y)/135):0;
        const matrix=a?new DOMMatrix(a.transform==='none'?undefined:a.transform):new DOMMatrix();
        const scale=(1-.47*p)*(1+(matrix.a-1)*blend);
        const tx=x*.58+matrix.m41*blend+Math.min(29,lift*.2)*Math.min(1,Math.max(0,(h*.31-lift)/(h*.12))),ty=-Math.min(140,lift*.46)+matrix.m42*blend;
        pane.style.transform='translate3d('+tx+'px,'+ty+'px,0) perspective(1250px) rotateX('+(-5*p)+'deg) scale('+scale+')';
        pane.style.borderRadius=Math.max((parseFloat(a?.borderRadius)||0)*blend,Math.min(60,Math.sqrt(lift)*6))+'px';
        if(a){
          const inset=parseFloat(a.clipPath.slice(6))||0;
          pane.style.clipPath='inset('+(inset*blend)+'px 0 round '+pane.style.borderRadius+')';
          pane.style.opacity=1-(1-Number(a.opacity))*blend;
        }
        if(page==='spotify')for(const prop of ['transform','borderRadius','clipPath','opacity'])player.style[prop]=pane.style[prop];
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
      if(!d.axis&&!d.catchFrame){depthEffect(0);return}
      const velocity=performance.now()-d.lastTime<90?d.speed:0;
      const commit=e.type==='pointerup'&&velocity>-.4&&(-y>Math.min(64,pane.clientHeight*.085)||(-y>22&&velocity>.52));
      root.classList.remove('readyTray');
      if(commit&&d.peek&&velocity<1.55){showAfter=true;return closeApp()}
      if(commit){pulse();speed=Math.max(0,velocity);return closeApp()}
      depthEffect(0);
      const frame=currentFrame();
      resetCard();
      if(page==='spotify'){player.style.transform=player.style.borderRadius='';animate(player,[frame,full],260)}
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
    if(window.pocketSDK)await Promise.race([window.pocketSDK,new Promise(done=>setTimeout(done,7000))]);
    await discoverMediaLibrary();
    loading=false;
    picks=(CONTENT.desktopPhotos||[]).filter(m=>m.src);
    if(!picks.length)picks=photosForCollection('all').filter(m=>m.src);
    if(locked()){
      const item=picks[0];
      queueAfterUnlock=true;
      if(item){
        // The widget opens the selected media even when no poster is available.
        shown=item;
        feature.setAttribute('aria-label','Open '+item.displayName);
        preparePoster(item);
      }
      else posterDone();
    }else if(picks.length)rotate();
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
  async function preparePoster(item){
    let url=item.poster||(item.type!=='video'&&item.src);
    if(!url){
      // Read one paused video frame for media without a separate thumbnail.
      const v=document.createElement('video');
      v.crossOrigin='anonymous';v.muted=true;v.playsInline=true;v.preload='auto';
      try{
        await new Promise((resolve,reject)=>{
          const timer=setTimeout(reject,1200);
          v.onseeked=()=>{clearTimeout(timer);resolve()};
          v.onerror=()=>{clearTimeout(timer);reject()};
          v.onloadedmetadata=()=>{v.currentTime=.1};
          v.src=item.src;
        });
        if(frozen||!locked())return;
        const c=document.createElement('canvas');c.width=c.height=480;
        const side=Math.min(v.videoWidth,v.videoHeight);
        c.getContext('2d').drawImage(v,(v.videoWidth-side)/2,(v.videoHeight-side)/2,side,side,0,0,480,480);
        url=c.toDataURL('image/jpeg',.9);
      }catch{posterDone();return}
      finally{v.removeAttribute('src');v.load()}
    }
    const still=new Image();still.crossOrigin='anonymous';still.alt='';still.src=url;
    try{
      await still.decode();
      try{localStorage.setItem('pocketStill',JSON.stringify({url,video:item.type==='video',at:Date.now()}))}catch{}
      if(!locked()||frozen)return;
      feature.replaceChildren(still);
      feature.classList.toggle('clip',item.type==='video');
      shown=item;

    }catch{}finally{posterDone()}
  }
  async function reveal(){
    document.querySelector('#firstPaint')?.remove();
    delete document.documentElement.dataset.boot;
    if(!locked())return;
    let cache;
    try{cache=JSON.parse(localStorage.getItem('pocketStill'))}catch{}
    if(cache?.url&&Date.now()-cache.at<86400000&&(cache.url.startsWith(window.RIZVISIONS_SUPABASE?.url+'/')||cache.url.startsWith('data:image/jpeg;base64,'))){
      const img=new Image();img.crossOrigin='anonymous';img.alt='';img.src=cache.url;
      img.decode().then(()=>{
        if(!locked()||frozen||feature.children.length)return;
        feature.replaceChildren(img);feature.classList.toggle('clip',cache.video);
        posterDone();
      }).catch(()=>{});
    }
    const timeout=ms=>new Promise(done=>setTimeout(done,ms));
    await Promise.race([Promise.all([decoded,posterReady]),timeout(850)]);
    if(!locked()||frozen)return;
    frozen=true;
    const surface=lock.parentElement;
    await surface.waitForRest();
    if(!lock.isConnected)return;
    try{disposeGlass=makePane(lock)}catch{lock.classList.remove('reeded')}
    requestAnimationFrame(()=>requestAnimationFrame(()=>lock.classList.add('ready')));
  }
  reveal();
  loadMedia();
  if('serviceWorker' in navigator && (navigator.standalone||matchMedia('(display-mode: standalone)').matches)){
    navigator.serviceWorker.register('./phone-worker.js').catch(()=>{});
  }
};
