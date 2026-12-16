(()=>{
 const q=s=>document.querySelector(s),panel=q('#study'),os=q('#os'),lock=q('#focusIntro'),sheet=q('.desk-sheet');
 // Reproduce the sampling grid used by capture() and renderSatin(). The
 // original works in a 900k-pixel canvas, then scales the film to the window.
 // Only the lighting and displacement maps are static. The scene stays live.
 function calibrate(){
   const factor=Math.min(1,Math.sqrt(900000/(innerWidth*innerHeight)));
   const w=Math.max(1,Math.round(innerWidth*factor)),h=128;
   const scale=innerWidth/w,ribs=Math.max(1,Math.round(w/13));
   // Three box passes have variance sum(radius*(radius+1)/3).
   q('#spread').setAttribute('stdDeviation',[Math.sqrt(10)*scale,Math.sqrt(884/3)*scale].join(' '));
   q('#bend').setAttribute('scale',6*scale);
   const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
   const ctx=canvas.getContext('2d'),field=ctx.createImageData(w,h),shine=ctx.createImageData(w,h);
   for(let x=0;x<w;x++){
     const a=2*Math.PI*(x+.5)*ribs/w;
     const dx=-2.8*(Math.sin(a)-.18*Math.sin(2*a)),dy=.65*Math.cos(a);
     const light=((1+Math.cos(a-.8))/2)**6,dark=((1+Math.cos(a+1))/2)**3;
     for(let y=0;y<h;y++){
       const v=(y+.5)/h,k=Math.min(1,v*14,(1-v)*13)*(1-.38*v),i=4*(y*w+x);
       field.data[i]=127.5+42.5*dx*k;field.data[i+1]=127.5+42.5*dy*k;field.data[i+3]=255;
       shine.data[i]=shine.data[i+1]=shine.data[i+2]=light>dark?255:0;
       shine.data[i+3]=Math.abs(58*light-30*dark)*k;
     }
   }
   for(const [id,map] of [['#grooves',field],['#shine',shine]]){
     ctx.putImageData(map,0,0);q(id).setAttribute('href',canvas.toDataURL());
   }
 }
 calibrate();
 let resizeTimer;
 window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(calibrate,120)});
 const probe=document.createElement('div');probe.className='colorProbe';probe.hidden=true;os.append(probe);
 const modeTips={control:'Original snapshot. Press 3 to see the badge and moving color through the glass.',svg:'Live desktop. Press 1 to compare the same layout with the original Satin.'};
 // A separate fallback for engines without composited backdrop filters.
 // Mirror the rendered layout once per lock. Keep badge, probe and theme in sync.
 const optic=q('.optic');
 let copy;
 function syncMirror(){
   if(lock.hidden||document.body.dataset.optic==='control'||!fallback){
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
    modeTips.svg='Satin on a desktop copy. Open in desktop Chrome for live filtering.';
    q('[data-mode=svg]').lastChild.data='Satin (copy)';
 }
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
   if(e.key==='1'||e.key==='3')q(e.key==='1'?'[data-mode=control]':'[data-mode=svg]').click();
   if(e.key==='5')q('[data-op=peek]').click();
   if(e.key.toLowerCase()==='h')panel.hidden=!panel.hidden;
 });
 new MutationObserver(update).observe(lock,{attributes:true,attributeFilter:['hidden']});
 update();
})();
