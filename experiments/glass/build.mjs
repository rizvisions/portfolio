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
    .replace('window.pocketSDK.then(discoverMediaLibrary);','')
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
  const shots=['camera-bw','chicago-skyline','hasselblad','chicago-river-bw'].map((name,i)=>({
    id:name,displayName:['Camera','Chicago','Hasselblad','River'][i],src:'assets/photos/'+name+'.jpg',type:'image',
    x:[19,81,83,16][i],y:[32,31,54,57][i],rotation:[-9,8,-5,6][i]
  }));
  html=html.replace('<canvas class="glassFilm"></canvas>','<i class="optic"></i><canvas class="glassFilm"></canvas>').replace('<body class="focus-pending">','<body class="focus-pending" data-optic="hybrid">');
  html=html.replace("animate(node.querySelector('.glassFilm'),","animate(node.querySelector(document.body.dataset.optic==='control'?'.glassFilm':'.optic'),");
  html+='<style>' +read('styles.css')+read('phone.css')+'</style>'+read('experiments/glass/panel.html')+
    script(read('site-content.js')+'\nObject.assign(window.RIZVISIONS_CONTENT,{mediaLoading:false,desktopPhotos:'+JSON.stringify(shots)+'});')+
    script(read('terminal-engine.js'))+script(read('phone.js').replace('.glassFilm,.frostSource','.glassFilm,.frostSource,.optic'))+
    script('document.getElementById("desktopTikTok").src=window.tiktokIcon;')+
    script(app)+script(read('experiments/glass/lab.js'))+'</body></html>';
  return html.replace(/(?<!\/)assets\/(?:icons|brand|photos)\/[\w./-]+\.(?:png|jpg|svg)(?:\?v=\w+)?/g,src=>{
    const f=src.split('?')[0],file=path.resolve(here,'../..',f);
    if(!fs.existsSync(file))return src;
    const type={png:'png',jpg:'jpeg',svg:'svg+xml'}[f.split('.').pop()];
    return 'data:image/'+type+';base64,'+fs.readFileSync(file).toString('base64');
  });
}
if(process.argv[1]===fileURLToPath(import.meta.url))fs.writeFileSync(process.argv[2]||'RIZVISIONS-Glass.html',build());
