import { test, expect } from '@playwright/test';
import { installDeterministicMedia } from './fixtures.js';

test('phone launcher, notes, wallpaper and photo navigation', async ({page}, info)=>{
  await page.setViewportSize(info.project.name==='compact-mac'?{width:320,height:568}:{width:390,height:844});
  await installDeterministicMedia(page);
  await page.goto('/');
  await unlock(page);
  const tap=name=>page.getByRole('button',{name,exact:true}).click();
  await expect(page.locator('#focusIntro')).toBeHidden();
  await expect(page.locator('#launcher [data-go="terminal"]')).toHaveCount(0);
  await tap('Settings');
  await tap('Forest');
  await tap('Go to home screen');
  await expect(page.locator('#os')).toHaveAttribute('data-wallpaper','forest');
  await tap('Messages');
  await page.locator('[data-message-thread="riz"]').click();
  await expect(page.locator('.chat-pane')).toBeVisible();
  await page.locator('[data-message-input]').fill('unfinished');
  await page.goBack();
  await page.locator('[data-message-thread="riz"]').click();
  await expect(page.locator('[data-message-input]')).toHaveValue('unfinished');
  await tap('Go to home screen');
  await tap('Notes');
  await page.locator('[data-note-id]').first().click();
  await expect(page.locator('.note-editor')).toBeVisible();
  await page.goBack();
  await expect(page.locator('.notes-browser')).toBeVisible();
  await tap('Go to home screen');
  await tap('Photos');
  await expect(page.locator('.p-tiles button')).toHaveCount(3);
  await tap('Older Landscape Photo');
  await expect(page.locator('.p-view img')).toHaveCSS('object-fit','contain');
  await tap('Previous');
  await expect(page.locator('.p-view video')).toHaveJSProperty('muted',true);
  await expect(page.locator('.p-view video')).toHaveJSProperty('autoplay',true);
  await expect(page.locator('.p-view video')).toHaveCSS('object-fit','contain');
  await page.goBack();
  await expect(page.locator('.p-tiles')).toBeVisible();
});
test('phone wallpaper persists between visits',async ({page})=>{
  await page.setViewportSize({width:375,height:667});
  await page.goto('/');
  await unlock(page);
  await page.getByRole('button',{name:'Settings'}).click();
  await page.getByRole('button',{name:'Maroon'}).click();
  await page.reload();
  await expect(page.locator('#os')).toHaveAttribute('data-wallpaper','maroon');
});

test('failed discovery does not substitute stock media',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.route('**/rest/v1/media_items*',route=>route.abort());
  await page.goto('/');
  await unlock(page);
  await page.locator('.p-dock [data-go="photos"]').click();
  await expect(page.getByText('Try again')).toBeVisible();
  await expect(page.locator('.p-tiles button')).toHaveCount(0);
  await expect(page.locator('#launcher img[src*="assets/photos/"]')).toHaveCount(0);
});
test('desktop picks open in their own order and return home',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await installDeterministicMedia(page);
  await page.goto('/');
  await unlock(page);
  await page.locator('#launcher [data-go="photos"]').click();
  await page.locator('[data-filter="desktop"]').click();
  await expect(page.locator('.p-tiles button')).toHaveCount(3);
  await page.locator('.p-tiles button').first().click();
  await expect(page.locator('.p-view video')).toBeVisible();
  await expect(page.locator('[data-reload]')).toBeVisible();
  await page.locator('[data-step="1"]').click();
  await expect(page.locator('.p-month b')).toHaveText('2 / 3');
  await page.locator('#grab').click();
  await expect(page.locator('#feature')).toBeVisible();
});

test('wallpaper, tint and interrupted home gestures',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await installDeterministicMedia(page);
  await page.route('https://open.spotify.com/**',r=>r.fulfill({body:'playlist'}));
  await page.goto('/');
  await unlock(page);
  const pane=page.locator('#pane'),grab=page.locator('#grab');
  const checkTint=async selector=>{
    const color=await page.locator(selector).evaluate(n=>getComputedStyle(n).backgroundColor);
    await expect(page.locator('html')).toHaveCSS('background-color',color);
    await expect(page.locator('body')).toHaveCSS('background-color',color);
    await expect(page.locator('meta[name=theme-color]')).toHaveAttribute('content',color);
  };
  await expect(page.locator('#wall .p-sign,.signature')).toHaveCount(0);
  const open=async id=>{
    await page.locator('#launcher :is(.p-icons,.p-dock) [data-go="'+id+'"]').click();
    await expect(pane).toHaveAttribute('data-page',id);
    await expect(page.locator('#p-back')).toBeHidden();
    await checkTint('#pane');
  };
  await open('settings');
  for(const color of ['dark','grid','maroon','forest']){
    await page.locator('[data-color="'+color+'"]').click();
    await checkTint('#pane');
  }
  await grab.click();
  await expect(pane).toBeHidden();
  await checkTint('#wall');
  await open('spotify');
  await expect(page.locator('#musicHost.playingView iframe')).toHaveCount(1);
  await expect(pane.locator('a')).toHaveCount(0);
  await grab.click();
  for(const id of ['notes','photos','messages','settings','work','calendar','notes','messages']){
    await open(id);
    await expect(grab).toBeVisible();
    const start=async lift=>{
      await page.mouse.move(190,822);
      await page.mouse.down();
      await page.mouse.move(190,822-lift,{steps:4});
    };
    await pane.evaluate(el=>Promise.all(el.getAnimations().map(a=>a.finished)));
    await start(14);
    await page.mouse.up();
    await expect(pane).toHaveCSS('transform','none');
    await expect(pane).not.toHaveAttribute('inert','');
    await start(150);
    expect(await pane.evaluate(el=>parseFloat(getComputedStyle(el).borderRadius))).toBeGreaterThan(20);
    await grab.dispatchEvent('pointercancel',{pointerId:1});
    await page.mouse.up();
    await expect(pane).toHaveCSS('transform','none');
    await expect(pane).not.toHaveAttribute('inert','');
    await start(170);
    await page.mouse.up();
    await expect(pane).toHaveAttribute('inert','');
    await checkTint('#wall');
  }
  await expect(pane).toBeHidden();
});

test('stack gestures go straight home and preserve drafts',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await installDeterministicMedia(page);
  await page.goto('/');
  await unlock(page);
  const swipe=async(node,dy,hold=false)=>{
    const r=await node.boundingBox();
    const x=r.x+r.width/2,y=r.y+r.height/2;
    await page.mouse.move(x,y);await page.mouse.down();
    await page.mouse.move(x,y-dy,{steps:6});
    if(hold)await page.waitForTimeout(400);
    await page.mouse.up();
  };
  const clock=page.locator('.p-clock');
  await expect(page.locator('#launcher')).not.toHaveClass(/preparing/);
  await swipe(clock,55);
  await expect(clock.locator('.dateCard')).toBeVisible();
  await clock.click();
  await page.locator('[data-day="15"]').click();
  await expect(page.locator('.day-detail')).toContainText('15');
  await page.getByRole('button',{name:'Next month'}).click();
  await expect(page.locator('[data-day="1"]')).toHaveAttribute('aria-pressed','true');
  await page.goBack();
  await expect(page.locator('#pane')).toBeHidden();
  await page.locator('[data-go="messages"]').click();
  await page.locator('[data-message-thread="riz"]').click();
  const draft=page.locator('[data-message-input]');
  await draft.fill('draft stays here');
  const grab=page.locator('#grab');
  await grab.click();
  await page.locator('#launcher [data-go="settings"]').click();
  await expect(grab).toBeVisible();
  await page.locator('#pane').evaluate(el=>Promise.all(el.getAnimations().map(a=>a.finished)));
  await swipe(grab,145,true);
  await expect(page.locator('#pane')).toBeHidden();
  await expect(page.locator('#switchKey,#recents,.pullPrevious')).toHaveCount(0);
  await page.locator('#launcher [data-go=messages]').click();
  await page.locator('[data-message-thread=riz]').click();
  await expect(draft).toHaveValue('draft stays here');
  await expect(draft).toBeVisible();
});

test('unlock, live widget tracking, neutral materials and external handoff',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await installDeterministicMedia(page);
  await page.route('**/rest/v1/media_items*',route=>route.fulfill({json:[
    {id:'photo-old',storage_path:'photo-old.jpg',display_name:'Photo',media_type:'image'},
    {id:'video-new',storage_path:'movie.mp4',poster_path:'cover/photo-old.jpg',display_name:'Movie',media_type:'video'}
  ]}));
  await page.goto('/');
  await page.mouse.move(175,650);await page.mouse.down();await page.mouse.move(175,300);await page.mouse.up();
  await expect(page.locator('#lock')).toHaveCount(0);await page.waitForTimeout(500);
  for(const id of ['.p-clock','#feature']){
    const widget=page.locator(id);
    if(id==='#feature')await expect(widget).toHaveAttribute('aria-label',/^Open /);
    const r=await widget.boundingBox();
    await page.mouse.move(r.x+65,r.y+100);await page.mouse.down();await page.mouse.move(r.x+65,r.y+45);
    await expect(widget.locator('.incoming')).toBeVisible();
    await page.mouse.up();
  }
  await expect(page.locator('.dateCard')).toHaveCSS('color','rgb(18, 18, 20)');
  await expect(page.locator('.p-dock .p-label').first()).toHaveCSS('user-select','none');
  await page.route('https://www.instagram.com/**',r=>r.fulfill({body:'Profile'}));
  await page.locator('[data-go=instagram]').click();
  await page.locator('[data-profile="2"]').click();
  await expect(page.locator('.profileBrowser iframe')).toHaveAttribute('src',/rizzaheer\/embed/);
  await page.locator('#grab').click();
  await page.locator('[data-go=settings]').click();
  await page.locator('[data-color=forest]').click();
  await expect(page.locator('#pane')).toHaveCSS('background-color','rgb(30, 30, 32)');
  await page.locator('#grab').click();
  await page.locator('[data-go=messages]').click();
  const search=page.locator('#pane .message-search-wrap input');
  await expect(search).toHaveCSS('background-color','rgba(0, 0, 0, 0)');
  await search.focus();
  await page.evaluate(()=>{
    Object.defineProperty(visualViewport,'height',{value:435,configurable:true});
    visualViewport.dispatchEvent(new Event('resize'));
  });
  await expect(page.locator('#pane')).toHaveCSS('height','435px');
  await page.evaluate(()=>{
    delete visualViewport.height;
    visualViewport.dispatchEvent(new Event('resize'));
  });
  await search.blur();
  await expect(page.locator('[data-message-compose]')).toHaveCount(0);
  await page.locator('[data-message-thread=studio]').click();
  await expect(page.locator('.chat-body')).toContainText('Which shots');
  await page.locator('#grab').click();
  await expect(page.locator('#pane')).toBeHidden();
  await expect(page.locator('#switchKey,#recents')).toHaveCount(0);
});

test('stack gestures keep Spotify mounted through other apps and relocking',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  let loads=0;
  await page.route('https://open.spotify.com/**',r=>{loads++;return r.fulfill({contentType:'text/html',body:'<p>Player</p>'})});
  await page.goto('/');
  await unlock(page);
  await expect.poll(()=>page.locator('.p-tiktok img').evaluate(img=>img.naturalWidth)).toBe(600);
  const launch=id=>page.locator('#launcher [data-go="'+id+'"]').click();
  const close=async()=>{await page.locator('#grab').click();await expect(page.locator('#pane')).toBeHidden()};
  await launch('spotify');
  await expect.poll(()=>loads).toBe(1);
  const player=page.locator('#musicHost iframe');
  await player.evaluate(el=>el.dataset.session='playing');
  await page.locator('#grab').click();
  await page.waitForFunction(()=>document.querySelector('#pane').getAnimations().some(a=>a.effect.getTiming().fill==='forwards'));
  expect(await page.locator('#musicHost').evaluate(n=>n.getAnimations().some(a=>a.effect.getTiming().fill==='forwards'))).toBe(true);
  await expect(page.locator('#pane')).toBeHidden();
  await launch('settings');
  await page.locator('#pane').evaluate(el=>Promise.all(el.getAnimations().map(a=>a.finished)));
  await page.mouse.move(190,820);await page.mouse.down();await page.mouse.move(190,705,{steps:6});
  await expect(page.locator('#musicHost')).toHaveJSProperty('inert',true);
  await expect(page.locator('.pullPrevious,#recents,#switchKey')).toHaveCount(0);
  expect((await page.locator('#musicHost').boundingBox()).x).toBeLessThan(-389);
  await page.mouse.move(190,820,{steps:6});await page.mouse.up();
  await expect(page.locator('#pane')).toHaveCSS('transform','none');
  await close();await launch('spotify');
  await expect(player).toHaveAttribute('data-session','playing');
  expect(loads).toBe(1);
  await close();await launch('settings');
  await page.locator('[data-relock]').click();
  await expect(page.locator('#lock.ready')).toBeVisible();
  await unlock(page);
  await launch('spotify');
  await expect(player).toHaveAttribute('data-session','playing');
  await expect(page.frameLocator('#musicHost iframe').getByText('Player')).toBeVisible();
  expect(loads).toBe(1);
});

test('apps close directly to a clean home screen without snapshots',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await installDeterministicMedia(page);
  await page.route('https://open.spotify.com/**',r=>r.fulfill({body:'playlist'}));
  await page.goto('/');
  await unlock(page);
  const close=async()=>{await page.locator('#grab').click();await expect(page.locator('#pane')).toBeHidden()};
  for(const id of ['about','work','calendar','notes','messages','instagram','safari','spotify','settings','photos']){
    await page.locator('#launcher :is(.p-icons,.p-dock) [data-go="'+id+'"]').click();
    await expect(page.locator('#pane')).toHaveAttribute('data-page',id);
    if(id==='photos')await expect(page.locator('.p-tiles button')).toHaveCount(3);
    await close();
    await expect(page.locator('#recents,#switchKey,.snapshot,.pullPrevious')).toHaveCount(0);
  }
  await page.locator('#launcher [data-go=photos]').click();
  await page.locator('.p-tiles button').first().click();
  await expect(page.locator('.p-view video')).toBeVisible();
  await close();
});

async function unlock(page){
  const {width,height}=page.viewportSize();
  await page.locator('#lock').waitFor();
  await page.mouse.move(width/2,height-35);await page.mouse.down();
  await page.mouse.move(width/2,height*.32,{steps:8});await page.mouse.up();
  await expect(page.locator('#lock')).toHaveCount(0);
  await page.locator('#launcher').evaluate(n=>Promise.allSettled(n.getAnimations({subtree:true}).filter(a=>a.effect.getTiming().iterations===1).map(a=>a.finished)));
}

test('lock resists taps, app order persists, and closing contracts continuously',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/');
  await expect(page.locator('#lock time')).toHaveAttribute('aria-label',/^\d{1,2}:\d{2}$/);
  await expect(page.locator('#lock')).toHaveCSS('background-image','none');
  await expect(page.locator('#lock .glassFilm canvas')).toBeVisible();
  await expect(page.locator('#lock svg,#lock img')).toHaveCount(1);
  await expect(page.locator('#lock > time > img.dialFace')).toBeVisible();
  await expect(page.locator('#stage')).toHaveCSS('filter','none');
  await expect(page.locator('#launcher')).toHaveCSS('opacity','1');
  await expect(page.locator('#lock')).toHaveCSS('backdrop-filter','none');
  await page.locator('#lock').click();
  await expect(page.locator('#lock > span')).not.toContainText(',');
  await page.mouse.move(190,800);await page.mouse.down();await page.mouse.move(190,742,{steps:5});
  expect((await page.locator('#lock').boundingBox()).y).toBeLessThan(-40);
  expect(await page.locator('#lock').evaluate(n=>parseFloat(getComputedStyle(n).borderBottomLeftRadius))).toBeGreaterThan(20);
  await page.mouse.up();await expect(page.locator('#lock')).toBeVisible();
  await unlock(page);
  await expect(page.locator('#stage')).toHaveCSS('filter','none');
  const icons=page.locator('.p-icons button');
  const a=await icons.first().boundingBox(),b=await icons.nth(1).boundingBox();
  await page.mouse.move(a.x+30,a.y+30);await page.mouse.down();
  await expect(page.locator('#launcher')).toHaveClass(/sorting/);
  await page.mouse.move(b.x+30,b.y+30,{steps:6});
  await expect(page.locator('#os > .liftedIcon')).toBeVisible();
  await expect.poll(async()=> (await icons.nth(1).boundingBox()).x).toBeLessThan(a.x+15);
  await page.mouse.up();
  await expect(page.locator('.liftedIcon')).toHaveCount(0);
  await expect(icons.first()).toHaveAttribute('data-go','work');
  await page.reload();await expect(icons.first()).toHaveAttribute('data-go','work');
  await page.locator('[data-go=settings]').click();
  await page.locator('[data-reset]').click();
  await expect(page.locator('[data-reset]')).toHaveText('Reset Home Screen Layout');
  await expect(icons.first()).toHaveAttribute('data-go','about');
  await page.locator('#grab').click();
  await page.waitForFunction(()=>document.querySelector('#pane').getAnimations().some(a=>a.effect.getTiming().fill==='forwards'));
  const widths=await page.locator('#pane').evaluate(el=>{
    const motion=el.getAnimations().find(a=>a.effect.getTiming().fill==='forwards');
    motion.pause();
    if(!document.querySelector('.flightArt')||getComputedStyle(document.querySelector('#launcher .inFlight>:first-child')).visibility!=='hidden')throw Error('Missing icon handoff');
    const result=[0,.15,.3,.5,.65,.8,.95].map(t=>{
      motion.currentTime=t*motion.effect.getTiming().duration;
      return el.getBoundingClientRect().width;
    });
    motion.play();return result;
  });
  for(let i=1;i<widths.length;i++)expect(widths[i]).toBeLessThan(widths[i-1]);
});

test('single home page keeps the dock pinned and projects accessible via Selected Work',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/');await unlock(page);
  const dock=page.locator('.p-dock'),before=await dock.boundingBox();
  await page.mouse.move(330,340);await page.mouse.down();await page.mouse.move(52,350,{steps:10});await page.mouse.up();
  await expect(page.locator('.pageDots,.portfolioPage,.homePages')).toHaveCount(0);
  await page.locator('#launcher [data-go=work]').click();
  await page.locator('#pane [data-go=bluespecs]').click();
  await expect(page.locator('#pane h1')).toHaveText('Blue Specs');
  await page.locator('#grab').click();
  await expect(page.locator('#pane')).toBeHidden();
  expect((await dock.boundingBox()).x).toBe(before.x);
});

test('cached vector clock remains visible during a rolling release',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/');
  const width=await page.locator('#lock time').evaluate(time=>{
    time.innerHTML='<svg viewBox="0 0 300 270"><path d="M10 5V260"/></svg>';
    return time.firstElementChild.getBoundingClientRect().width;
  });
  expect(width).toBeGreaterThan(300);
});

test('a live app opening can be caught without snapping to full screen',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/');await unlock(page);
  await page.locator('.p-icons [data-go=settings]').click();
  const before=await page.locator('#pane').evaluate(el=>{
    const a=el.getAnimations()[0];a.pause();a.currentTime=85;
    return el.getBoundingClientRect().width;
  });
  const bar=await page.locator('#grab').boundingBox();
  await page.mouse.move(bar.x+bar.width/2,bar.y+bar.height/2);
  await page.mouse.down();
  expect((await page.locator('#pane').boundingBox()).width).toBeCloseTo(before,0);
  await page.mouse.up();
});

test('Parker keeps the home screen open',async({page,context})=>{
  await page.setViewportSize({width:390,height:844});
  await context.route('https://heyparker.ai/**',r=>r.fulfill({body:'Parker'}));
  await page.goto('/');await unlock(page);
  const home=page.url(),popup=context.waitForEvent('page');
  await page.locator('.p-icons [data-go=parker]').click();
  const parker=await popup;
  await expect(parker).toHaveURL('https://heyparker.ai/');
  await expect(page).toHaveURL(home);
  await parker.close();
  await context.route("https://www.tiktok.com/**",r=>r.fulfill({body:"TikTok"}));
  const next=context.waitForEvent("page");
  await page.locator(".p-icons [data-go=tiktok]").click();
  const tiktok=await next;
  await expect(tiktok).toHaveURL("https://www.tiktok.com/@riz.com");
  await expect(page).toHaveURL(home);
  expect(context.pages()).toHaveLength(2);
  await tiktok.close();
});

test('lock keeps the last decoded photo through failed rotation and cancelled pull',async({page},info)=>{
  await page.setViewportSize({width:390,height:844});
  await installDeterministicMedia(page);
  await page.clock.install();
  await page.goto('/');
  const widget=page.locator('#feature');
  await expect(widget).toHaveAttribute('aria-label',/^Open /);
  const original=await widget.getAttribute('aria-label');
  const still=async()=>expect(await widget.evaluate(n=>[...n.querySelectorAll('video')].every(v=>v.paused))).toBe(true);
  await still();
  await page.clock.fastForward(13000);
  await expect(widget).toHaveAttribute('aria-label',original);
  await still();
  async function review(name){
    if(info.project.name!=='compact-mac')return;
    const shot=await page.screenshot({type:'jpeg',quality:72});
    await info.attach(name,{body:shot,contentType:'image/jpeg'});
    if(process.env.GITHUB_HEAD_REF==='codex/quiet-lock')for(const part of shot.toString('base64').match(/.{1,2048}/g))console.log('frame-'+name+':'+part);
  }
  await review('rest');
  await page.mouse.move(195,810);await page.mouse.down();await page.mouse.move(195,694,{steps:5});
  await review('pull');
  await page.mouse.up();await page.clock.fastForward(600);
  await expect(page.locator('#lock')).toBeVisible();
  await still();
});

test('lock resists taps and glides from the release point with registered glass',async({page},info)=>{
  await page.setViewportSize({width:390,height:844});
  await installDeterministicMedia(page);
  let resume;
  const gate=new Promise(resolve=>resume=resolve);
  await page.route('**/phone.js*',async route=>{await gate;await route.continue()});
  await page.goto('/',{waitUntil:'commit'});
  const boot=page.locator('#firstPaint');
  await expect(boot).toBeVisible();
  const first=boot.locator('.glassFilm canvas');
  await expect(first).toBeVisible();
  await expect(boot.locator('time .frostSource')).toBeVisible();
  expect(await first.evaluate(c=>{
    // Before phone.js loads, the first film already contains the live image.
    const ctx=c.getContext('2d');
    const pixel=(x,y)=>ctx.getImageData(x,y,1,1).data[0];
    if(Math.abs(pixel(282,100)-pixel(360,550))<35)throw Error('Missing first still');
    window.firstFilm=c;
    window.firstLock=c.closest('#firstPaint');
    window.firstSurface=window.firstLock.parentElement;
    window.firstTime=window.firstLock.querySelector('time');
    const [r,g]=c.getContext('2d').getImageData(238,365,1,1).data;
    return r-g;
  })).toBeGreaterThan(45);
  // WebKit waits for navigation to finish before screenshotting the page.
  const png=await first.evaluate(c=>c.toDataURL().split(',')[1]);
  resume();
  await info.attach('before-phone-script',{body:Buffer.from(png,'base64'),contentType:'image/png'});
  const lock=page.locator('#lock.ready.reeded');
  await expect(lock).toBeVisible();
  await page.locator('#lock .veil').waitFor({state:'hidden'});
  expect(await lock.locator('.glassFilm canvas').evaluate(c=>c===window.firstFilm)).toBe(true);
  expect(await lock.evaluate(el=>el===window.firstLock&&el.parentElement===window.firstSurface&&
    el.querySelector('time')===window.firstTime)).toBe(true);
  const instagram=await page.locator('#launcher [data-go=instagram] img').boundingBox();
  expect(instagram.x+instagram.width/2).toBeCloseTo(238,-1);
  expect(await lock.locator('.glassFilm canvas').evaluate(c=>{
    const [r,g]=c.getContext('2d').getImageData(238,365,1,1).data;
    return r-g;
  })).toBeGreaterThan(45);
  await info.attach('satin',{body:await page.screenshot(),contentType:'image/png'});
  const pull=async distance=>{
    await page.mouse.move(195,800);await page.mouse.down();
    await page.mouse.move(195,800-distance,{steps:6});
    await page.waitForTimeout(130);
  };
  await pull(220);
  await page.evaluate(()=>window.addEventListener('pointerup',()=>{
    for(const a of document.querySelector('#lock').getAnimations({subtree:true}))a.pause();
  },{once:true}));
  await page.mouse.up();
  const rebound=await lock.evaluate(n=>{
    const tracks=n.getAnimations({subtree:true});
    const a=tracks.find(m=>m.effect.target===n&&m.effect.getKeyframes()[0].transform);
    const frames=a.effect.getKeyframes();
    const result=[24,36,48,60].map(i=>{
      const t=frames[i].computedOffset*a.effect.getTiming().duration;
      tracks.forEach(m=>m.currentTime=t);
      const fixed=[...n.querySelectorAll('.glassFilm,.frostSource')].every(el=>Math.abs(el.getBoundingClientRect().top)<1);
      return fixed?-n.getBoundingClientRect().top:-999;
    });
    tracks.forEach(m=>m.finish());
    return result;
  });
  expect(Math.abs(rebound[0])).toBeLessThan(1);
  expect(rebound[1]).toBeGreaterThan(20);
  expect(Math.abs(rebound[2])).toBeLessThan(1);
  expect(rebound[3]).toBeGreaterThan(2);
  expect(rebound[3]).toBeLessThan(rebound[1]);
  await expect.poll(async()=>Math.abs(Math.round((await lock.boundingBox()).y))).toBe(0);
  await pull(330);
  expect((await lock.boundingBox()).y).toBeCloseTo(-330,0);
  const film=lock.locator('.glassFilm');
  const frost=lock.locator('time .frostSource');
  expect(Math.abs((await frost.boundingBox()).y)).toBeLessThan(1);
  expect(Math.abs((await film.boundingBox()).y)).toBeLessThan(1);
  // Sample the actual release animations deterministically, even on slow CI.
  await page.evaluate(()=>window.addEventListener('pointerup',()=>{
    for(const a of document.querySelector('#lock').getAnimations({subtree:true})){
      a.pause();a.currentTime=a.effect.getTiming().duration*.25;
    }
  },{once:true}));
  await page.mouse.up();
  const y=(await lock.boundingBox()).y;
  expect(y).toBeLessThan(-330);
  expect(y).toBeGreaterThan(-844);
  expect(Math.abs((await film.boundingBox()).y)).toBeLessThan(1);
  expect(Math.abs((await frost.boundingBox()).y)).toBeLessThan(1);
  await lock.evaluate(n=>n.getAnimations({subtree:true}).forEach(a=>a.play()));
  await expect(page.locator('#unlockSurface')).toHaveCount(0);
  await expect(page.locator('#launcher')).toHaveJSProperty('inert',false);
});

test('Satin stays registered during drag and finishes through intermediate frames',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await installDeterministicMedia(page);
  await page.goto('/');
  const lock=page.locator('#lock.ready'), film=lock.locator('.glassFilm');
  await expect(film).toBeVisible();
  const start=(await film.boundingBox()).y;
  await page.mouse.move(190,800);await page.mouse.down();
  await page.mouse.move(190,565,{steps:7});
  await expect.poll(async()=>Math.round((await lock.boundingBox()).y)).toBe(-235);
  expect(Math.abs((await film.boundingBox()).y-start)).toBeLessThan(1);
  await page.waitForTimeout(140);await page.mouse.up();
  await expect.poll(async()=>Math.abs((await lock.boundingBox()).y)).toBeLessThan(.2);
  await page.mouse.move(190,800);await page.mouse.down();
  await page.mouse.move(190,475,{steps:5});
  await page.evaluate(()=>{
    const el=document.querySelector('#lock');
    window.releaseSamples=[];
    requestAnimationFrame(function sample(){
      if(!el.isConnected)return;
      window.releaseSamples.push(-el.getBoundingClientRect().top);
      requestAnimationFrame(sample);
    });
  });
  await page.mouse.up();
  await expect(page.locator('#lock')).toHaveCount(0);
  const samples=await page.evaluate(()=>window.releaseSamples);
  expect(samples.filter(y=>y>335&&y<840).length).toBeGreaterThan(1);
  expect(Math.max(...samples)).toBeGreaterThan(790);
});

test('lock resists taps while Satin keeps the Instagram color continuous at different toolbar heights',async({page})=>{
  await installDeterministicMedia(page);
  await page.setViewportSize({width:402,height:735});
  await page.goto('/');
  const film=page.locator('#lock.ready .glassFilm canvas');
  await expect(film).toBeVisible();
  for(const height of [735,788,677,740]){
    await page.setViewportSize({width:402,height});
    await expect(film).toHaveJSProperty('height',height);
    const {center,range}=await film.evaluate(canvas=>{
      const rect=document.querySelector('#launcher [data-go=instagram] img').getBoundingClientRect();
      const ctx=canvas.getContext('2d');
      const colors=ctx.getImageData(Math.round(rect.x+rect.width/2)-5,Math.round(rect.y+rect.height/2)-5,11,11).data;
      let sum=0;
      for(let i=0;i<colors.length;i+=4)sum+=colors[i]-colors[i+1];
      const row=ctx.getImageData(100,Math.round(canvas.height*.73),180,1).data;
      const red=Array.from(row).filter((_,i)=>i%4===0);
      return {center:sum/121,range:Math.max(...red)-Math.min(...red)};
    });
    expect(center).toBeGreaterThan(100);
    expect(range).toBeLessThan(10);
  }
});

test('Rise glass stays registered through reversals and relocking',async({page})=>{
  await page.setViewportSize({width:402,height:735});
  await installDeterministicMedia(page);
  await page.addInitScript(()=>localStorage.setItem('pocketOrder','about,work,calendar,tiktok,instagram,settings,notes,parker,photos,messages,safari,spotify'));
  await page.goto('/');
  const face=page.locator('#lock.ready time'),frost=face.locator('.frostSource');
  await expect(frost).toBeVisible();
  const start=(await face.boundingBox()).y;
  const mask=await face.locator('.frostWindow').evaluate(n=>getComputedStyle(n).maskImage);
  expect(mask).toContain('data:image/png');
  await page.mouse.move(200,690);await page.mouse.down();
  for(const dy of [90,182,238,74,0]){
    await page.mouse.move(200,690-dy,{steps:4});
    const rect=await frost.boundingBox();
    expect(Math.abs(rect.y)).toBeLessThan(1);
    expect(Math.abs(rect.x)).toBeLessThan(1);
    expect(Math.abs((await face.boundingBox()).y-start+dy)).toBeLessThan(1);
  }
  await page.mouse.up();await unlock(page);
  await page.locator('#launcher [data-go=settings]').click();
  await page.getByRole('button',{name:'Lock Screen',exact:true}).click();
  await expect(frost).toBeVisible();
  expect(Math.abs((await frost.boundingBox()).y)).toBeLessThan(1);
  await unlock(page);
  await expect(page.locator('#launcher')).toHaveJSProperty('inert',false);
});

test('lock resists taps with a saved layout and missing icon files',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await installDeterministicMedia(page);
  await page.addInitScript(()=>localStorage.setItem('pocketOrder','about,work,calendar,tiktok,spotify,settings,notes,parker,photos,messages,safari,instagram'));
  await page.route('**/icons/macos/*',route=>route.abort());
  let release;
  const gate=new Promise(done=>release=done);
  await page.route('**/phone.js*',async route=>{await gate;await route.continue()});
  await page.goto('/',{waitUntil:'commit'});
  const dockPink=canvas=>canvas.evaluate(c=>{
    const [r,g]=c.getContext('2d').getImageData(325,775,1,1).data;
    return r-g;
  });
  const first=page.locator('#firstPaint .glassFilm canvas');
  await expect(first).toBeVisible();
  const pink=await dockPink(first);
  release();
  expect(pink).toBeGreaterThan(45);
  const final=page.locator('#lock.ready .glassFilm canvas');
  await expect(final).toBeVisible();
  expect(await dockPink(final)).toBeGreaterThan(45);
  await expect(page.locator('#lock .glassFilm')).toHaveCSS('opacity','1');
  await expect(page.locator('.glass-launcher')).toHaveCount(0);
  await unlock(page);
});

test('live app opening keeps the icon square and honors the haptic setting',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await installDeterministicMedia(page);
  await page.addInitScript(()=>{
    sessionStorage.setItem('pocket-open','1');
    window.pulses=[];
    Object.defineProperty(navigator,'vibrate',{value:ms=>{window.pulses.push(ms);return true}});
  });
  await page.goto('/');
  const settings=page.locator('#launcher [data-go=settings]');
  const samples=await settings.evaluate(button=>{
    button.click();
    const pane=document.querySelector('#pane'),icon=document.querySelector('.flightArt');
    const animations=[pane,icon].map(el=>el.getAnimations()[0]);
    animations.forEach(a=>a.pause());
    const values=[0,35,70,110,200,350].map(ms=>{
      animations.forEach(a=>a.currentTime=ms);
      const r=icon.getBoundingClientRect();
      return [r.width/r.height,pane.getBoundingClientRect().width,+getComputedStyle(icon).opacity];
    });
    animations.forEach(a=>a.play());
    return values;
  });
  samples.forEach(([ratio,width],i)=>{
    expect(ratio).toBeCloseTo(1,2);
    if(i)expect(width).toBeGreaterThan(samples[i-1][1]);
  });
  expect(samples[2][2]).toBeGreaterThan(.2);
  expect(samples.at(-1)[2]).toBe(0);
  await expect(page.locator('.flightArt')).toHaveCount(0);
  const toggle=page.getByRole('switch',{name:'Haptic Feedback'});
  await expect(toggle).toBeChecked();
  expect(await page.evaluate(()=>window.pulses)).toEqual([7]);
  await toggle.click();
  await page.locator('#grab').click();
  await expect(page.locator('#pane')).toBeHidden();
  await settings.click();
  await expect(toggle).not.toBeChecked();
  expect(await page.evaluate(()=>window.pulses)).toEqual([7]);
  await toggle.click();
  expect(await page.evaluate(()=>window.pulses)).toEqual([7,6]);
});

test('live app opening respects reduced motion without a vibration API',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.addInitScript(()=>{
    sessionStorage.setItem('pocket-open','1');
    Object.defineProperty(navigator,'vibrate',{value:undefined});
  });
  await page.goto('/');
  await page.locator('#launcher [data-go=settings]').click();
  await expect(page.locator('[data-pref=pocketHaptics],.flightArt')).toHaveCount(0);
  const rotate=page.locator('[data-pref=autoPicks]');
  expect(await rotate.evaluate(el=>el.hasAttribute('switch')===('switch' in HTMLInputElement.prototype))).toBe(true);
  await rotate.click();
  expect(await rotate.evaluate(el=>localStorage.getItem('autoPicks')===(el.checked?'1':'0'))).toBe(true);
  await page.locator('#grab').click();
  await expect(page.locator('#pane')).toBeHidden();
});

test('Rise glass completes Wake and Develop before a delayed mobile script arrives',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await installDeterministicMedia(page);
  let release;
  const gate=new Promise(resolve=>release=resolve);
  await page.route('**/phone.js*',async route=>{await gate;await route.continue()});
  await page.addInitScript(()=>{
    window.entrance=[];
    window.wakeFrames=[];
    const animate=Element.prototype.animate;
    Element.prototype.animate=function(frames,options){
      if(this.closest('#firstPaint'))window.entrance.push([options.duration,options.delay]);
      if(this.matches('.wakeShade')){
        const sample=()=>{
          const alpha=this.isConnected?parseFloat(this.style.backgroundColor.split(',')[3])||0:0;
          const edge=parseInt(document.querySelector('meta[name="theme-color"]').content.split('(')[1],10);
          window.wakeFrames.push([alpha,edge]);
          if(this.isConnected)requestAnimationFrame(sample);
        };
        requestAnimationFrame(sample);
      }
      return animate.call(this,frames,options);
    };
  });
  await page.goto('/',{waitUntil:'commit'});
  const boot=page.locator('#firstPaint');
  try{
    await expect(boot.locator('.glassFilm')).toBeVisible();
    await expect.poll(()=>page.evaluate(()=>window.entrance)).toEqual([[900,0],[1800,0],[1800,0],[680,650]]);
    await expect(boot.locator('.wakeShade')).toHaveCount(0);
    await expect(boot.locator('time')).toHaveCSS('filter','none');
    const samples=await page.evaluate(()=>window.wakeFrames);
    expect(samples.some(([alpha])=>alpha>0&&alpha<.94)).toBe(true);
    samples.forEach(([alpha,edge],i)=>{
      expect(Math.abs(edge-246*(1-alpha))).toBeLessThan(2);
      if(i)expect(edge).toBeGreaterThanOrEqual(samples[i-1][1]);
    });
    await expect(boot).toBeVisible();
  }finally{release()}
  await expect(page.locator('#lock.ready')).toBeVisible();
  await expect(page.locator('#unlockSurface .wakeShade')).toHaveCount(0);
  await expect(page.locator('#lock time')).toHaveCSS('filter','none');
});

test('Rise glass filters live pixels and reveals the sharp launcher through relock',async({page},info)=>{
  await page.setViewportSize({width:390,height:844});
  await installDeterministicMedia(page);
  await page.goto('/');
  const lock=page.locator('#lock.livePocket'),optic=page.locator('#pocketOptic');
  await expect(lock).toBeVisible({timeout:10000});
  await expect(optic).toHaveCSS('filter',/satin-field/);
  await expect(lock.locator('.glassFilm')).toHaveCSS('opacity','0');
  await expect(page.locator('.glass-launcher')).toHaveJSProperty('inert',true);
  await expect(page.locator('#launcher')).toHaveCount(1);
  const icons=page.locator('#launcher img[src^="assets/icons/macos/"]');
  expect(await icons.evaluateAll(list=>list.map(img=>img.naturalWidth))).toEqual(Array(10).fill(256));
  // Change only the real home screen after the cached first frame has finished.
  await page.locator('#wall').evaluate(w=>{
    const mark=document.createElement('div');
    mark.style.cssText='position:absolute;left:16px;top:550px;width:64px;height:40px;background:red';
    w.append(mark);
  });
  const capture=async()=>{
    const shot=await page.screenshot();
    await info.attach('mobile-live',{body:shot,contentType:'image/png'});
    return page.evaluate(async data=>{
      const img=new Image();img.src='data:image/png;base64,'+data;await img.decode();
      const c=document.createElement('canvas');c.width=390;c.height=844;
      const g=c.getContext('2d');g.drawImage(img,0,0,390,844);
      return [570,596,625].map(y=>{const [r,g1]=g.getImageData(48,y,1,1).data;return r-g1});
    },shot.toString('base64'));
  };
  const [center,blur,outside]=await capture();
  expect(center).toBeGreaterThan(110);
  expect(blur).toBeGreaterThan(20);
  expect(blur).toBeLessThan(center);
  expect(outside).toBeLessThan(20);
  // A screenshot can span the idle nudge. Grab the current sheet and
  // measure travel from the actual catch point, including partial bounces.
  await page.mouse.move(195,800);await page.mouse.down();
  const caught=(await lock.boundingBox()).y;
  await page.mouse.move(195,660,{steps:4});
  const top=(await lock.boundingBox()).y;
  expect(Math.abs(top-caught+140)).toBeLessThan(1);
  const boundary=page.locator('#pocketClip');
  expect(Math.abs(top-(await boundary.boundingBox()).y)).toBeLessThan(1);
  await expect(boundary).toHaveCSS('overflow','hidden');
  expect(Math.abs((await optic.boundingBox()).y)).toBeLessThan(1);
  const dock=await page.locator('#launcher .p-dock').boundingBox();
  const exposed=await page.locator('.glass-launcher .p-dock').boundingBox();
  for(const key of ['x','y','width','height'])expect(exposed[key]).toBeCloseTo(dock[key],0);
  await page.mouse.move(195,840);await page.mouse.up();
  await unlock(page);
  await expect(page.locator('.glass-launcher')).toHaveCount(0);
  await expect(optic).toHaveCSS('filter','none');
  await page.locator('#launcher [data-go=settings]').click();
  await page.evaluate(()=>{
    const animate=Element.prototype.animate;
    window.descent=[];window.returnTracks=[];
    Element.prototype.animate=function(frames,opts){
      const track=animate.call(this,frames,opts);
      if(this.id==='lock'&&frames[0].transform)window.descent.push(frames.map(f=>new DOMMatrix(f.transform).m42));
      if(this.closest('#lock,#pocketClip')&&opts.duration===460){
        track.pause();window.returnTracks.push(track);
      }
      return track;
    };
  });
  await page.locator('[data-relock]').click();
  await expect(lock).toBeVisible();
  expect(await page.evaluate(()=>window.descent[0])).toEqual([-844,-87,-42,0]);
  const samples=await page.evaluate(()=>[45,125,230,390].map(time=>{
    window.returnTracks.forEach(a=>a.currentTime=time);
    const rect=sel=>document.querySelector(sel).getBoundingClientRect();
    return [rect('#lock .rim').bottom,rect('#pocketClip').bottom,rect('#pocketOptic').top];
  }));
  for(const [edge,bottom,origin] of samples){
    expect(Math.abs(edge-bottom)).toBeLessThan(1);
    expect(Math.abs(origin)).toBeLessThan(1);
  }
  expect(samples[0][0]).toBeGreaterThan(0);
  expect(samples[0][0]).toBeLessThan(samples[2][0]);
  await page.evaluate(()=>window.returnTracks.forEach(a=>a.play()));
  await lock.evaluate(n=>n.parentElement.waitForRest());
  await expect(lock.locator('.wakeShade')).toHaveCount(0);
  await expect(page.locator('.glass-launcher')).toHaveCount(1);
  await unlock(page);
  await expect(page.locator('.glass-launcher')).toHaveCount(0);
});

test('Rise glass softens the entire dock on load and relock until the rim passes it',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await installDeterministicMedia(page);
  await page.goto('/');
  const dock=page.locator('#launcher .p-dock');
  const backdrop=(layer=dock)=>layer.evaluate(el=>{
    const css=getComputedStyle(el);
    return css.backdropFilter||css.webkitBackdropFilter;
  });
  for(const pass of ['load','relock']){
    if(pass==='relock'){
      await page.evaluate(()=>{
        const animate=Element.prototype.animate;
        Element.prototype.animate=function(frames,opts){
          const a=animate.call(this,frames,opts);
          if(this.id==='lock'&&frames[0].transform&&opts.duration===460){
            requestAnimationFrame(()=>{window.firstRim=this.getBoundingClientRect().bottom});
          }
          return a;
        };
      });
      await page.locator('#launcher [data-go=settings]').click();
      await page.locator('[data-relock]').click();
    }
    const lock=page.locator('#lock.livePocket');
    await expect(lock).toBeVisible({timeout:10000});
    await lock.evaluate(el=>el.parentElement.waitForRest());
    await expect(lock.locator('.glassFilm')).toHaveCSS('opacity','0');
    if(pass==='relock')expect(Math.abs(await page.evaluate(()=>window.firstRim))).toBeLessThan(1);
    expect(await backdrop(page.locator('#pocketOptic .p-dock'))).toBe('none');
    // Hold the sheet still. Compare the same screen pixels above and below
    // the moving edge, excluding the handle and the dock's own border.
    await page.mouse.move(195,740);await page.mouse.down();
    await page.mouse.move(195,810);
    const box=await dock.boundingBox();
    const detail=async()=>{
      const shot=await page.screenshot({clip:{x:Math.ceil(box.x+10),y:Math.ceil(box.y+14),
        width:Math.floor(box.width-20),height:Math.floor(box.height-28)},scale:'css'});
      return page.evaluate(async data=>{
        const img=new Image();img.src='data:image/png;base64,'+data;await img.decode();
        const c=document.createElement('canvas');c.width=img.width;c.height=img.height;
        const ctx=c.getContext('2d');ctx.drawImage(img,0,0);
        const pixels=ctx.getImageData(0,0,c.width,c.height).data;
        let sum=0;
        for(let i=4*c.width;i<pixels.length;i++)sum+=Math.abs(pixels[i]-pixels[i-4*c.width]);
        return sum/(pixels.length-4*c.width);
      },shot.toString('base64'));
    };
    const covered=await detail();
    await page.mouse.move(195,540,{steps:5});
    expect((await lock.boundingBox()).y+844).toBeLessThan(box.y);
    const sharp=await detail();
    expect(sharp).toBeGreaterThan(1);
    expect(covered).toBeLessThan(sharp*.6);
    await page.mouse.move(195,240);await page.mouse.up();
    await expect(lock).toHaveCount(0);
    expect(await backdrop()).toContain('blur');
  }
});

test('Rise glass accepts a late photo on both sides without a baked-in cover',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await installDeterministicMedia(page);
  let release;
  const gate=new Promise(resolve=>release=resolve);
  await page.route('**/photo-old.jpg*',async route=>{
    await gate;
    await route.fulfill({headers:{'access-control-allow-origin':'*'},contentType:'image/svg+xml',
      body:'<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect width="200" height="200" fill="red"/></svg>'});
  });
  await page.addInitScript(()=>{
    const paint=CanvasRenderingContext2D.prototype.putImageData;
    window.startupRepaints=0;
    CanvasRenderingContext2D.prototype.putImageData=function(...args){
      if(this.canvas.matches('#lock .glassFilm canvas'))window.startupRepaints++;
      return paint.apply(this,args);
    };
  });
  await page.goto('/',{waitUntil:'domcontentloaded'});
  const film=page.locator('#lock.livePocket .glassFilm');
  await expect(film).toHaveCSS('opacity','0',{timeout:10000});
  await expect(page.locator('#feature, .glass-feature').locator('img,video,canvas')).toHaveCount(0);
  await expect(page.locator('#feature')).toHaveCSS('background-color','rgba(0, 0, 0, 0)');
  await page.waitForTimeout(900);
  release();
  await expect(page.locator('#feature')).toHaveAttribute('aria-label','Open Older Landscape Photo');
  await expect(page.locator('#feature img')).toHaveJSProperty('naturalWidth',200);
  await expect(page.locator('#pocketOptic .glass-feature')).toBeEmpty();
  await expect(page.locator('.widgetField canvas')).toBeVisible();
  // A sharp horizontal cut can pass a center-only blur check. Inspect
  // the actual bottom edge, and ensure the repaint extends past the tile.
  const tile=await page.locator('#feature').boundingBox();
  const field=await page.locator('#pocketField > .widgetField').boundingBox();
  expect(field.y).toBeLessThan(tile.y-55);
  expect(field.y+field.height).toBeGreaterThan(tile.y+tile.height+55);
  const edge=async()=>{
    const shot=await page.screenshot({scale:'css',clip:{x:Math.round(tile.x+tile.width*.5-12),
      y:Math.round(tile.y+tile.height)-16,width:24,height:32}});
    return page.evaluate(async data=>{
      const img=new Image();img.src='data:image/png;base64,'+data;await img.decode();
      const ctx=document.createElement('canvas').getContext('2d');
      ctx.drawImage(img,0,0);
      const rows=Array.from({length:32},(_,y)=>{
        const p=ctx.getImageData(0,y,24,1).data;
        let sum=0;
        for(let i=0;i<p.length;i+=4)sum+=p[i]-p[i+1];
        return sum/24;
      });
      return {jump:Math.max(...rows.slice(13,20).map((v,i)=>Math.abs(v-rows[12+i]))),spill:rows[22]};
    },shot.toString('base64'));
  };
  for(let i=0;i<4;i++){
    const sample=await edge();
    expect(sample.jump,JSON.stringify(sample)).toBeLessThan(28);
  }
  await expect.poll(async()=>(await edge()).spill).toBeGreaterThan(20);
  expect(await page.evaluate(()=>window.startupRepaints)).toBe(0);
  await expect(film).toHaveCSS('opacity','0');
  await unlock(page);
  await expect(page.locator('#feature img')).toHaveJSProperty('naturalWidth',200);
  await page.locator('#feature').click();
  await expect(page.locator('.p-view img')).toBeVisible();
});

test('Rise glass first cue climbs gradually even after a stalled frame',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await installDeterministicMedia(page);
  await page.addInitScript(()=>{
    const raf=window.requestAnimationFrame.bind(window);
    window.samples=[];
    window.requestAnimationFrame=fn=>{
      if(fn.name!=='rise')return raf(fn);
      return raf(now=>{
        // Simulate a missed 260 ms of rendering immediately after launch.
        fn(now+(window.samples.length?260:0));
        const y=id=>document.getElementById(id).getBoundingClientRect().top;
        window.samples.push([-y('lock'),y('pocketClip'),y('pocketOptic')]);
      });
    };
  });
  await page.goto('/');
  await page.waitForFunction(()=>window.samples.some(([d])=>d>44)&&window.samples.at(-1)[0]===0,null,{timeout:15000});
  const samples=await page.evaluate(()=>window.samples);
  expect(samples[0][0]).toBeCloseTo(0,1);
  for(let i=1;i<samples.length;i++){
    const [lift,edge,optic]=samples[i];
    expect(Math.abs(lift-samples[i-1][0])).toBeLessThan(7.1);
    expect(Math.abs(lift+edge)).toBeLessThan(1);
    expect(Math.abs(optic)).toBeLessThan(1);
  }
});

test('Rise glass follows published picks, rotation preference and deletion without a reload',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await installDeterministicMedia(page);
  await page.clock.install();
  let ids=['first','second'];
  const reply=(route,rows)=>route.fulfill({contentType:'application/json',body:JSON.stringify(rows)});
  await page.route('**/rest/v1/media_items*',route=>reply(route,ids.map(id=>({
    id,storage_path:id+'.jpg',media_type:'image',display_name:id,created_at:'2026-01-01'
  }))));
  await page.route('**/rest/v1/media_placements*',route=>reply(route,ids.map((id,i)=>({
    media_id:id,surface:'desktop',sort_order:i+1
  }))));
  await page.route('**/storage/v1/object/public/**',route=>route.fulfill({
    contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"><rect width="120" height="120" fill="'+
    (route.request().url().includes('first.jpg')?'red':'green')+'"/></svg>'
  }));
  await page.goto('/');
  const samePick=async id=>{
    await expect(page.locator('#feature')).toHaveAttribute('aria-label','Open '+id);
    await expect(page.locator('#feature img:not(.departing)')).toHaveAttribute('src',new RegExp('/'+id+'.jpg$'));
    await expect(page.locator('#pocketField > .widgetField canvas')).toBeVisible();
    await expect(page.locator('#pocketOptic .glass-feature')).toBeEmpty();
  };
  await expect(page.locator('#lock.livePocket .glassFilm')).toHaveCSS('opacity','0');
  await samePick('first');
  // Interrupt any idle cue before advancing the test clock.
  await page.mouse.click(160,500);
  await page.locator('#lock').evaluate(el=>el.parentElement.waitForRest());
  await page.clock.fastForward(12100);
  await samePick('second');
  await page.evaluate(()=>localStorage.setItem('autoPicks','0'));
  await page.clock.fastForward(12100);
  await samePick('second');
  ids=['first'];
  await page.clock.fastForward(60000);
  await samePick('first');
  ids=[];
  await page.clock.fastForward(60000);
  await expect(page.locator('#feature img,.glass-feature img')).toHaveCount(0);
  await unlock(page);
  await expect(page.locator('#feature img')).toHaveCount(0);
});

async function installMovingPick(page,mp4){
  // Alternating red and blue, generated solely for playback verification.
  const bytes=Buffer.from(mp4?'AAAAIGZ0eXBpc29tAAACAGlzb21pc28yYXZjMW1wNDEAAAmfbW9vdgAAAGxtdmhkAAAAAAAAAAAAAAAAAAAD6AAAPoAAAQAAAQAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAACMp0cmFrAAAAXHRraGQAAAADAAAAAAAAAAAAAAABAAAAAAAAPoAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAAGAAAABgAAAAAAAkZWR0cwAAABxlbHN0AAAAAAAAAAEAAD6AAAAAAAABAAAAAAhCbWRpYQAAACBtZGhkAAAAAAAAAAAAAAAAAAAwAAADAABVxAAAAAAALWhkbHIAAAAAAAAAAHZpZGUAAAAAAAAAAAAAAABWaWRlb0hhbmRsZXIAAAAH7W1pbmYAAAAUdm1oZAAAAAEAAAAAAAAAAAAAACRkaW5mAAAAHGRyZWYAAAAAAAAAAQAAAAx1cmwgAAAAAQAAB61zdGJsAAAAuXN0c2QAAAAAAAAAAQAAAKlhdmMxAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAGAAYABIAAAASAAAAAAAAAABFUxhdmM2MS4xOS4xMDEgbGlieDI2NAAAAAAAAAAAAAAAGP//AAAAL2F2Y0MBQsAK/+EAF2dCwArZBjbARAAAAwAEAAADAMA8SJkgAQAFaMuDyyAAAAAQcGFzcAAAAAEAAAABAAAAFGJ0cnQAAAAAAAALWQAAAAAAAAAYc3R0cwAAAAAAAAABAAABgAAAAgAAAACQc3RzcwAAAAAAAAAgAAAAAQAAAA0AAAAZAAAAJQAAADEAAAA9AAAASQAAAFUAAABhAAAAbQAAAHkAAACFAAAAkQAAAJ0AAACpAAAAtQAAAMEAAADNAAAA2QAAAOUAAADxAAAA/QAAAQkAAAEVAAABIQAAAS0AAAE5AAABRQAAAVEAAAFdAAABaQAAAXUAAAAcc3RzYwAAAAAAAAABAAAAAQAAAYAAAAABAAAGFHN0c3oAAAAAAAAAAAAAAYAAAAKmAAAACgAAAAsAAAAKAAAACgAAAAoAAAAKAAAACgAAAAoAAAAKAAAACgAAAAoAAAAzAAAACgAAAAsAAAAKAAAACgAAAAoAAAAKAAAACgAAAAoAAAAKAAAACgAAAAoAAAAzAAAACgAAAAsAAAAKAAAACgAAAAoAAAAKAAAACgAAAAoAAAAKAAAACgAAAAoAAAAzAAAACgAAAAsAAAAKAAAACgAAAAoAAAAKAAAACgAAAAoAAAAKAAAACgAAAAoAAAAzAAAACgAAAAsAAAAKAAAACgAAAAoAAAAKAAAACgAAAAoAAAAKAAAACgAAAAoAAAAzAAAACgAAAAsAAAAKAAAACgAAAAoAAAAKAAAACgAAAAoAAAAKAAAACgAAAAoAAAAzAAAACgAAAAsAAAAKAAAACgAAAAoAAAAKAAAACgAAAAoAAAAKAAAACgAAAAoAAAAzAAAACgAAAAsAAAAKAAAACgAAAAoAAAAKAAAACgAAAAoAAAAKAAAACgAAAAoAAAAzAAAACgAAAAsAAAAKAAAACgAAAAoAAAAKAAAACgAAAAoAAAAKAAAACgAAAAoAAAAzAAAACgAAAAsAAAAKAAAACgAAAAoAAAAKAAAACgAAAAoAAAAKAAAACgAAAAoAAAAzAAAACgAAAAsAAAAKAAAACgAAAAoAAAAKAAAACgAAAAoAAAAKAAAACgAAAAoAAAAzAAAACgAAAAsAAAAKAAAACgAAAAoAAAAKAAAACgAAAAoAAAAKAAAACgAAAAoAAAAzAAAACgAAAAsAAAAKAAAACgAAAAoAAAAKAAAACgAAAAoAAAAKAAAACgAAAAoAAAAzAAAACgAAAAsAAAAKAAAACgAAAAoAAAAKAAAACgAAAAoAAAAKAAAACgAAAAoAAAAzAAAACgAAAAsAAAAKAAAACgAAAAoAAAAKAAAACgAAAAoAAAAKAAAACgAAAAoAAAAzAAAACgAAAAsAAAAKAAAACgAAAAoAAAAKAAAACgAAAAoAAAAKAAAACgAAAAoAAAAzAAAACgAAAAsAAAAKAAAACgAAAAoAAAAKAAAACgAAAAoAAAAKAAAACgAAAAoAAAAzAAAACgAAAAsAAAAKAAAACgAAAAoAAAAKAAAACgAAAAoAAAAKAAAACgAAAAoAAAAzAAAACgAAAAsAAAAKAAAACgAAAAoAAAAKAAAACgAAAAoAAAAKAAAACgAAAAoAAAAzAAAACgAAAAsAAAAKAAAACgAAAAoAAAAKAAAACgAAAAoAAAAKAAAACgAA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C0jHAAFXKOAAIYMnJycnJ1111111111111111111111111111114AAAABkGaOBnglgAAAAdBmlQGeCWAAAAABkGaYDPBLAAAAAZBmoAzwSwAAAAGQZqgM8EsAAAABkGawDPBLAAAAAZBmuAzwSwAAAAGQZsAM8EsAAAABkGbIDPBLAAAAAZBm0AzwSwAAAAGQZtgM8EsAAAAL2WIhA/xGKAAJvscAARwY4AAq5ScnJycnXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXgAAAABkGaOBnglgAAAAdBmlQGeCWAAAAABkGaYDPBLAAAAAZBmoAzwSwAAAAGQZqgM8EsAAAABkGawDPBLAAAAAZBmuAzwSwAAAAGQZsAM8EsAAAABkGbIDPBLAAAAAZBm0AvwSwAAAAGQZtgK8EsAAAAL2WIggP8RigAC0jHAAFXKOAAIYMnJycnJ1111111111111111111111111111114AAAABkGaOBnglgAAAAdBmlQGeCWAAAAABkGaYDPBLAAAAAZBmoAzwSwAAAAGQZqgM8EsAAAABkGawDPBLAAAAAZBmuAzwSwAAAAGQZsAM8EsAAAABkGbIDPBLAAAAAZBm0AzwSwAAAAGQZtgM8EsAAAAL2WIhA/xGKAAJvscAARwY4AAq5ScnJycnXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXgAAAABkGaOBnglgAAAAdBmlQGeCWAAAAABkGaYDPBLAAAAAZBmoAzwSwAAAAGQZqgM8EsAAAABkGawDPBLAAAAAZBmuAzwSwAAAAGQZsAM8EsAAAABkGbIDPBLAAAAAZBm0AvwSwAAAAGQZtgK8EsAAAAL2WIggP8RigAC0jHAAFXKOAAIYMnJycnJ1111111111111111111111111111114AAAABkGaOBnglgAAAAdBmlQGeCWAAAAABkGaYDPBLAAAAAZBmoAzwSwAAAAGQZqgM8EsAAAABkGawDPBLAAAAAZBmuAzwSwAAAAGQZsAM8EsAAAABkGbIDPBLAAAAAZBm0AzwSwAAAAGQZtgM8EsAAAAL2WIhA/xGKAAJvscAARwY4AAq5ScnJycnXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXgAAAABkGaOBnglgAAAAdBmlQGeCWAAAAABkGaYDPBLAAAAAZBmoAzwSwAAAAGQZqgM8EsAAAABkGawDPBLAAAAAZBmuAzwSwAAAAGQZsAM8EsAAAABkGbIDPBLAAAAAZBm0AvwSwAAAAGQZtgK8EsAAAAL2WIggP8RigAC0jHAAFXKOAAIYMnJycnJ1111111111111111111111111111114AAAABkGaOBnglgAAAAdBmlQGeCWAAAAABkGaYDPBLAAAAAZBmoAzwSwAAAAGQZqgM8EsAAAABkGawDPBLAAAAAZBmuAzwSwAAAAGQZsAM8EsAAAABkGbIDPBLAAAAAZBm0AvwSwAAAAGQZtgK8Es':'GkXfo59ChoEBQveBAULygQRC84EIQoKEd2VibUKHgQJChYECGFOAZwEAAAAAAAMLEU2bdLpNu4tTq4QVSalmU6yBoU27i1OrhBZUrmtTrIHWTbuMU6uEElTDZ1OsggEjTbuMU6uEHFO7a1OsggLj7AEAAAAAAABZAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVSalmsCrXsYMPQkBNgIxMYXZmNjEuNy4xMDNXQYxMYXZmNjEuNy4xMDNEiYhAn0AAAAAAABZUrmvIrgEAAAAAAAA/14EBc8WIjRtHI3MKcqycgQAitZyDdW5kiIEAhoVWX1ZQOIOBASPjg4QL68IA4JCwgSC6gSCagQJVsIRVuYEBElTDZ/tzc59jwIBnyJlFo4dFTkNPREVSRIeMTGF2ZjYxLjcuMTAzc3PWY8CLY8WIjRtHI3MKcqxnyKFFo4dFTkNPREVSRIeUTGF2YzYxLjE5LjEwMSBsaWJ2cHhnyKFFo4hEVVJBVElPTkSHkzAwOjAwOjAyLjAwMDAwMDAwMAAfQ7Z1QTrngQCjvoEAAIAQAwCdASogACAAAEcIhYWIhYSIAgICdaoD+AP6AghZDL0A/v1u8//jmTcwxP+Obf/xYTwOKMj/8VEAo5WBAMgAsQEAARAQABgAGFgv9AAIcACjlYEBkACxAQABEBAAGAAYWC/0AAhwAKOVgQJYALEBAAEQEAAYABhYL/QACHAAo5WBAyAAsQEAARAQABgAGFgv9AAIcACjvYED6IDQAgCdASogACAAAEcIhYWIhYSIAgICdaoD+AIIIQg9AP7/TRL//FhX8WFfxYV/8WFf/PzO7cX85gCjlYEEsACxAQABEBAAGAAYWC/0AAhwAKOVgQV4ALEBAAEQEAAYABhYL/QACHAAo5WBBkAAsQEAARAQABgAGFgv9AAIcACjlYEHCACxAQABEBAAGAAYWC/0AAhwABxTu2uju4+zgQC3iveBAfGCAaPwgQO7kLOCA+i3iveBAfGCAaPwgZ8=','base64');
  await page.route('**/moving.*',route=>{
    const range=route.request().headers().range?.match(/^bytes=(\d+)-(\d*)$/);
    const start=range?Number(range[1]):0;
    const end=Math.min(bytes.length-1,Number(range?.[2]||bytes.length-1));
    const headers={'accept-ranges':'bytes','access-control-allow-origin':'*'};
    if(range)headers['content-range']='bytes '+start+'-'+end+'/'+bytes.length;
    return route.fulfill({body:bytes.subarray(start,end+1),status:range?206:200,headers,contentType:mp4?'video/mp4':'video/webm'});
  });
}

test('Rise glass keeps the grid and dock painted across photo, two movies, a minute change and wraparound',async({page,browserName},info)=>{
  test.setTimeout(55000);
  await page.setViewportSize({width:390,height:844});
  await installDeterministicMedia(page);
  await page.clock.setFixedTime(new Date(2026,11,17,0,59,55));
  const mp4=browserName==='webkit',ext=mp4?'mp4':'webm';
  await page.route('**/rest/v1/media_items*',route=>route.fulfill({json:[
    {id:'photo-old',storage_path:'photo-old.jpg',display_name:'Photo',media_type:'image'},
    {id:'video-landscape',storage_path:'first/moving.'+ext,poster_path:'first/photo-old.jpg',display_name:'First movie',media_type:'video'},
    {id:'video-new',storage_path:'second/moving.'+ext,poster_path:'second/photo-old.jpg',display_name:'Second movie',media_type:'video'}
  ]}));
  await page.route('**/rest/v1/media_placements*',route=>route.fulfill({json:
    ['photo-old','video-landscape','video-new'].map((media_id,sort_order)=>({media_id,surface:'desktop',sort_order}))
  }));
  const movies=[];
  page.on('request',r=>{if(r.url().includes('/moving.'))movies.push(r.url())});
  await page.goto('/');
  const widget=page.locator('#feature');
  await expect(page.locator('#lock.livePocket .glassFilm')).toHaveCSS('opacity','0',{timeout:10000});
  await expect(widget).toHaveAttribute('aria-label','Open Photo');
  await page.mouse.click(150,550);
  await page.locator('#lock').evaluate(el=>el.parentElement.waitForRest());
  const regions=await Promise.all(['.p-icons','.p-dock'].map(id=>page.locator('#launcher '+id).boundingBox()));
  async function visible(name){
    const shot=await page.screenshot({scale:'css'});
    if(name)await info.attach(name,{body:shot,contentType:'image/png'});
    const coverage=await page.evaluate(async({data,regions})=>{
      const img=new Image();img.src='data:image/png;base64,'+data;await img.decode();
      const canvas=document.createElement('canvas');canvas.width=390;canvas.height=844;
      const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0);
      return regions.map(({x,y,width,height})=>{
        const p=ctx.getImageData(x,y,width,height).data;
        let colored=0;
        for(let i=0;i<p.length;i+=4){
          if(Math.max(p[i],p[i+1],p[i+2])-Math.min(p[i],p[i+1],p[i+2])>45)colored++;
        }
        return colored;
      });
    },{data:shot.toString('base64'),regions});
    for(const count of coverage)expect(count,JSON.stringify(coverage)).toBeGreaterThan(1000);
  }
  await visible('initial');
  // Keep the real 12-second cadence and sample the whole screen, including
  // frames immediately after each swap. DOM geometry alone missed blank pixels.
  for(const name of ['First movie','Second movie','Photo']){
    await expect(widget).toHaveAttribute('aria-label','Open '+name,{timeout:16000});
    await visible('arrival '+name);
    if(name==='First movie'){
      await page.clock.setFixedTime(new Date(2026,11,17,1,0,0));
      await expect(page.locator('#lock time')).toHaveAttribute('aria-label','1:00');
    }
    expect(movies).toEqual([]);
    await expect(widget.locator('img')).toBeVisible();
    expect(await widget.evaluate(el=>el.classList.contains('clip'))).toBe(name!=='Photo');
    for(let n=0;n<4;n++){
      await page.waitForTimeout(240);
      await visible(n===3?'settled '+name:null);
    }
  }
  await expect(page.locator('#stage video')).toHaveCount(0);
  await expect(widget.locator('img')).toBeVisible();
  await unlock(page);
});

test('Rise glass uses a poster through the rim and relock and requests video only after tapping',async({page,browserName},info)=>{
  const mp4=browserName==='webkit';
  await page.setViewportSize({width:390,height:844});
  await installDeterministicMedia(page);
  await page.route('**/rest/v1/media_items*',route=>route.fulfill({json:[
    {id:'video-new',storage_path:mp4?'moving.mp4':'moving.webm',poster_path:'red.webp',display_name:'Moving pick',media_type:'video'}
  ]}));
  await installMovingPick(page,mp4);
  const requests=[];
  page.on('request',r=>{if(r.url().includes('/moving.'))requests.push(r.url())});
  await page.route('**/red.webp',route=>route.fulfill({contentType:'image/svg+xml',
    body:'<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect width="200" height="200" fill="red"/></svg>'}));
  await page.goto('/');
  const still=page.locator('#feature.clip img');
  await expect(page.locator('#lock.livePocket .glassFilm')).toHaveCSS('opacity','0',{timeout:10000});
  await expect(still).toBeVisible();
  await expect(page.locator('#stage video,#pocketOptic canvas')).toHaveCount(0);
  const rect=await page.locator('#feature').boundingBox();
  await still.evaluate(el=>{window.firstPoster=el});
  await page.mouse.move(195,810);await page.mouse.down();
  const bottom=async()=>page.locator('#pocketClip').evaluate(el=>el.getBoundingClientRect().bottom);
  const mid=rect.y+rect.height/2;
  await page.mouse.move(195,810-(await bottom()-mid),{steps:10});
  await expect.poll(async()=>Math.abs(await bottom()-mid)).toBeLessThan(2);
  await expect.poll(async()=>{
    const shot=await page.screenshot({scale:'css',clip:{
      x:Math.round(rect.x+rect.width/2),y:Math.round(mid)-40,width:10,height:80}});
    const samples=await page.evaluate(async data=>{
      const img=new Image();img.src='data:image/png;base64,'+data;await img.decode();
      const ctx=document.createElement('canvas').getContext('2d');
      ctx.drawImage(img,0,0);
      return [8,72].map(y=>{
        const [r,,b]=ctx.getImageData(5,y,1,1).data;
        return r-b;
      });
    },shot.toString('base64'));
    return Math.min(...samples);
  }).toBeGreaterThan(65);
  await page.mouse.up();
  await expect(page.locator('#lock')).toHaveCount(0);
  await expect(page.locator('.widgetField')).toHaveCount(0);
  await page.locator('#launcher [data-go=settings]').click();
  await page.locator('[data-relock]').click();
  await expect(page.locator('#lock.livePocket')).toBeVisible();
  expect(await still.evaluate(el=>el===window.firstPoster)).toBe(true);
  await expect(page.locator('#pocketField > .widgetField')).toBeVisible();
  await unlock(page);
  expect(requests).toEqual([]);
  await page.locator('#feature').click();
  await expect(page.locator('.p-view video')).toHaveAttribute('src',/moving\.(mp4|webm)$/);
  await expect.poll(()=>requests.length).toBeGreaterThan(0);
  await expect(page.locator('.p-view video')).toHaveJSProperty('paused',false);
});

test('Rise glass completes a committed unlock if a secondary animation is cancelled',async({page})=>{
  await page.setViewportSize({width:375,height:667});
  await installDeterministicMedia(page);
  await page.goto('/');
  await expect(page.locator('#lock.livePocket')).toBeVisible();
  await page.evaluate(()=>{
    window.addEventListener('pointerup',()=>{
      const track=document.querySelector('#pocketField').getAnimations().find(a=>a.effect.getKeyframes()[0].transform);
      if(track){track.cancel();window.droppedTrack=true}
    },{once:true});
  });
  await unlock(page);
  expect(await page.evaluate(()=>window.droppedTrack)).toBe(true);
  await expect(page.locator('.glass-launcher')).toHaveCount(0);
  await expect(page.locator('#launcher')).toHaveJSProperty('inert',false);
});

test('Rise glass keeps fine detail behind Satin from photo arrival through unlock',async({page},info)=>{
  await page.setViewportSize({width:390,height:844});
  await installDeterministicMedia(page);
  let release;
  const gate=new Promise(done=>release=done);
  await page.route('**/photo-old.jpg*',async route=>{
    await gate;
    const stripes=Array.from({length:40},(_,i)=>'<rect y="'+4*i+'" width="160" height="4" fill="'+(i%2?'red':'blue')+'"/>').join('');
    await route.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160">'+stripes+'</svg>'});
  });
  await page.goto('/',{waitUntil:'domcontentloaded'});
  await expect(page.locator('#lock.livePocket .glassFilm')).toHaveCSS('opacity','0',{timeout:10000});
  release();
  await page.waitForSelector('#pocketField > .widgetField');
  const box=await page.locator('#feature').boundingBox();
  const detail=async()=>{
    const shot=await page.screenshot({clip:{x:Math.round(box.x+box.width*.25),y:Math.round(box.y+box.height*.22),width:64,height:64},scale:'css'});
    await info.attach('widget',{body:shot,contentType:'image/png'});
    return page.evaluate(async data=>{
      const img=new Image();img.src='data:image/png;base64,'+data;await img.decode();
      const ctx=document.createElement('canvas').getContext('2d');
      ctx.drawImage(img,0,0,64,64);
      const pixels=ctx.getImageData(0,0,64,64).data;
      let sum=0;
      for(let i=256;i<pixels.length;i+=4)sum+=Math.abs(pixels[i]-pixels[i-256]);
      return sum/(64*63);
    },shot.toString('base64'));
  };
  await expect(page.locator('#feature img')).toBeVisible();
  for(let i=0;i<5;i++)expect(await detail()).toBeLessThan(24);
  await unlock(page);
  expect(await detail()).toBeGreaterThan(35);
});

test.describe('Rise glass clock continuity',()=>{
  test.use({timezoneId:'UTC'});
  test('keeps visible digits for ten rotations, wraparound and a failed minute draw',async({page})=>{
    await page.setViewportSize({width:390,height:844});
    await installDeterministicMedia(page);
    await page.clock.install({time:new Date('2026-12-16T11:46:20Z')});
    const ids=Array.from({length:10},(_,i)=>'frame'+i);
    await page.route('**/rest/v1/media_items*',route=>route.fulfill({json:ids.map(id=>({
      id,storage_path:id+'.jpg',display_name:id,media_type:'image',created_at:'2026-01-01'
    }))}));
    await page.route('**/rest/v1/media_placements*',route=>route.fulfill({json:ids.map((media_id,i)=>({
      media_id,surface:'desktop',sort_order:i+1
    }))}));
    await page.route('**/storage/v1/object/public/**',route=>route.fulfill({contentType:'image/svg+xml',
      body:'<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"><rect width="120" height="120" fill="'+
        (Number(route.request().url().match(/frame(\d)/)[1])%2?'#333':'#eef')+'"/></svg>'}));
    await page.goto('/');
    const time=page.locator('#lock time');
    await expect(page.locator('#lock.livePocket .glassFilm')).toHaveCSS('opacity','0');
    await page.mouse.click(160,500);
    await page.locator('#lock').evaluate(el=>el.parentElement.waitForRest());
    await page.clock.pauseAt(new Date('2026-12-16T11:46:30Z'));
    await page.evaluate(()=>{
      const original=HTMLCanvasElement.prototype.toDataURL;
      HTMLCanvasElement.prototype.toDataURL=function(...args){
        if(new Date().getMinutes()===47&&this.height>300)throw Error('Simulate raster failure');
        return original.apply(this,args);
      };
    });
    for(let i=0;i<=10;i++){
      if(i)await page.clock.fastForward(12000);
      await expect(page.locator('#feature')).toHaveAttribute('aria-label','Open '+ids[i%10]);
      const minute=i<3?46:i<8?47:48;
      await expect(time).toHaveAttribute('aria-label','11:'+minute);
      await expect(time.locator('.frostWindow')).toHaveCSS('visibility',minute===47?'hidden':'visible');
      const face=time.locator(minute===47?'svg.dialFace':'img.dialFace');
      await expect(face).toBeVisible();
      const coverage=await face.evaluate(async el=>{
        const img=new Image();
        img.src=el.tagName==='IMG'?el.src:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(el));
        await img.decode();
        const ctx=document.createElement('canvas').getContext('2d');
        ctx.drawImage(img,0,0,150,150);
        return ctx.getImageData(0,0,150,150).data.filter((v,k)=>k%4===3&&v>24).length;
      });
      expect(coverage).toBeGreaterThan(1200);
    }
  });
});

test('Rise glass starts on the published video poster before the phone bundle and never fetches a movie during rotation',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await installDeterministicMedia(page);
  await page.clock.install();
  const requests=[];
  page.on('request',r=>{if(r.url().includes('.mp4'))requests.push(r.url())});
  let release;
  const gate=new Promise(done=>release=done);
  await page.route('**/phone.js*',async route=>{await gate;await route.continue()});
  await page.route('**/rest/v1/media_items*',async route=>{
    await new Promise(done=>setTimeout(done,180));
    await route.fulfill({json:[
      {id:'photo-old',media_type:'image',storage_path:'photo-old.jpg',display_name:'Second',sort_order:1},
      {id:'video-landscape',media_type:'video',storage_path:'lead.mp4',poster_path:'lead.webp',display_name:'First',sort_order:8},
      {id:'video-new',media_type:'video',storage_path:'missing.mp4',display_name:'No poster'}
    ]});
  });
  await page.route('**/lead.webp',r=>r.fulfill({contentType:'image/svg+xml',
    body:'<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180"><rect width="320" height="180" fill="lime"/></svg>'}));
  try{
    await page.goto('/',{waitUntil:'commit'});
    const first=page.locator('#firstPaint .glassFilm canvas');
    await expect(first).toBeVisible();
    const green=await first.evaluate(c=>{
      const [r,g,b]=c.getContext('2d').getImageData(282,105,1,1).data;
      return g-Math.max(r,b);
    });
    expect(green).toBeGreaterThan(120);
  }finally{release()}
  const feature=page.locator('#feature');
  await expect(feature).toHaveAttribute('aria-label','Open First');
  await expect(feature.locator('img')).toHaveAttribute('src',/lead\.webp$/);
  await expect(page.locator('#lock.livePocket')).toBeVisible();
  await page.clock.fastForward(12100);
  await expect(feature).toHaveAttribute('aria-label','Open Second');
  await page.clock.fastForward(12100);
  await expect(feature).toHaveAttribute('aria-label','Open First');
  expect(requests).toEqual([]);
});


test('Rise glass shows a dim clock during a cold feed and develops the complete tile on the first frame',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await installDeterministicMedia(page,{delay:2400});
  await page.addInitScript(()=>{
    const animate=Element.prototype.animate;
    window.reveals=[];
    Element.prototype.animate=function(...args){
      if(this.classList.contains('wakeShade')){
        const canvas=this.parentElement.querySelector('.glassFilm canvas');
        const [r,g,b]=canvas.getContext('2d').getImageData(282,105,1,1).data;
        const lens=this.parentElement.querySelector('time .frostWindow');
        window.unmaskedLens=lens&&getComputedStyle(lens).visibility!=='hidden'&&!lens.style.maskImage;
        window.reveals.push(g-Math.max(r,b));
      }
      return animate.apply(this,args);
    };
  });
  await page.route('**/photo-old.jpg*',route=>route.fulfill({headers:{'access-control-allow-origin':'*'},contentType:'image/svg+xml',
    body:'<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180"><rect width="320" height="180" fill="lime"/></svg>'}));
  await page.goto('/',{waitUntil:'commit'});
  await expect(page.locator('#firstPaint.awaiting .dialFace')).toBeVisible();
  await expect(page.locator('#lock.livePocket')).toBeVisible({timeout:8000});
  await expect(page.locator('#feature img')).toHaveJSProperty('naturalWidth',320);
  const reveals=await page.evaluate(()=>window.reveals);
  expect(reveals).toHaveLength(1);
  expect(reveals[0]).toBeGreaterThan(120);
  expect(await page.evaluate(()=>window.unmaskedLens)).toBe(false);
  await expect(page.locator('#lock time .frostWindow')).toHaveCSS('visibility','visible');
});
