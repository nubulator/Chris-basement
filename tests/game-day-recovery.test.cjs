const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function run(file, context) {
  const source = fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
  vm.runInNewContext(source, { URL, URLSearchParams, AbortController, ...context });
}
const settle = () => new Promise(resolve => setImmediate(resolve));
const ok = body => ({ ok: true, json: async () => body });

test('a slow scoreboard request can finish and the same slate returns after an outage', async () => {
  let tick, complete, requests = 0, message;
  const viewport = { replaceChildren() {}, append(node) { message = node.textContent; } };
  const host = { querySelector: s => s.endsWith('viewport') ? viewport : {}, setAttribute() {} };
  run('game-day-ticker.js', {
    document: {
      getElementById: id => id === 'gd-ticker' ? host : null,
      body: { classList: { contains: team => team === 'browns' } },
      createElement: () => ({}), addEventListener() {}
    },
    setInterval(fn) { tick = fn; }, setTimeout() {}, clearTimeout() {},
    fetch() { requests++; return new Promise(resolve => { complete = resolve; }); }
  });
  tick();
  assert.equal(requests, 1);
  complete(ok({ events: [] }));
  await settle();
  assert.match(message, /No games/);
  tick();
  complete({ ok: false });
  await settle();
  assert.match(message, /temporarily unavailable/);
  tick();
  complete(ok({ events: [] }));
  await settle();
  assert.match(message, /No games/);
});

test('new stadium weather replaces a pending lookup and ignores its late result', async () => {
  let tick, finishOld, completeNew;
  const event = city => ({
    id: city, status: { type: { state: 'in' } },
    competitions: [{ venue: { address: { city } } }]
  });
  const window = { gameDayEvent: event('Columbus'), addEventListener() {} };
  run('game-day-weather.js', {
    window, setInterval(fn) { tick = fn; }, setTimeout() {}, clearTimeout() {},
    fetch(url) {
      const city = new URL(url).searchParams.get('name');
      if (city === 'Columbus') return new Promise(resolve => { finishOld = resolve; });
      if (city === 'Cleveland') return new Promise(resolve => { completeNew = resolve; });
      return Promise.resolve(ok({ current: { temperature_2m: 48, weather_code: 0 } }));
    }
  });
  tick();
  window.gameDayEvent = event('Cleveland');
  tick();
  assert.equal(typeof completeNew, 'function');
  completeNew(ok({ results: [{ latitude: 41.5, longitude: -81.7 }] }));
  await settle();
  assert.match(window.gameDayWeatherText, /48.*Clear/);
  finishOld(ok({ results: [] }));
  await settle();
  assert.match(window.gameDayWeatherText, /48.*Clear/);
});
