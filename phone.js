window.startPocket = function ({CONTENT, state, setWallpaper, discoverMediaLibrary, photosForCollection,
  projectDefinitions:projects, DOCK_CATALOG:icons, renderNotes, wireNotesApp, renderMessages, wireMessages,
  renderInstagram, renderSpotify, renderSafari, escapeHtml:esc}) {
  document.body.className='pocket-mode';
  const root=document.querySelector('#os');
  root.classList.add('pocket');
  root.innerHTML=`<main id="launcher"><div class="p-stack">
    <button class="p-clock" data-go="calendar"><span>Chicago</span><strong></strong><small></small></button>
    <div class="p-icons"></div></div>
    <img class="p-sign" alt="" src="assets/brand/rizvisions-wordmark-black.png">
    <nav class="p-dock" aria-label="Dock"></nav></main>
    <section id="pane" hidden><header><button id="p-back"></button><strong></strong><button id="p-home" aria-label="Home"><svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path d="M3 11 12 3l9 8v10h-6v-7H9v7H3Z" stroke-linejoin="round"/></svg></button></header><div class="window-body"></div></section>`;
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
    q('.p-clock strong').textContent=fmt({hour:'numeric',minute:'2-digit'});
    q('.p-clock small').textContent=fmt({weekday:'long',month:'long',day:'numeric'});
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
    if(!list.length)return CONTENT.mediaLoading?'<p>Loading…</p>':CONTENT.mediaError?'<p>Couldn’t load media.</p><button class="p-action" data-retry>Try again</button>':'<p>No items yet.</p>';
    return '<div class="p-tiles">'+list.map((m,i)=>'<button data-pic="'+i+'" aria-label="'+esc(m.displayName)+'">'+(m.type==='video'&&!m.poster?'<video muted playsinline preload="metadata" src="'+esc(m.src)+'#t=0.1"></video>':'<img loading="lazy" alt="" src="'+esc(m.poster||m.src)+'">')+(m.type==='video'?'<span>▶</span>':'')+'</button>').join('')+'</div>';
  }
  function gallery(){
    const m=list[index];
    return '<div class="p-view">'+(m.type==='video'?'<video playsinline controls src="'+esc(m.src)+'"></video>':'<img src="'+esc(m.src)+'" alt="'+esc(m.alt)+'">')+'</div><div class="p-month"><button aria-label="Previous" data-step="-1">‹</button><b>'+ (index+1)+' / '+list.length+'</b><button aria-label="Next" data-step="1">›</button></div><div class="p-strip">'+list.map((n,i)=>'<button data-pic="'+i+'" aria-label="Item '+(i+1)+'" aria-current="'+(i===index)+'">'+(n.poster||n.type!=='video'?'<img alt="" src="'+esc(n.poster||n.src)+'">':'▶')+'</button>').join('')+'</div><details><summary>'+esc(m.displayName)+'</summary>'+[m.caption,m.date,m.cameraModel,m.lensModel,m.width&&m.height?m.width+' × '+m.height:''].filter(Boolean).map(v=>'<p>'+esc(v)+'</p>').join('')+'</details>';
  }
  const archive=[
    ['photos/chicago-skyline','Chicago skyline'],['photos/chicago-river-bw','Chicago River'],
    ['photos/hasselblad','Hasselblad'],['photos/camera-bw','Camera']
  ].map(([path,displayName])=>({src:'assets/'+path+'.jpg',displayName,alt:displayName,type:'image'}));
  function content(){
    if(projects[page]&&page!=='parker'||page==='job'){
      const id=page==='job'?'parker':page,p=projects[id];
      return title(p.title)+'<p>'+esc(p.description)+'</p>'+p.facts.map(x=>'<div class="p-fact">'+esc(x)+'</div>').join('')+(id==='parker'?row('parker','Visit Parker'):'')+(CONTENT.projectMedia[id]?.length?tiles(CONTENT.projectMedia[id]):'');
    }
    switch(page){
      case 'about':return '<img class="p-eye" src="'+icons.about.icon+'" alt="">'+title('Riz Zaheer')+'<p>I live in Chicago, work at Parker, and take my camera everywhere. I’ve been making things under the name Rizvisions since middle school.</p>'+row('work','Selected Work')+row('photos','Photos')+row('messages','Message Riz');
      case 'work':return title('Selected Work')+Object.entries(projects).map(([id,p])=>row(id==='parker'?'job':id,p.title,p.eyebrow)).join('');
      case 'settings':return title('Wallpaper')+'<div class="p-themes">'+Object.entries(themes).map(([id,[name,color]])=>'<button data-color="'+id+'" aria-pressed="'+(state.wallpaper===id)+'"><span style="background-color:'+color+'"></span>'+name+'</button>').join('')+'</div>';
      case 'calendar':return calendar();
      case 'notes':return renderNotes();
      case 'messages':return renderMessages();
      case 'instagram':return renderInstagram();
      case 'spotify':return renderSpotify() + '<a href="https://open.spotify.com/playlist/76WzEHradeFZfSUMLsxH7I" target="_blank" rel="noopener">Open in Spotify ↗</a>';
      case 'safari':return renderSafari();
      case 'photos':
        if(CONTENT.mediaError)return title('Photo Archive')+tiles(archive)+'<button data-retry class="p-action">Retry live library</button>';
        return title('Photos')+'<div class="p-filters">'+['all','photos','videos'].map((f,i)=>'<button aria-pressed="'+(filter===f)+'" data-filter="'+f+'">'+['All Photos','Photos','Videos'][i]+'</button>').join('')+'</div>'+tiles(photosForCollection(filter));
      case 'view':return gallery();
    }
  }
  function draw(){
    home.hidden=!!page;pane.hidden=!page;
    pane.dataset.page=page;
    pane.classList.remove('detail');
    body.innerHTML=page?content():'';
    if(!page)return;
    q('#p-back').textContent=depth>1?'‹ Back':'‹ Home';
    q('#p-home').hidden=depth<2;
    q('#pane header strong').textContent=names[page]|| (page==='view'?'Viewer':'Selected Work');
    if(page==='notes')wireNotesApp(pane);
    if(page==='messages')wireMessages(pane);
    if(page==='view')q('[aria-current=true]')?.scrollIntoView({block:'nearest',inline:'center'});
    body.scrollTop=page==='view'?0:offset;
  }
  function go(id){
    if(id==='parker'||id==='tiktok')return external(id==='parker'?'https://heyparker.ai/':'https://www.tiktok.com/@riz.com');
    history.replaceState({page,depth,offset:body.scrollTop,filter},'');
    page=id;depth++;offset=0;
    if(id==='photos')filter='all';
    history.pushState({page,depth,offset,filter,index},'');
    draw();
  }
  history.replaceState({page,depth,offset,filter},'');
  window.addEventListener('popstate',e=>{
    const entry=e.state||{};
    page=entry.page||'';depth=entry.depth||0;offset=entry.offset||0;filter=entry.filter||'all';
    if(page==='view'){
      index=Math.min(entry.index||0,list.length-1);
      if(index<0){page='photos';index=0;}
    }
    draw();
    if(entry.detail){
      if(page==='notes'){pane.classList.add('detail');}
      else q('[data-message-thread="'+(entry.thread||'riz')+'"]')?.click();
    }
  });
  function step(delta){
    index=(index+delta+list.length)%list.length;
    history.replaceState({...history.state,index},'');draw();
  }
  root.addEventListener('click',e=>{
    const b=e.target.closest('button,[data-external]');
    if(!b)return;
    const d=b.dataset;
    if(b.id==='p-home')return history.go(-depth);
    if(b.id==='p-back')return history.back();
    if(d.external)return external(d.external);
    if(d.go||d.app)return go(d.go||d.app);
    if(d.color)return theme(d.color);
    if(d.month!=null){month=+d.month?new Date(month.getFullYear(),month.getMonth()+Number(d.month),1):new Date();draw();}
    if(d.pic!=null){if(page==='view')return step(Number(d.pic)-index);index=Number(d.pic);go('view');}
    if(d.step)return step(Number(d.step));
    if(d.filter){filter=d.filter;offset=0;draw();}
    if('retry' in d)loadMedia();
  });
  root.addEventListener('click',e=>{
    const b=e.target.closest('[data-note-id],[data-notes-new],[data-message-thread],[data-message-compose]');
    if(!b)return;
    pane.classList.add('detail');q('#p-back').textContent='‹ '+names[page];
    q('#p-home').hidden=false;
    if(!history.state.detail){
      depth++;history.pushState({page,depth,detail:true,thread:b.dataset.messageThread},'');
    }
  },true);
  let start;
  root.addEventListener('pointerdown',e=>{start=e.target.closest('.p-view')?[e.clientX,e.clientY]:null;});
  root.addEventListener('pointerup',e=>{
    if(!start||page!=='view')return;
    const dx=e.clientX-start[0],dy=e.clientY-start[1];start=null;
    if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy))step(dx<0?1:-1);
  });
  document.addEventListener('keydown',e=>{
    if(page&&e.key==='Escape')history.back();
    if(page==='view'&&['ArrowLeft','ArrowRight'].includes(e.key))step(e.key==='ArrowLeft'?-1:1);
  });
  async function loadMedia(){
    CONTENT.mediaError=false;CONTENT.mediaLoading=true;
    if(page==='photos')draw();
    await discoverMediaLibrary();
    if(page==='photos'||page==='job'||projects[page])draw();
    const shot=CONTENT.desktopPhotos.find(m=>m.type!=='video' && /chicago/i.test(m.displayName));
    if(shot)q('.p-clock').style.backgroundImage='url('+JSON.stringify(shot.src)+')';
  }
  root.addEventListener('error',event=>{
    const tile=event.target.closest('.p-tiles button');
    if(tile)event.target.replaceWith(event.target.tagName==='VIDEO'?'Video':'Unavailable');
    if(event.target.closest('.p-view'))event.target.replaceWith('Media unavailable');
  },true);
  loadMedia();
};