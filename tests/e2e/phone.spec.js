import { test, expect } from '@playwright/test';
import { installDeterministicMedia } from './fixtures.js';

test('phone launcher, notes, wallpaper and photo navigation', async ({page}, info)=>{
  await page.setViewportSize(info.project.name==='compact-mac'?{width:320,height:568}:{width:390,height:844});
  await installDeterministicMedia(page);
  await page.goto('/');
  const tap=name=>page.getByRole('button',{name,exact:true}).click();
  await expect(page.locator('#focusIntro')).toBeHidden();
  await expect(page.locator('#launcher [data-go="terminal"]')).toHaveCount(0);
  await tap('Settings');
  await tap('Forest');
  await tap("‹ Home");
  await expect(page.locator('#os')).toHaveAttribute('data-wallpaper','forest');
  await tap('Messages');
  await page.locator('[data-message-thread="riz"]').click();
  await expect(page.locator('.chat-pane')).toBeVisible();
  await page.locator('[data-message-input]').fill('unfinished');
  await page.goBack();
  await page.locator('[data-message-thread="riz"]').click();
  await expect(page.locator('[data-message-input]')).toHaveValue('unfinished');
  await tap('Home');
  await tap('Notes');
  await page.locator('[data-note-id]').first().click();
  await expect(page.locator('.note-editor')).toBeVisible();
  await page.goBack();
  await expect(page.locator('.notes-browser')).toBeVisible();
  await tap('‹ Home');
  await tap('Photos');
  await expect(page.locator('.p-tiles button')).toHaveCount(3);
  await tap('Older Landscape Photo');
  await expect(page.locator('.p-view img')).toHaveCSS('object-fit','contain');
  await tap('Previous');
  await expect(page.locator('.p-view video')).toHaveCSS('object-fit','contain');
  await page.goBack();
  await expect(page.locator('.p-tiles')).toBeVisible();
});
test('phone wallpaper persists between visits',async ({page})=>{
  await page.setViewportSize({width:375,height:667});
  await page.goto('/');
  await page.getByRole('button',{name:'Settings'}).click();
  await page.getByRole('button',{name:'Maroon'}).click();
  await page.reload();
  await expect(page.locator('#os')).toHaveAttribute('data-wallpaper','maroon');
});

test('failed discovery does not substitute stock media',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.route('**/supabase-config.js*',route=>route.abort());
  await page.goto('/');
  await page.locator('.p-dock [data-go="photos"]').click();
  await expect(page.getByText('Try again')).toBeVisible();
  await expect(page.locator('.p-tiles button')).toHaveCount(0);
  await expect(page.locator('#launcher img[src*="assets/photos/"]')).toHaveCount(0);
});
test('desktop picks open in their own order and return home',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await installDeterministicMedia(page);
  await page.goto('/');
  await page.locator('#launcher [data-go="photos"]').click();
  await page.locator('[data-filter="desktop"]').click();
  await expect(page.locator('.p-tiles button')).toHaveCount(3);
  await page.locator('.p-tiles button').first().click();
  await expect(page.locator('.p-view video')).toBeVisible();
  await page.locator('#p-home').click();
  await expect(page.locator('#feature')).toBeVisible();
});
