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
 const modeTips={control:'Rebuilt snapshot. Toggle the badge or moving color to see what’s missing.',native:'Live blur. Watch the red badge above Messages as you toggle it.',svg:'Live directional blur. If edges stay sharp, this browser skipped the SVG filter.',hybrid:'A synced desktop copy with soft ridges. Try the unread badge and moving color.'};
 // A separate fallback for engines without composited backdrop filters.
 // Mirror the rendered layout once per lock. Keep badge, probe and theme in sync.
 const optic=q('.optic');
 let copy;
 function syncMirror(){
   if(lock.hidden||document.body.dataset.optic!=='hybrid'){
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
 if(/AppleWebKit/.test(navigator.userAgent)&&!/Chrome|Chromium/.test(navigator.userAgent)){
    modeTips.native=modeTips.svg='If the desktop stays sharp here, use 4 for the filtered copy or try Chrome.';
 }else document.body.dataset.optic='svg';
 function update(){
   syncMirror();
   const mode=document.body.dataset.optic;
   for(const b of panel.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',b.dataset.mode===mode);
   for(const b of panel.querySelectorAll('[data-wall]'))b.setAttribute('aria-pressed',b.dataset.wall===os.dataset.wallpaper);
   q('[data-op=peek]').firstChild.data=lock.hidden?'Lock desktop':'Show desktop';
   q('#study p').textContent=lock.hidden?'Move an icon or open Notes. Lock again to test the new layout.':modeTips[mode];
 }
 function replay(){
   if(lock.hidden)return labDesktop.playFocusIntro(true);
   if(sheet.waking)return;
   lock.click();
   const observer=new MutationObserver(()=>{if(lock.hidden){observer.disconnect();labDesktop.playFocusIntro(true)}});
   observer.observe(lock,{attributes:true,attributeFilter:['hidden']});
 }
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
     sheet.style.setProperty('--desk-wall',getComputedStyle(os).getPropertyValue('--wall-base'));
     if(!lock.hidden&&document.body.dataset.optic==='control')sheet.refreshControl();
   }
   if(op==='fold')btn.textContent=panel.classList.toggle('fold')?'+':'−';
   if(op==='move'){probe.hidden=!probe.hidden;btn.lastElementChild.textContent=probe.hidden?'OFF':'ON'}
   if(op==='badge')btn.lastElementChild.textContent=os.classList.toggle('noBadges')?'OFF':'ON';
   if(op==='entry')replay();
   if(op==='peek'){if(lock.hidden)labDesktop.playFocusIntro(true);else lock.click()}
   update();
 };
 window.addEventListener('keydown',e=>{
   if(e.target.closest('input,textarea,[contenteditable]')||e.ctrlKey||e.altKey||e.metaKey)return;
   if(/^[1-4]$/.test(e.key))panel.querySelectorAll('[data-mode]')[+e.key-1].click();
   if(e.key==='5')q('[data-op=peek]').click();
   if(e.key.toLowerCase()==='h')panel.hidden=!panel.hidden;
 });
 new MutationObserver(update).observe(lock,{attributes:true,attributeFilter:['hidden']});
 update();
})();
