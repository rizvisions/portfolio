import { test, expect } from "@playwright/test";

async function openAdmin(page) {
  await page.route("https://cdn.jsdelivr.net/**", route => route.fulfill({ body: "", contentType: "text/javascript" }));
  await page.addInitScript(() => {
    const items = [
      { id: "photo", media_type: "image" },
      { id: "ready", media_type: "video", poster_path: "keep.jpg" },
      { id: "missing", media_type: "video" }
    ].map(item => ({ ...item, is_published: true, storage_path: item.id, filename: item.id }));
    window.calls = [];
    const bucket = {
      getPublicUrl: () => ({ data: { publicUrl: "/assets/icons/macos/rizvisions.png" } }),
      async download(path) {
        window.calls.push(["download", path]);
        return { data: new Blob(["invalid movie"]) };
      },
      async upload(path, blob) {
        const bitmap = await createImageBitmap(blob);
        window.calls.push(["upload", path, blob.type, bitmap.width]);
        bitmap.close();
        return {};
      },
      async remove(paths) { window.calls.push(["remove", paths]); }
    };
    const query = {
      select() { return this; },
      order() { return this; },
      data: items,
      update(patch) { window.calls.push(["update", patch]); return this; },
      eq(key, value) { window.calls.push(["eq", key, value]); return this; },
      is(key, value) { window.calls.push(["is", key, value]); return this; },
      async maybeSingle() { return { data: window.conflict ? null : { id: "missing" } }; }
    };
    window.supabase = { createClient: () => ({
      auth: {
        onAuthStateChange() {},
        async getSession() { return { data: { session: { user: { email: window.RIZVISIONS_SUPABASE.adminEmail } } } }; }
      },
      storage: { from: () => bucket },
      from(table) { if (table !== "media_items") throw Error(table); return query; }
    }) };
  });
  await page.goto("/admin/index.html");
  await expect(page.locator("#makePosters")).toBeVisible();
}

async function chooseStill(page) {
  const picker = page.waitForEvent("filechooser");
  await page.getByText("Choose poster image").click();
  await (await picker).setFiles("assets/icons/macos/rizvisions.png");
}

test("failed captures keep originals and allow attaching a still without rewriting placements", async ({ page }) => {
  await openAdmin(page);
  await page.locator("#makePosters").click();
  await expect(page.locator("#libraryStatus")).toContainText("Choose a poster image manually");
  expect(await page.evaluate(() => window.calls)).toEqual([["download", "missing"]]);
  await chooseStill(page);
  await expect(page.locator("#makePosters")).toBeHidden();
  const calls = await page.evaluate(() => window.calls.slice(1));
  const path = calls[0][1];
  expect(path).toMatch(/^posters\/\d{4}\/.+\.jpg$/);
  expect(calls).toEqual([
    ["upload", path, "image/jpeg", expect.any(Number)],
    ["update", { poster_path: path }], ["eq", "id", "missing"], ["eq", "storage_path", "missing"],
    ["is", "poster_path", null]
  ]);
});

test("concurrent poster changes remove only the unused candidate", async ({ page }) => {
  await openAdmin(page);
  await page.evaluate(() => { window.conflict = true; });
  await chooseStill(page);
  await expect(page.locator("#libraryStatus")).toContainText("Refresh the library");
  const calls = await page.evaluate(() => window.calls);
  expect(calls.at(-1)).toEqual(["remove", [calls[0][1]]]);
});
