import { expect, test } from "@playwright/test";
import { installDeterministicMedia, openDesktop, openDesktopApp } from "./fixtures.js";

test.beforeEach(async ({ page }) => {
  await installDeterministicMedia(page);
  await openDesktop(page);
});

test("opens and closes every desktop app without a page error", async ({ page }) => {
  test.setTimeout(60_000);
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  const appIds = ["about", "work", "settings", "messages", "photos", "instagram", "safari", "notes", "terminal", "spotify"];

  for (const appId of appIds) {
    const window = await openDesktopApp(page, appId);
    await page.waitForTimeout(220);
    const geometry = await window.evaluate((windowElement) => {
      const rect = windowElement.getBoundingClientRect();
      const desktop = document.querySelector("#desktop").getBoundingClientRect();
      const dock = document.querySelector(".dock-wrap").getBoundingClientRect();
      const workArea = { left:desktop.left+16, right:desktop.right-16, top:desktop.top+16, bottom:dock.top-16 };
      return {
        centerDeltaX:Math.abs((rect.left+rect.width/2)-(workArea.left+(workArea.right-workArea.left)/2)),
        centerDeltaY:Math.abs((rect.top+rect.height/2)-(workArea.top+(workArea.bottom-workArea.top)/2)),
        clearsDock:rect.bottom <= workArea.bottom+.5,
        fullHeightBody:Math.abs(windowElement.querySelector(".window-body").getBoundingClientRect().height-windowElement.clientHeight) < 1,
        hiddenLegacyTitle:getComputedStyle(windowElement.querySelector(".window-title")).display === "none"
      };
    });
    expect(geometry.centerDeltaX).toBeLessThan(2);
    expect(geometry.centerDeltaY).toBeLessThan(2);
    expect(geometry.clearsDock).toBe(true);
    expect(geometry.fullHeightBody).toBe(true);
    expect(geometry.hiddenLegacyTitle).toBe(true);

    const drag = await window.evaluate((windowElement) => {
      const rect = windowElement.getBoundingClientRect();
      const dock = document.querySelector(".dock-wrap").getBoundingClientRect();
      const y = rect.top+28;
      let x = null;
      for (let candidate = rect.right-18; candidate >= rect.left+140; candidate -= 12) {
        const target = document.elementFromPoint(candidate, y);
        if (!target?.closest(".traffic-lights,button,input,textarea,a,iframe,[contenteditable='true']")) {
          x = candidate;
          break;
        }
      }
      return { x, y, top:rect.top, bottom:rect.bottom, dockTop:dock.top };
    });
    expect(drag.x, `${appId} has a draggable point in its full-width top band`).not.toBeNull();
    const dragDistance = Math.max(70, drag.dockTop-drag.bottom+40);
    await page.mouse.move(drag.x, drag.y);
    await page.mouse.down();
    await page.mouse.move(drag.x, drag.y+dragDistance, { steps:5 });
    await page.mouse.up();
    const moved = await window.boundingBox();
    expect(moved.y, `${appId} moves from its top band`).toBeGreaterThan(drag.top+40);
    expect(moved.y+moved.height, `${appId} can move behind the Dock`).toBeGreaterThan(drag.dockTop+20);

    await page.mouse.move(drag.x, moved.y+28);
    await page.mouse.down();
    await page.mouse.move(drag.x, moved.y+28-dragDistance, { steps:5 });
    await page.mouse.up();

    const trafficGap = await window.locator(".traffic-lights").evaluate((controls) => {
      const rect = controls.getBoundingClientRect();
      return { x:rect.right-8, y:rect.top+rect.height/2 };
    });
    const beforeTrafficDrag = await window.boundingBox();
    await page.mouse.move(trafficGap.x, trafficGap.y);
    await page.mouse.down();
    await page.mouse.move(trafficGap.x+52, trafficGap.y+24, { steps:5 });
    await page.mouse.up();
    const afterTrafficDrag = await window.boundingBox();
    expect(afterTrafficDrag.x, `${appId} drags from blank space beside its traffic lights`).toBeGreaterThan(beforeTrafficDrag.x+35);
    expect(afterTrafficDrag.y, `${appId} drags vertically from its traffic-light lane`).toBeGreaterThan(beforeTrafficDrag.y+12);
    await window.locator('[data-window-action="close"]').click();
    await expect(window).toHaveCount(0);
  }

  expect(pageErrors).toEqual([]);
});

test("lets a window move mostly offscreen while keeping a recovery grip", async ({ page }) => {
  const instagramWindow = await openDesktopApp(page, "instagram");
  const initial = await instagramWindow.boundingBox();
  const start = { x:initial.x+initial.width-24, y:initial.y+28 };
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(36, start.y, { steps:8 });
  await page.mouse.up();

  const moved = await instagramWindow.boundingBox();
  expect(moved.x).toBeLessThan(0);
  expect(moved.x+moved.width).toBeGreaterThanOrEqual(95);
  expect(moved.x+moved.width).toBeLessThanOrEqual(97);
});

test("renders mixed desktop photos and posterless videos together", async ({ page }) => {
  const files = page.locator("#desktopPhotos .photo-file");
  await expect(files).toHaveCount(3);
  await expect(page.locator('#desktopPhotos .photo-file[data-media-type="image"]')).toHaveCount(1);
  await expect(page.locator('#desktopPhotos .photo-file[data-media-type="video"]')).toHaveCount(2);
  await expect(page.locator('#desktopPhotos .photo-file[data-media-type="video"] video')).toHaveCount(2);
  const cards = await files.evaluateAll((items) => items.map((item) => ({
    width: getComputedStyle(item).width,
    previewRatio: getComputedStyle(item.querySelector(".photo-paper > img, .photo-paper > video")).aspectRatio
  })));
  expect(new Set(cards.map((card) => card.width)).size).toBe(1);
  expect(cards.every((card) => card.previewRatio === "1 / 1")).toBe(true);
});

test("opens desktop video at its true ratio and keeps that ratio while resizing", async ({ page }) => {
  await page.locator('#desktopPhotos .photo-file[data-photo-id="video-new"]').dblclick();
  const mediaWindow = page.locator("#windows .media-window-video");
  await expect(mediaWindow).toBeVisible();

  const initial = await mediaWindow.boundingBox();
  expect(Math.abs(initial.width / initial.height - 1080 / 1920)).toBeLessThan(.01);

  const handle = mediaWindow.locator('[data-resize="se"]');
  const handleBox = await handle.boundingBox();
  await page.mouse.move(handleBox.x + 2, handleBox.y + 2);
  await page.mouse.down();
  await page.mouse.move(handleBox.x - 55, handleBox.y - 25, { steps: 5 });
  await page.mouse.up();
  const resized = await mediaWindow.boundingBox();
  expect(Math.abs(resized.width / resized.height - 1080 / 1920)).toBeLessThan(.01);

  await expect(mediaWindow.locator(".video-muted-slash")).toBeVisible();
  await page.mouse.move(5, 5);
  await expect(mediaWindow.locator(".window-titlebar")).toHaveCSS("opacity", "0");
  await mediaWindow.hover();
  await expect(mediaWindow.locator(".window-titlebar")).toHaveCSS("opacity", "1");

  await mediaWindow.locator('[data-window-action="zoom"]').click();
  await expect(page.locator(".media-viewer:fullscreen")).toHaveCount(1);
  await page.evaluate(() => document.exitFullscreen());
  await expect(page.locator(".media-viewer:fullscreen")).toHaveCount(0);
  const afterFullscreen = await mediaWindow.boundingBox();
  expect(Math.abs(afterFullscreen.width / afterFullscreen.height - 1080 / 1920)).toBeLessThan(.01);
});

test("keeps a landscape video frame stable while controls appear and hide", async ({ page }) => {
  await page.locator('#desktopPhotos .photo-file[data-photo-id="video-landscape"]').dblclick();
  const mediaWindow = page.locator("#windows .media-window-video");
  await expect(mediaWindow).toBeVisible();
  await page.waitForTimeout(300);
  const before = await mediaWindow.locator(".apple-video-element").boundingBox();
  expect(Math.abs(before.width / before.height - 1920 / 1080)).toBeLessThan(.01);

  await page.mouse.move(before.x+before.width/2, before.y+before.height/2);
  await page.waitForTimeout(1800);
  const after = await mediaWindow.locator(".apple-video-element").boundingBox();
  expect(Math.abs(after.x-before.x)).toBeLessThan(1.1);
  expect(Math.abs(after.y-before.y)).toBeLessThan(1.1);
  expect(Math.abs(after.width-before.width)).toBeLessThan(1.1);
  expect(Math.abs(after.height-before.height)).toBeLessThan(1.1);
  await expect(mediaWindow.locator(".apple-video-element")).toHaveCSS("transform", "none");
  expect(await mediaWindow.locator(".apple-video-element").evaluate((video) => getComputedStyle(video).getPropertyValue("dynamic-range-limit"))).toBe("standard");
});

test("uses decoded media dimensions, centers above the Dock, and restores them after fullscreen", async ({ page }) => {
  await page.locator('#desktopPhotos .photo-file[data-photo-id="photo-old"]').dblclick();
  const mediaWindow = page.locator('#windows [data-app-window="media-photo-old"]');
  const image = mediaWindow.locator(".media-viewer > img");
  await expect(image).toHaveJSProperty("complete", true);
  await expect.poll(async () => (await image.evaluate((node) => node.naturalWidth))).toBe(800);

  const assertGeometry = async () => {
    const geometry = await page.evaluate(() => {
      const win = document.querySelector('[data-app-window="media-photo-old"]');
      const desktop = document.querySelector("#desktop");
      const dock = document.querySelector(".dock-wrap");
      const winRect = win.getBoundingClientRect();
      const desktopRect = desktop.getBoundingClientRect();
      const dockRect = dock.getBoundingClientRect();
      const workTop = desktopRect.top + 16;
      const workBottom = dockRect.top - 16;
      return {
        ratio: winRect.width / winRect.height,
        topGap: winRect.top - workTop,
        bottomGap: workBottom - winRect.bottom,
        clearsDock: winRect.bottom <= workBottom + .5
      };
    });
    expect(Math.abs(geometry.ratio - 2 / 3)).toBeLessThan(.01);
    expect(Math.abs(geometry.topGap - geometry.bottomGap)).toBeLessThan(2);
    expect(geometry.clearsDock).toBe(true);
  };

  await assertGeometry();
  await mediaWindow.locator('[data-window-action="zoom"]').click();
  await expect(page.locator(".media-viewer:fullscreen")).toHaveCount(1);
  const fullscreenContainment = await page.locator(".media-viewer.image:fullscreen").evaluate((viewer) => {
    const image = viewer.querySelector("img");
    const style = getComputedStyle(image);
    const rect = image.getBoundingClientRect();
    return {
      objectFit:style.objectFit,
      objectPosition:style.objectPosition,
      position:style.position,
      fillsViewport:Math.abs(rect.width-innerWidth) < 1 && Math.abs(rect.height-innerHeight) < 1
    };
  });
  expect(fullscreenContainment).toEqual({ objectFit:"contain", objectPosition:"50% 50%", position:"fixed", fillsViewport:true });
  await page.evaluate(() => document.exitFullscreen());
  await expect(page.locator(".media-viewer:fullscreen")).toHaveCount(0);
  await page.waitForTimeout(120);
  await assertGeometry();
});

test("loops videos and remembers the shared mute choice", async ({ page }) => {
  await page.locator('#desktopPhotos .photo-file[data-photo-id="video-new"]').dblclick();
  const first = page.locator('#windows [data-app-window="media-video-new"]');
  const firstVideo = first.locator(".apple-video-element");
  await expect(firstVideo).toHaveJSProperty("loop", true);
  await expect(firstVideo).toHaveJSProperty("muted", true);
  await first.locator("[data-video-mute]").click();
  await expect(firstVideo).toHaveJSProperty("muted", false);

  await page.locator('#desktopPhotos .photo-file[data-photo-id="video-landscape"]').dblclick();
  const second = page.locator('#windows [data-app-window="media-video-landscape"]');
  const secondVideo = second.locator(".apple-video-element");
  await expect(secondVideo).toHaveJSProperty("loop", true);
  await expect(secondVideo).toHaveJSProperty("muted", false);

  await second.locator("[data-video-mute]").click();
  await expect(firstVideo).toHaveJSProperty("muted", true);
  await expect(secondVideo).toHaveJSProperty("muted", true);
});

test("centers traffic-light symbols and shows TikTok", async ({ page }) => {
  await expect(page.locator("#desktopTikTok")).toBeVisible();

  const settingsWindow = await openDesktopApp(page, "settings");
  await settingsWindow.locator(".traffic-lights").hover();
  const minimizeSymbol = await settingsWindow.locator(".traffic.minimize").evaluate((button) => {
    const style = getComputedStyle(button, "::after");
    return { inset: style.inset, width: style.width, height: style.height };
  });
  expect(minimizeSymbol).toEqual({ inset: "0px", width: "6px", height: "1px" });
});

test("keeps a minimized unpinned app in the Dock", async ({ page }) => {
  const terminalWindow = await openDesktopApp(page, "terminal");
  const terminalDockItem = page.locator('#dock [data-app="terminal"]');
  await expect(terminalDockItem).toHaveClass(/temporary-app/);

  await terminalWindow.locator('[data-window-action="minimize"]').click();
  await expect(terminalWindow).toBeHidden();
  await expect(terminalDockItem).toBeVisible();

  await terminalDockItem.click();
  await expect(terminalWindow).toBeVisible();
});

test("shows the selection marquee while dragging on the desktop", async ({ page }) => {
  await page.mouse.move(60, 620);
  await page.mouse.down();
  await page.mouse.move(290, 735, { steps: 6 });
  await expect(page.locator("#selectionRectangle")).toHaveClass(/active/);
  await page.mouse.up();
  await expect(page.locator("#selectionRectangle")).toBeHidden();
});

test('tile without opening a workspace overview',async({page})=>{
  const win=await openDesktopApp(page,'instagram');
  await page.keyboard.press('Alt+Shift+ArrowLeft');
  expect((await win.boundingBox()).width).toBeLessThanOrEqual(page.viewportSize().width/2);
  await page.keyboard.press('F3');
  await expect(page.locator('#overview')).toHaveCount(0);
});
test('control center and desktop icon context actions',async({page})=>{
  await page.locator('#controlCenterButton').click();
  await expect(page.locator(".cc-focus-row[data-action=lock]")).toBeVisible();
  await page.locator('#screenLight').press('ArrowLeft');
  expect(await page.locator('#os').evaluate(n=>Number(n.style.getPropertyValue('--dim')))).toBeGreaterThan(0);
  await page.keyboard.press('Escape');
  await page.locator('.desktop-item[data-id=notes]').click({button:'right'});
  await page.locator('#iconActions [data-action=open-icon]').click();
  await expect(page.locator('[data-app-window=notes]')).toBeVisible();
});

test('desktop recovers when the versioned stylesheet fails',async({page})=>{
  let failed=false;
  await page.route('**/styles.css?*',route=>{failed=true;return route.abort()});
  await page.reload();
  expect(failed).toBe(true);
  await expect(page.locator('.menu-bar')).toHaveCSS('display','flex');
  await expect(page.locator('.brand-menu img')).toHaveCSS('width','24px');
});

test('desktop entrance, project navigation and re-lock',async({page})=>{
  await page.goto('/');
  const lock=page.locator('#focusIntro');
  await expect(lock.locator('.desk-digits > canvas')).toBeVisible();
  await expect(lock).toHaveCSS('outline-style','none');
  await expect(lock.locator('.desk-digits')).toHaveAttribute('aria-label',/^\d{1,2}:\d\d$/);
  await lock.click();
  await expect(lock).toBeHidden();
  const finder=await openDesktopApp(page,'work');
  await expect(finder.locator('[data-finder-media-id],input')).toHaveCount(0);
  await finder.locator('[data-project=parker]').click();
  await expect(finder.locator('[data-back-work]')).toBeVisible();
  await expect(page.locator('.mac-window')).toHaveCount(1);
  await finder.locator('[data-back-work]').click();
  await expect(finder.locator('[data-project=parker]')).toBeVisible();
  await page.locator('#controlCenterButton').click();
  await page.locator('.cc-focus-row[data-action=lock]').click();
  await expect(lock).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(lock).toBeHidden();
  await expect(finder).toBeVisible();
});
test('tablet with desktop user agent stays on the touch launcher',async({page})=>{
  await page.setViewportSize({width:1024,height:768});
  await page.addInitScript(()=>{
    Object.defineProperty(navigator,'platform',{value:'MacIntel'});
    Object.defineProperty(navigator,'maxTouchPoints',{value:5});
  });
  await page.goto('/');
  await expect(page.locator('#os.pocket')).toHaveCSS('width','1024px');
  await expect(page.locator('#focusIntro')).toBeHidden();
});

test('File creates a note and Safari filters real destinations',async({page})=>{
  await page.locator('[data-menu=file-menu]').click();
  await page.locator('#file-menu [data-action=new-note]').click();
  await expect(page.locator('[data-note-id]')).toHaveCount(5);
  await page.locator('[data-app-window=notes] [data-window-action=close]').click();
  const safari=await openDesktopApp(page,'safari');
  await safari.locator('[data-filter-links]').fill('tiktok');
  await expect(safari.locator('.safari-favorites button:visible')).toHaveCount(1);
  await expect(safari.locator('.safari-favorites button:visible')).toHaveText('TikTok');
});

test('Satin and clock sample remain anchored through lift, rebound and swipe',async({page})=>{
  await page.goto('/');
  const lock=page.locator('#focusIntro'),sheet=lock.locator('.desk-sheet');
  await expect(sheet).toBeVisible();
  await expect(page.locator('#os')).toHaveCSS('filter',/satin-field/);
  await expect(page.locator('#os .menu-bar')).toBeHidden();
  await expect(page.locator('#satinReveal .menu-bar')).toBeVisible();
  await page.locator('#os').evaluate(el=>el.dataset.wallpaper='grid');
  await expect(lock.locator('.desk-date')).toHaveCSS('color','rgb(37, 37, 39)');
  await expect(lock.locator('.frostWindow')).toHaveCSS('background-color','rgba(34, 32, 29, 0.31)');
  const h=page.viewportSize().height;
  await page.mouse.move(500,h-80);
  await page.mouse.down();
  await page.mouse.move(500,h-158,{steps:5});
  expect((await sheet.boundingBox()).y).toBeCloseTo(-78,0);
  const rim=sheet.locator('.rim');
  await expect(rim).toHaveCSS('opacity','1');
  await expect(rim).toHaveCSS('height','30px');
  await expect(rim).toHaveCSS('mask-image',/linear-gradient/);
  const edge=await rim.boundingBox();
  expect(edge.y+edge.height).toBeCloseTo(h-78,0);
  expect((await page.locator('#os').boundingBox()).y).toBeCloseTo(0,0);
  await expect(page.locator('#satinClip')).toHaveCSS('clip-path',/78px/);
  await expect(sheet.locator('.frostWindow')).toHaveCSS('backdrop-filter','none');
  await page.mouse.up();
  await lock.evaluate(el=>el.waitForRest());
  await expect(lock).toBeVisible();
  expect((await sheet.boundingBox()).y).toBeCloseTo(0,0);
  await page.mouse.move(500,h-80);
  await page.mouse.down();
  await page.mouse.move(500,100,{steps:8});
  await page.mouse.up();
  await expect(lock).toBeHidden();
});

test('desktop uses the mobile Wake, Develop and glint timings without a navy overlay',async({page})=>{
  await page.addInitScript(()=>{
    const animate=Element.prototype.animate;
    window.entrance=[];
    Element.prototype.animate=function(frames,options){
      if(this.closest('.desk-sheet')||this.id==='satinOptic')window.entrance.push([options.duration,options.delay,frames[0].filter??null,frames[0].opacity??null]);
      return animate.call(this,frames,options);
    };
  });
  await page.goto('/');
  await expect.poll(()=>page.evaluate(()=>window.entrance)).toEqual([
    [900,0,null,null],[1800,0,'blur(17px)',null],
    [1800,0,'blur(6px)',.32],[1800,0,'blur(6px)',.32],
    [1800,0,'blur(6px)',.32],[680,650,null,null]
  ]);
  expect(await page.locator('.desk-sheet').evaluate(el=>getComputedStyle(el,'::before').content)).toBe('none');
  await expect(page.locator('#focusIntro .wakeShade')).toHaveCount(0);
});

test('desktop glass includes a posterless video and its paper, with blue selection on every wallpaper',async({page})=>{
  const card=page.locator('#os .photo-file[data-photo-id=video-new]');
  await expect(card).toBeVisible();
  await card.evaluate(el=>el.classList.add('selected'));
  for(const wallpaper of ['maroon','forest','grid','dark']){
    await page.locator('#os').evaluate((os,w)=>os.dataset.wallpaper=w,wallpaper);
    await expect(card.locator('.photo-paper')).toHaveCSS('background-color','rgb(10, 132, 255)');
  }
  await card.evaluate(el=>el.classList.remove('selected'));
  await card.locator('video').evaluate(async video=>{
    const c=document.createElement('canvas');c.width=128;c.height=224;
    const ctx=c.getContext('2d');ctx.fillStyle='red';ctx.fillRect(0,0,128,224);
    video.crossOrigin='anonymous';video.srcObject=c.captureStream(10);video.muted=true;
    const playing=video.play();ctx.fillRect(0,0,128,224);await playing;
  });
  await page.locator('#controlCenterButton').click();
  await page.locator('.cc-focus-row[data-action=lock]').click();
  await page.locator('#focusIntro').evaluate(el=>el.waitForRest());
  const box=await card.locator('video').boundingBox();
  const preview=page.locator('#satinReveal .photo-file[data-photo-id=video-new] canvas');
  await expect.poll(()=>preview.evaluate(c=>[c.width,c.height])).toEqual([128,128]);
  expect(await preview.evaluate(c=>c.getContext('2d').getImageData(64,64,1,1).data[0])).toBeGreaterThan(240);
  const exposed=await preview.boundingBox();
  for(const key of ['x','y','width','height'])expect(exposed[key]).toBeCloseTo(box[key],0);
  // Sample red away from the white play badge, and paper beneath the video.
  const buffer=await page.screenshot({clip:{x:Math.floor(box.x+box.width/2)-34,y:Math.floor(box.y+box.height/2),width:40,height:Math.ceil(box.height/2)+15}});
  const [red,green,paper]=await page.evaluate(async bytes=>{
    const img=new Image();img.src='data:image/png;base64,'+bytes;await img.decode();
    const c=document.createElement('canvas');c.width=img.width;c.height=img.height;
    const g=c.getContext('2d');g.drawImage(img,0,0);
    const pixel=(y,x=4)=>g.getImageData(x,y,1,1).data;
    return [pixel(0)[0],pixel(0)[1],pixel(c.height-9,34)[1]];
  },buffer.toString('base64'));
  expect(red).toBeGreaterThan(190);
  expect(green).toBeLessThan(70);
  expect(paper).toBeGreaterThan(50);
  await expect(page.locator('.desk-sheet .rim')).toHaveCSS('opacity','0');
});

test('Control Center returns the glass from above without replaying Wake',async({page})=>{
  const lock=page.locator('#focusIntro');
  await page.evaluate(()=>{
    const animate=Element.prototype.animate;
    window.returns=[];
    Element.prototype.animate=function(frames,opts){
      const track=animate.call(this,frames,opts);
      if(this.matches('.desk-sheet')&&frames[0].transform){
        window.returns.push(frames.map(f=>new DOMMatrix(f.transform).m42));
      }
      return track;
    };
  });
  for(let n=1;n<=2;n++){
    await page.locator('#controlCenterButton').click();
    await page.locator('.cc-focus-row[data-action=lock]').click();
    await expect(lock.locator('.wakeShade')).toHaveCount(0);
    const paths=await page.evaluate(()=>window.returns);
    expect(paths).toHaveLength(2*n-1);
    if(n>1)expect(paths.at(-2)).toEqual([0,-page.viewportSize().height]);
    expect(paths.at(-1)[0]).toBe(-page.viewportSize().height);
    expect(paths.at(-1).at(-1)).toBe(0);
    await lock.evaluate(el=>el.waitForRest());
    await expect(page.locator('#os .menu-bar')).toBeHidden();
    await lock.click();
    await expect(lock).toBeHidden();
    await expect(page.locator('#satinReveal>*')).toHaveCount(0);
    await expect(page.locator('#os .menu-bar')).toBeVisible();
  }
});
