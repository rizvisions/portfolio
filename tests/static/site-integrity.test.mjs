import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const root = process.cwd();
const read = (file) => readFile(path.join(root, file), "utf8");

test("local assets referenced by index.html exist", async () => {
  const html = await read("index.html");
  const references = [...html.matchAll(/(?:src|href)="([^"#?]+)(?:\?[^"#]*)?"/g)]
    .map((match) => match[1])
    .filter((value) => !/^(?:https?:|data:|mailto:|tel:)/.test(value));

  for (const reference of references) {
    const details = await stat(path.join(root, reference));
    assert.ok(details.isFile(), `${reference} should resolve to a file`);
  }
});

test("frontend files do not contain Supabase service-role credentials", async () => {
  const frontend = await Promise.all(["supabase-config.js", "app.js", "admin/admin.js"].map(read));
  const forbidden = /service[_-]?role|SUPABASE_SERVICE_ROLE_KEY|postgres(?:ql)?:\/\//i;
  frontend.forEach((source) => assert.doesNotMatch(source, forbidden));
});

test("public version labels agree on V10.10", async () => {
  const [readme, app] = await Promise.all([read("README.md"), read("app.js")]);
  assert.match(readme, /V10\.10/);
  assert.match(app, /Rizvisions OS 10\.10/);
  assert.match(app, /Version 10\.10/);
});

test("desktop uses a click-to-enter clock", async () => {
  const [html, app] = await Promise.all([read("index.html"), read("app.js")]);
  assert.match(html, /class="focus-pending"/);
  assert.match(html, /id="focusIntro"/);
  assert.match(html, /Click to enter/);
  assert.match(app, /function playFocusIntro/);
  assert.doesNotMatch(html, /bootIntro|boot-hello|class="boot-pending"/);
  assert.doesNotMatch(app, /runBootIntro|rizvisions-intro/);
});

test("Terminal keeps a text-only natural-language interface", async () => {
  const app = (await Promise.all([read("app.js"), read("terminal-engine.js")])).join("\n");
  assert.match(app, /terminal-wordmark/);
  assert.match(app, /Local portfolio archive/);
  assert.match(app, /what does Riz do/);
  assert.match(app, /Natural-language questions/);
  assert.doesNotMatch(app, /terminal-command-grid|data-terminal-command|Ask Rizvisions anything/);
});

test("Notes ships only real local-notebook controls", async () => {
  const app = await read("app.js");
  const notesRenderer = app.slice(app.indexOf("function renderNotes"), app.indexOf("function renderTerminal"));
  assert.match(app, /createStarterNotes/);
  assert.match(app, /data-notes-new/);
  assert.match(app, /data-notes-checklist/);
  assert.match(app, /data-note-unlock-form/);
  assert.doesNotMatch(notesRenderer, /Quick Notes|Search|Recently Deleted|Duplicate/);
});

test("admin placement recovery points to the placement migration", async () => {
  const admin = await read("admin/admin.js");
  assert.match(admin, /media_placements[\s\S]{0,300}migrate-v10\.5\.sql/);
});

test("admin preserves editable media location and video metadata", async () => {
  const [html, admin] = await Promise.all([read("admin/index.html"), read("admin/admin.js")]);
  for (const field of ["locationNameInput","latitudeInput","longitudeInput","frameRateInput","codecInput"]) {
    assert.match(html, new RegExp(`id=["']${field}["']`));
    assert.match(admin, new RegExp(field));
  }
  assert.match(admin, /metadata:\s*\{[\s\S]{0,500}locationName[\s\S]{0,500}frameRate/);
});

test("Messages can read the RIZVISIONS card without executing scripts", async () => {
  const head = (await read("index.html")).split("</head>")[0];
  assert.match(head, /<title>RIZVISIONS<\/title>/);
  assert.match(head, /property="og:title" content="RIZVISIONS"/);
  const image = new URL(head.match(/property="og:image" content="([^"]+)"/)[1]);
  assert.equal(image.origin, "https://rizvisions.com");
  const png = await readFile(path.join(root, image.pathname));
  for (const [dim, offset] of [["width", 16], ["height", 20]]) {
    assert.ok(head.includes('property="og:image:' + dim + '" content="' + png.readUInt32BE(offset) + '"'));
  }
});

test("launcher preloads share small high-density assets with the desktop and dock", async () => {
  const [html, app] = await Promise.all([read("index.html"), read("app.js")]);
  const icons = [...html.matchAll(/<link rel="preload" as="image"[^>]+href="(assets\/icons\/macos\/[^"]+)"/g)].map(m => m[1]);
  assert.equal(new Set(icons).size, 10);
  let bytes = 0;
  for (const icon of icons) {
    assert.ok(html.includes('src="' + icon + '"'), icon);
    assert.ok(app.includes('icon: "' + icon + '"'), icon);
    bytes += (await stat(path.join(root, icon))).size;
  }
  assert.ok(bytes <= 240000, 'mobile icon preloads exceed 240 KB (' + bytes + ' bytes)');
});

test("inline mobile feed matches the public Supabase config and excludes admin settings", async () => {
  const [html, config] = await Promise.all(["index.html", "supabase-config.js"].map(read));
  const inline = JSON.parse(html.match(/window\.RIZVISIONS_SUPABASE=Object\.freeze\(([^)]+)\)/)[1]);
  const field = key => config.match(new RegExp(key + ': "([^"]+)"'))[1];
  const [url, bucket, publishableKey] = ["url", "bucket", "publishableKey"].map(field);
  assert.deepEqual(inline, {url, bucket, publishableKey});
});
