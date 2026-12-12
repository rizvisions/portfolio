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
  await page.reload();
  await expect(page.locator('#os')).toHaveAttribute('data-wallpaper','forest');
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