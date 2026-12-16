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
 const probe=document.createElement('div');probe.id='probe';probe.hidden=true;os.append(probe);
 const modeTips={control:'Rebuilt snapshot. Toggle the badge or moving color to see what’s missing.',native:'Live blur. Watch the red badge above Messages as you toggle it.',svg:'Live directional blur. If edges stay sharp, this browser skipped the SVG filter.',hybrid:'Live blur with soft vertical ridges. Drag upward to compare with the desktop.'};
 function update(){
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
