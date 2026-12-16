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
 // Use the site's own placement and media mapping, without loading a third-party SDK in a local file.
 window.supabase={createClient(url,key){
   return {
     from(table){
       const params=new URLSearchParams();
       return {
         select(cols){params.set('select',cols);return this},
         eq(k,v){params.set(k,'eq.'+v);return this},
         async order(k,opts){
           params.set('order',k+(opts.ascending?'.asc':'.desc'));
           const r=await fetch(url+'/rest/v1/'+table+'?'+params,{headers:{apikey:key},signal:AbortSignal.timeout(18000)});
           if(!r.ok)throw Error('Media request failed '+r.status);
           return {data:await r.json()};
         }
       };
     },
     storage:{from:bucket=>({getPublicUrl:path=>({data:{publicUrl:url+'/storage/v1/object/public/'+bucket+'/'+path.split('/').map(encodeURIComponent).join('/')}})})}
   };
 }};
 const status=q('#mediaStatus');
 function mediaStatus(){
   const c=window.RIZVISIONS_CONTENT;
   const broken=[...os.querySelectorAll('.photo-paper img')].some(i=>i.complete&&!i.naturalWidth);
   status.hidden=!c.mediaLoading&&!c.mediaError&&!broken&&!!c.desktopPhotos.length;
   status.disabled=c.mediaLoading;
   status.textContent=c.mediaLoading?'Loading desktop media…':broken?'Some images unavailable · Retry':c.mediaError?'Media unavailable · Retry':'No desktop placements · Retry';
 }
 window.addEventListener('published',mediaStatus);
 for(const event of ['load','error'])os.addEventListener(event,e=>{if(e.target.closest?.('.photo-paper'))mediaStatus()},true);
 const modeTips={control:'Canvas Satin · Repaints the desktop artwork and badges. Moving color updates as each frame finishes.',svg:'Live Satin · Filters the desktop directly. Drag up slowly to inspect the clock and glass edge.'};
 window.paintStudyDetails=ctx=>{
   for(const el of os.querySelectorAll('.notification-badge')){
     const r=el.getBoundingClientRect(),s=getComputedStyle(el);
     if(!r.width||s.visibility==='hidden')continue;
     ctx.save();ctx.beginPath();ctx.roundRect(r.x,r.y,r.width,r.height,r.height/2);
     ctx.fillStyle=s.backgroundColor;ctx.fill();ctx.strokeStyle=s.borderTopColor;
     ctx.lineWidth=parseFloat(s.borderTopWidth);ctx.stroke();
     ctx.font=s.fontWeight+' '+s.fontSize+' system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
     ctx.fillStyle=s.color;ctx.fillText(el.textContent.trim(),r.x+r.width/2,r.y+r.height/2);ctx.restore();
   }
   if(probe.hidden)return;
   const r=probe.getBoundingClientRect(),m=new DOMMatrix(getComputedStyle(probe).transform);
   ctx.save();ctx.translate(r.x+r.width/2,r.y+r.height/2);ctx.transform(m.a,m.b,m.c,m.d,0,0);
   const g=ctx.createLinearGradient(-45,-45,45,45);
   g.addColorStop(0,'#ff227b');g.addColorStop(.75,'#f62');g.addColorStop(1,'#ffdb42');
   ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(-45,-45,90,90,22.5);ctx.fill();ctx.restore();
 };
 // The actual desktop stays stationary under the SVG filter. Only the exposed strip
 // uses a sharp duplicate while the lock is raised. Remove it on unlock.
 const clip=document.createElement('div'),optic=document.createElement('div'),reveal=document.createElement('div');
 clip.id='liveClip';optic.className='optic';reveal.id='reveal';reveal.inert=true;
 os.before(clip);clip.append(optic);optic.append(os);
 document.body.append(reveal);
 let copy;
 function syncMirror(){
   if(lock.hidden||document.body.dataset.optic==='control'){
     reveal.replaceChildren();copy=null;return;
   }
   if(!copy){
     copy=os.cloneNode(true);
     copy.removeAttribute('id');
     copy.querySelector('#desktopTikTok')?.classList.add('copyTikTok');
     copy.querySelectorAll('script,iframe,audio').forEach(el=>el.remove());
     copy.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
     reveal.replaceChildren(copy);
   }
   copy.dataset.wallpaper=os.dataset.wallpaper;
   const twin=copy.querySelector('.colorProbe');
   twin.hidden=probe.hidden;
   if(!probe.hidden){
     const a=probe.getAnimations()[0],b=twin.getAnimations()[0];
     if(a&&b)b.currentTime=a.currentTime;
   }
 }
 new MutationObserver(()=>{copy=null;syncMirror()}).observe(q('#desktopPhotos'),{childList:true});
 function update(){
   syncMirror();
   q('[data-op=move]').setAttribute('aria-pressed',String(!probe.hidden));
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
   if(op==='retry'&&!status.disabled){window.RIZVISIONS_CONTENT.mediaLoading=true;mediaStatus();window.reloadPublished()}
   if(mode&&mode!==document.body.dataset.optic&&!lock.hidden)sheet.endWake?.();
   if(mode){
     document.body.dataset.optic=mode;
     if(lock.hidden)labDesktop.playFocusIntro(true);
     else if(mode==='control')sheet.refreshControl();
   }
   if(wall){
     labDesktop.setWallpaper(wall,false);

   }
   if(op==='fold'){const folded=panel.classList.toggle('fold');btn.textContent=folded?'+':'−';btn.title=folded?'Expand controls':'Collapse controls'}
   if(op==='move'){probe.hidden=!probe.hidden;btn.lastElementChild.textContent=probe.hidden?'OFF':'ON';if(!lock.hidden&&document.body.dataset.optic==='control')sheet.refreshControl()}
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
 window.addEventListener("DOMContentLoaded",()=>{copy=null;update();mediaStatus()});
})();