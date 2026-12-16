import {test,expect,webkit} from '@playwright/test';
import {build} from '../../experiments/glass/build.mjs';
import {writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

test('live glass comparison and frame sampling',async({browser},info)=>{
  test.skip(info.project.name!=='macbook-air');
  test.setTimeout(120000);
  const path=info.outputPath('study.html');
  writeFileSync(path,build());
  for(const engine of [browser,await webkit.launch()]){
    const name=engine.browserType().name();
    const page=await engine.newPage({viewport:{width:1280,height:800}});
    page.on('pageerror',e=>console.log('STUDY ERROR',name,e.message.slice(0,140)));
    await page.goto(pathToFileURL(path).href);
    await page.waitForTimeout(2400);
    await expect(page.locator('#os .desktop-item')).toHaveCount(12);
    await expect(page.locator('#os .photo-file')).toHaveCount(4);
    const badge=page.locator('#os .desktop-item .notification-badge').first();
    const r=await badge.boundingBox();
    for(const mode of ['native','svg','hybrid','control']){
      await page.locator('[data-mode='+mode+']').click();
      await page.waitForTimeout(650);
      const shot=async()=>page.screenshot({clip:{x:r.x-40,y:r.y-40,width:100,height:100}});
      const before=await shot();
      await page.locator('[data-op=badge]').click();
      await page.waitForTimeout(180);
      const after=await shot();
      const delta=await page.evaluate(async imgs=>{
        const c=document.createElement('canvas');c.width=c.height=100;
        const g=c.getContext('2d',{willReadFrequently:true}),samples=[];
        for(const bytes of imgs){
          const img=new Image();img.src='data:image/png;base64,'+bytes;await img.decode();
          g.drawImage(img,0,0);samples.push(g.getImageData(0,0,100,100).data);
        }
        let max=0,n=0,xx=0,yy=0;
        for(let i=0;i<10000;i++){
          const diff=Math.max(0,samples[0][4*i]-samples[1][4*i]);
          max=Math.max(max,diff);n+=diff;
          xx+=diff*(i%100-50)**2;yy+=diff*(Math.floor(i/100)-50)**2;
        }
        return [max,n,Math.round(Math.sqrt(xx/n)),Math.round(Math.sqrt(yy/n))];
      },[before.toString('base64'),after.toString('base64')]);
      await page.locator('[data-op=badge]').click();
      if(mode==='control')expect(delta[0]).toBe(0);
      else expect(delta[0]).toBeGreaterThan(20);
      if(mode==='hybrid')expect(delta[2]).toBeGreaterThan(6);
      const frame=await page.screenshot({type:'jpeg',quality:60});
      const thumb=await page.evaluate(async bytes=>{
        const img=new Image();img.src='data:image/jpeg;base64,'+bytes;await img.decode();
        const c=document.createElement('canvas');c.width=480;c.height=300;
        c.getContext('2d').drawImage(img,0,0,480,300);
        return c.toDataURL('image/jpeg',.76).split(',')[1];
      },frame.toString('base64'));
      console.log('GLASSIMG',name,mode,thumb);
      await page.mouse.move(580,690);await page.mouse.down();
      const timing=await page.evaluate(async()=>{
        const sheet=document.querySelector('.desk-sheet');
        const a=sheet.animate([{transform:'translateY(0)'},{transform:'translateY(-45%)'},{transform:'translateY(0)'}],1100);
        const times=[];while(a.playState!=='finished')times.push(await new Promise(requestAnimationFrame));
        const diffs=times.slice(1).map((t,i)=>t-times[i]).sort((a,b)=>a-b);
        return [times.length,Math.round(diffs[Math.floor(diffs.length*.95)])];
      });
      console.log('GLASSRESULT',name,mode,JSON.stringify({delta,timing}));
      await page.mouse.move(580,615,{steps:5});await page.mouse.up();
      await page.locator('#focusIntro').evaluate(el=>el.waitForRest());
    }
    await page.locator('[data-op=peek]').click();
    await expect(page.locator('#focusIntro')).toBeHidden();
    await page.locator('[data-mode=hybrid]').click();
    await expect(page.locator('#focusIntro')).toBeVisible();
    await page.close();
    if(engine!==browser)await engine.close();
  }
});
