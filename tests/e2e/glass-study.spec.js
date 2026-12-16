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
    async function compare(a,b,phase){
      const stats=await page.evaluate(async pair=>{
        const images=await Promise.all(pair.map(async bytes=>{
          const img=new Image();img.src='data:image/png;base64,'+bytes;await img.decode();
          const c=document.createElement('canvas');c.width=img.width;c.height=img.height;
          const g=c.getContext('2d');g.drawImage(img,0,0);return g.getImageData(0,0,c.width,c.height).data;
        }));
        let sum=0,max=0,changed=0;
        for(let i=0;i<images[0].length;i++){
          const d=Math.abs(images[0][i]-images[1][i]);
          max=Math.max(max,d);sum+=d;if(d>4)changed++;
        }
        return {mean:sum/images[0].length,max,changed};
      },[a.toString('base64'),b.toString('base64')]);
      console.log('PIXELS',name,phase,stats);
      expect.soft(stats.mean).toBeLessThan(.15);
      expect.soft(stats.changed).toBeLessThan(80);
    }
    const errors=[];page.on('pageerror',e=>errors.push(e.message.slice(0,140)));
    await page.route('https://*.supabase.co/**',async route=>{
      const u=new URL(route.request().url()),headers={'access-control-allow-origin':'*','access-control-allow-headers':'apikey'};
      if(route.request().method()==='OPTIONS')return route.fulfill({headers,status:204});
      if(u.pathname.includes('/storage/'))return route.fulfill({headers,path:'assets/icons/macos/messages.png'});
      const rows=[0,1].map(i=>u.pathname.endsWith('media_items')?
        {id:'photo'+i,media_type:'image',storage_path:'demo '+i+'.png',display_name:'Published '+i}:
        {media_id:'photo'+i,surface:'desktop',desktop_x:82,desktop_y:30+i*27,desktop_rotation:7});
      return route.fulfill({headers,json:rows});
    });
    await page.goto(pathToFileURL(path).href);
    await page.waitForTimeout(2400);
    await expect(page.locator('#os .desktop-item')).toHaveCount(12);
    await expect(page.locator('#os .photo-file')).toHaveCount(2);
    await expect(page.locator('#mediaStatus')).toBeHidden();
    await expect(page.locator('#os .photo-paper img').first()).toHaveAttribute('src',/demo%200.png/);
    await expect(page.locator('[data-op=badge]')).toHaveCount(0);
    await page.mouse.move(620,700);await page.mouse.down();await page.mouse.move(620,655);
    await expect(page.locator('.desk-digits .frostWindow')).toHaveCSS('background-color','rgba(0, 0, 0, 0)');
    expect(await page.locator('.frostWindow').first().evaluate(e=>getComputedStyle(e).backdropFilter||'none')).toBe('none');
    expect(await page.locator('#liveClip').evaluate(e=>e.style.clipPath)).toContain('45px');
    await page.mouse.up();await page.locator('#focusIntro').evaluate(e=>e.waitForRest());
    const badge=page.locator('#os .desktop-item .notification-badge').first();
    const r=await badge.boundingBox();
    for(const mode of ['svg','control']){
      await page.locator('[data-mode='+mode+']').click();
      await page.waitForTimeout(650);
      if(mode==='svg'){
        const clip={x:955,y:115,width:230,height:425};
        const initial=await page.screenshot({clip});
        await page.keyboard.press('1');await page.waitForTimeout(350);
        await page.keyboard.press('3');await page.waitForTimeout(450);
        await compare(initial,await page.screenshot({clip}),'switch');
      }
      const preview=await page.screenshot({type:'jpeg',quality:65});
      const small=await page.evaluate(async bytes=>{
        const img=new Image();img.src='data:image/jpeg;base64,'+bytes;await img.decode();
        const c=document.createElement('canvas');c.width=560;c.height=350;
        c.getContext('2d').drawImage(img,0,0,560,350);
        return c.toDataURL('image/jpeg',.82).split(',')[1];
      },preview.toString('base64'));
      console.log('GLASSIMG',name,mode,small);
      const shot=async()=>page.screenshot({clip:{x:r.x-40,y:r.y-40,width:100,height:100}});
      const before=await shot();
      const hide=await page.addStyleTag({content:'.notification-badge{visibility:hidden!important}'});
      await page.locator('.desk-sheet').evaluate(e=>e.refreshControl());
      await page.waitForTimeout(700);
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
      await hide.evaluate(e=>e.remove());
      console.log('SPREAD',name,mode,delta);
      expect(delta[0]).toBeGreaterThan(20);
      if(mode==='svg')expect(delta[3]).toBeGreaterThan(delta[2]*1.6);
      await page.locator('[data-op=move]').click();
      await page.addStyleTag({content:'.colorProbe{animation:none!important;transform:translateX(-210px)!important}'});
      await page.waitForTimeout(700);
      const probeShot=async()=>page.screenshot({clip:{x:350,y:226,width:160,height:140}});
      const softness=async buffer=>page.evaluate(async bytes=>{
        const img=new Image();img.src='data:image/png;base64,'+bytes;await img.decode();
        const c=document.createElement('canvas');c.width=160;c.height=140;
        const g=c.getContext('2d');g.drawImage(img,0,0);
        const pixels=g.getImageData(0,70,160,1).data;
        let edge=0;
        for(let x=24;x<46;x++)edge=Math.max(edge,Math.abs(pixels[x*4]-pixels[x*4-4]));
        return [edge,pixels[80*4]];
      },buffer.toString('base64'));
      const locked=await softness(await probeShot());
      console.log('PROBE',name,mode,locked);
      expect(locked[0]).toBeLessThan(80);
      expect(locked[1]).toBeGreaterThan(170);
      await page.locator('[data-op=move]').click();
      await page.mouse.move(580,690);await page.mouse.down();
      const region={x:970,y:145,width:200,height:380};
      await page.waitForTimeout(1000);
      const still=await page.screenshot({clip:region});
      await page.mouse.move(580,630,{steps:4});
      const lifted=await page.screenshot({clip:region});
      await compare(still,lifted,mode+' drag');
      await page.mouse.move(580,615,{steps:5});await page.mouse.up();
      await page.locator('#focusIntro').evaluate(el=>el.waitForRest());
    }
    const lock=page.locator('#focusIntro');
    await page.keyboard.press('3');
    await page.locator('[data-wall=maroon]').click();
    await expect(page.locator('#os')).toHaveAttribute('data-wallpaper','maroon');
    await page.locator('[data-op=entry]').click();
    await expect(lock.locator('.wakeShade')).toHaveCount(1);
    await page.waitForTimeout(1100);
    await expect(lock).toBeVisible();
    await page.keyboard.press('h');
    await expect(page.locator('#study')).toBeHidden();
    await page.keyboard.press('h');
    await page.mouse.move(590,700);await page.mouse.down();
    await page.mouse.move(590,280,{steps:6});await page.mouse.up();
    await expect(lock).toBeHidden();
    await page.keyboard.press('5');
    await expect(lock).toBeVisible();
    expect(await page.locator('.optic').evaluate(e=>new DOMMatrix(getComputedStyle(e).transform).isIdentity)).toBe(true);
    await page.locator('[data-op=peek]').click();
    await expect(lock).toBeHidden();
    await page.locator('[data-mode=svg]').click();
    await expect(lock).toBeVisible();
    expect(errors).toEqual([]);
    await page.close();
    if(engine!==browser)await engine.close();
  }
});
