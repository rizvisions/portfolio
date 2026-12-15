import assert from "node:assert/strict";
import test from "node:test";
import "../../terminal-engine.js";
const {createSession}=globalThis.RizvisionsTerminal;

test("natural phrases resolve specific topics, typos, and contextual follow-ups",()=>{
  const session=createSession();
  assert.match(session.handle("What did Riz do at Parker?").text,/AI creative-strategy/);
  assert.match(session.handle("tell me more").text,/ad-account analysis/);
  assert.match(session.handle("Tell me about Databriks").text,/750K/);
  assert.match(session.handle("What did he do there?").text,/DBUs/);
  assert.match(session.handle("Where did he study?").text,/Loyola/);
  assert.match(session.handle("Where does he live?").text,/Chicago/);
  assert.match(session.handle("What are his projects?").text,/Blue Specs/);
  assert.match(session.handle("unknown banana fruit").text,/haven’t got an entry/);
  assert.match(session.handle("help parker").text,/Recognized words and phrases: parker/);
  assert.match(session.handle("compare Parker versus Blue Specs").text,/40K/);
});

test("natural app-opening requests include intervening words",()=>{
  assert.equal(createSession().handle("Please open the Spotify app").openApp,"spotify");
  assert.equal(createSession().handle("Show me Parker").openApp,"parker");
  assert.equal(createSession().handle("Take me to the browser").openApp,"safari");
});

test('terminal offers portfolio commands only',()=>{
 const {handle}=createSession();
 assert.doesNotMatch(handle('help').text,/game|calendar/i);
 assert.equal(handle('open tiktok').openApp,'tiktok');
 assert.equal(handle('clear').clear,true);
});
