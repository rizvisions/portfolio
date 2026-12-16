import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url));
const read=f=>fs.readFileSync(path.resolve(here,'../..',f),'utf8');
const script=s=>'<script>'+s.replace(/<\/script/gi,'<\\/script')+'</script>';
export function build(){
  let html=read('index.html').replace(/<script>\s*window.isTabletOS[\s\S]*?<\/head>/,'<title>RIZVISIONS · Glass study</title></head>');
  html=html.slice(0,html.indexOf('<script>',html.indexOf('</template>')));
  html=html.replace(/<link rel="stylesheet"[^>]+>/g,'');
  let app=read('app.js').replace('rizvisions-os-v10.6','glass-study-private')
    .replace('let state = loadState();','let state = clone(DEFAULT_STATE); state.wallpaper="dark";')
    .replace('window.pocketSDK.then(discoverMediaLibrary);','window.reloadPublished=discoverMediaLibrary;discoverMediaLibrary();')
    .replace('      refreshMediaSurfaces();\n    }\n  }','      refreshMediaSurfaces();window.dispatchEvent(new Event("published"));\n    }\n  }')
    .replace(/  const mobile = [^\n]+\n  if \(!window.isTabletOS[^\n]+/,'  const mobile=false;')
    .replace('  } else init();','  } else {window.labDesktop={setWallpaper,playFocusIntro,openApp,closeWindow};init()}');
  // Only run the old snapshot pipeline when comparing with the control.
  app=app.replace('      const pixels=capture();',`      if(document.body.dataset.optic!=='control'){busy=false;begin();return}
      const pixels=capture();`)
    .replace('const wall=getComputedStyle(os)', 'let wall=getComputedStyle(os)')
    .replace('      const pixels=capture();', '      wall=getComputedStyle(os).getPropertyValue("--wall-base").trim();const pixels=capture();')
    .replace('for(const node of [sheet,film,', "for(const node of [sheet,film,sheet.querySelector('.optic'),")
    .replace('    function catchIntro(){',`    sheet.replay=()=>{
      if(finished||!started||quiet())return;
      interruptWake?.();
      interruptWake=window.playLockWake(sheet,face);
    };
    function catchIntro(){`)
    .replace('    requestAnimationFrame(draw);','    sheet.refreshControl=schedule;requestAnimationFrame(draw);');
  app=app.replace('        cover(img,r.left,r.top,r.width,r.height);',`
        ctx.save();
        if(img.matches('#desktopTikTok,.dock-item[data-app=tiktok] img')){
          ctx.beginPath();ctx.roundRect(r.left+r.width*.055,r.top+r.height*.055,r.width*.89,r.height*.89,r.width*.22);ctx.clip();
        }
        cover(img,r.left,r.top,r.width,r.height);ctx.restore();`)
    .replace('      return ctx.getImageData(0,0,w,h);',`
      window.paintStudyDetails(ctx);
      return ctx.getImageData(0,0,w,h);`)
    .replace('if(!finished)await focusIntro.waitForRest();','if(!finished&&os.querySelector(".colorProbe").hidden)await focusIntro.waitForRest();')
    .replace('if(dirty){dirty=false;schedule()}',`if(!finished&&document.body.dataset.optic==='control'&&!os.querySelector('.colorProbe').hidden){
        dirty=false;requestAnimationFrame(draw);
      }else if(dirty){dirty=false;schedule()}`)
    .replace('sheet.refreshControl=schedule;', 'sheet.refreshControl=draw;sheet.endWake=catchIntro;');
  // Clip the filtered desktop in viewport coordinates on the same timeline as Rise.
  const rise=read('phone.js').replace('    function captureSurfaces(){',`
    const clip=desktop&&document.querySelector('#liveClip');
    function cut(d){
      const r=Math.min(48,d*.55)+'px';
      return 'inset(0px 0px '+d+'px round 0px 0px '+r+' '+r+')';
    }
    if(clip)clip.style.clipPath=cut(0);
    function captureSurfaces(){`)
    .replace('      dist=d;', '      dist=d;if(clip)clip.style.clipPath=cut(d);')
    .replace('      flight=tracks;',`      if(clip)tracks.push(clip.animate(back.map(({transform,offset})=>({clipPath:cut(new DOMMatrix(transform).m42),offset})),opts));
      flight=tracks;`)
    .replace('      const from=dist;', '      const from=dist;')
    .replace('      for(const layer of surfaces)tracks.push',`      if(clip)tracks.push(clip.animate([{clipPath:cut(from)},{clipPath:cut(target)}],opts));
      for(const layer of surfaces)tracks.push`);
  html=html.replace('<body class="focus-pending">','<body class="focus-pending" data-optic="svg">');
  html=html.replace("animate(node.querySelector('.glassFilm'),","animate(document.body.dataset.optic==='control'?node.querySelector('.glassFilm'):document.querySelector('.optic'),");
  const config=read('supabase-config.js').replace(/^.*adminEmail.*$/m,'');
  html+='<style>' +read('styles.css')+read('phone.css')+'</style>'+read('experiments/glass/panel.html')+
    script(read('site-content.js')+'\n'+config)+
    script(read('terminal-engine.js'))+script(rise)+
    script('document.getElementById("desktopTikTok").src=window.tiktokIcon;')+
    script(read('experiments/glass/lab.js'))+script(app)+'</body></html>';
  return html.replace(/(?<!\/)assets\/(?:icons|brand|photos)\/[\w./-]+\.(?:png|jpg|svg)(?:\?v=\w+)?/g,src=>{
    const f=src.split('?')[0],file=path.resolve(here,'../..',f);
    if(!fs.existsSync(file))return src;
    const type={png:'png',jpg:'jpeg',svg:'svg+xml'}[f.split('.').pop()];
    return 'data:image/'+type+';base64,'+fs.readFileSync(file).toString('base64');
  });
}
if(process.argv[1]===fileURLToPath(import.meta.url))fs.writeFileSync(process.argv[2]||'RIZVISIONS-Glass.html',build());
