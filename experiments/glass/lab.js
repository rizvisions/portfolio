(()=>{
 const q=s=>document.querySelector(s),panel=q('#study'),os=q('#os'),lock=q('#focusIntro'),sheet=q('.desk-sheet');
 const stripe=document.createElement('canvas');stripe.width=13;stripe.height=1;
 const ctx=stripe.getContext('2d');
 for(let x=0;x<13;x++){
   const a=2*Math.PI*(x+.5)/13;
   ctx.fillStyle='rgb('+Math.round(128-119*(Math.sin(a)-.18*Math.sin(2*a)))+','+Math.round(128+27*Math.cos(a))+',128)';
   ctx.fillRect(x,0,1,1);
 }
 q('#grooves').setAttribute('href',stripe.toDataURL());
 const probe=document.createElement('div');probe.className='colorProbe';probe.hidden=true;os.append(probe);
 const modeTips={control:'Snapshot. The badge and moving color are missing here. Switch to 2–4 to see them.',native:'Live blur. Watch the red badge above Messages as you toggle it.',svg:'Live fluted glass. Try Moving color, then drag up slowly to reveal the sharp square.',hybrid:'A synced desktop copy with soft ridges. Try the unread badge and moving color.'};
 // A separate fallback for engines without composited backdrop filters.
 // Mirror the rendered layout once per lock. Keep badge, probe and theme in sync.
 const optic=q('.optic');
 let copy;
 function syncMirror(){
   if(lock.hidden||document.body.dataset.optic==='control'||(!fallback&&document.body.dataset.optic!=='hybrid')){
     optic.replaceChildren();copy=null;return;
   }
   if(!copy){
     copy=os.cloneNode(true);
     copy.inert=true;
     copy.removeAttribute('id');
     copy.querySelector('#desktopTikTok')?.classList.add('copyTikTok');
     copy.querySelectorAll('script,iframe,audio,video').forEach(el=>el.remove());
     copy.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
     const holder=document.createElement('div');holder.className='mirror';
     holder.append(copy);optic.replaceChildren(holder);
   }
   copy.dataset.wallpaper=os.dataset.wallpaper;
   copy.classList.toggle('noBadges',os.classList.contains('noBadges'));
   const twin=copy.querySelector('.colorProbe');
   twin.hidden=probe.hidden;
   if(!probe.hidden){
     const original=probe.getAnimations()[0],other=twin.getAnimations()[0];
     if(original&&other)other.currentTime=original.currentTime;
   }
 }
 const fallback=!/Chrome|Chromium/.test(navigator.userAgent)||!CSS.supports('backdrop-filter','url(#satin-field)');
 if(fallback){
    document.body.dataset.copy='';
    modeTips.native=modeTips.svg='Using a blurred copy here. Open in desktop Chrome for direct filtering.';
    q('[data-mode=native]').lastChild.data='Blur (copy)';
    q('[data-mode=svg]').lastChild.data='Ridges (copy)';
 }else document.body.dataset.optic='svg';
 function update(){
   syncMirror();
   q('[data-op=move]').setAttribute('aria-pressed',String(!probe.hidden));
   q('[data-op=badge]').setAttribute('aria-pressed',String(!os.classList.contains('noBadges')));
   const mode=document.body.dataset.optic;
   for(const b of panel.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',b.dataset.mode===mode);
   for(const b of panel.querySelectorAll('[data-wall]'))b.setAttribute('aria-pressed',b.dataset.wall===os.dataset.wallpaper);
   q('[data-op=peek]').firstChild.data=lock.hidden?'Lock desktop':'Show desktop';
   q('#study p').textContent=lock.hidden?'Move an icon or open Notes. Lock again to test the new layout.':modeTips[mode];
 }
 function replay(){
   if(lock.hidden)return labDesktop.playFocusIntro(true);
   sheet.replay?.();
 }
 function wallpaperChanged(){
   sheet.style.setProperty('--desk-wall',getComputedStyle(os).getPropertyValue('--wall-base'));
   if(!lock.hidden&&document.body.dataset.optic==='control')sheet.refreshControl?.();
   update();
 }
 new MutationObserver(wallpaperChanged).observe(os,{attributes:true,attributeFilter:['data-wallpaper']});
 panel.onclick=e=>{
   const btn=e.target.closest('button');if(!btn)return;
   e.stopPropagation();
   const {mode,wall,op}=btn.dataset;
   if(mode){
     document.body.dataset.optic=mode;
     if(lock.hidden)labDesktop.playFocusIntro(true);
     else if(mode==='control')sheet.refreshControl();
   }
   if(wall){
     labDesktop.setWallpaper(wall,false);

   }
   if(op==='fold'){const folded=panel.classList.toggle('fold');btn.textContent=folded?'+':'−';btn.title=folded?'Expand controls':'Collapse controls'}
   if(op==='move'){probe.hidden=!probe.hidden;btn.lastElementChild.textContent=probe.hidden?'OFF':'ON'}
   if(op==='badge')btn.lastElementChild.textContent=os.classList.toggle('noBadges')?'OFF':'ON';
   if(op==='entry')replay();
   if(op==='peek'){if(lock.hidden)labDesktop.playFocusIntro(true);else lock.click()}
   update();
 };
 window.addEventListener('keydown',e=>{
   if(e.repeat||e.target.closest('input,textarea,[contenteditable]')||e.ctrlKey||e.altKey||e.metaKey)return;
   if(/^[1-4]$/.test(e.key))panel.querySelectorAll('[data-mode]')[+e.key-1].click();
   if(e.key==='5')q('[data-op=peek]').click();
   if(e.key.toLowerCase()==='h')panel.hidden=!panel.hidden;
 });
 new MutationObserver(update).observe(lock,{attributes:true,attributeFilter:['hidden']});
 update();
})();
