const assert = require('assert');
const { generatePlan, planToText, GENRES } = require('./generator.js');

let passed = 0;
function check(name, fn) { fn(); passed++; console.log('ok -', name); }

check('episode count honoured (1, 8, 12, 24)', () => {
  for (const n of [1, 8, 12, 24]) assert.strictEqual(generatePlan({ episodes: n, seed: 7 }).episodes.length, n);
});
check('every episode has title, beat, cliffhanger, music', () => {
  for (const e of generatePlan({ episodes: 12, seed: 42 }).episodes) {
    assert.ok(e.title && e.beat && e.cliffhanger && e.music, JSON.stringify(e));
  }
});
check('5 characters with trait/flaw/gift/arc', () => {
  const p = generatePlan({ seed: 3 });
  assert.strictEqual(p.characters.length, 5);
  for (const c of p.characters) assert.ok(c.name && c.role && c.trait && c.flaw && c.gift && c.arc);
  assert.strictEqual(new Set(p.characters.map(c => c.name)).size, 5, 'unique names');
});
check('3 unique title ideas + logline + theme', () => {
  const p = generatePlan({ seed: 9 });
  assert.strictEqual(new Set(p.titles).size, 3);
  assert.ok(p.logline.length > 40 && p.theme && p.setting);
});
check('same seed reproduces identical plan', () => {
  assert.deepStrictEqual(generatePlan({ seed: 123, genre: 'fantasy' }), generatePlan({ seed: 123, genre: 'fantasy' }));
});
check('different seeds differ', () => {
  const a = planToText(generatePlan({ seed: 1 })), b = planToText(generatePlan({ seed: 2 }));
  assert.notStrictEqual(a, b);
});
check('all genres generate; invalid genre falls back', () => {
  for (const g of Object.keys(GENRES)) assert.strictEqual(generatePlan({ genre: g, seed: 5 }).genre, g);
  assert.strictEqual(generatePlan({ genre: 'nope', seed: 5 }).genre, 'thriller');
});
check('high twist appears in a 12-episode plan', () => {
  assert.ok(generatePlan({ episodes: 12, twist: 'high', seed: 11 }).episodes.some(e => e.beat.includes('TWIST:')));
});
check('planToText contains title, characters, episodes', () => {
  const p = generatePlan({ seed: 77, episodes: 6 });
  const t = planToText(p);
  assert.ok(t.includes(p.title.toUpperCase()) && t.includes(p.characters[0].name) && t.includes('Episode 6') || t.includes('Finale'));
});
check('chosen setting and hero type respected', () => {
  const p = generatePlan({ seed: 4, setting: 'a generation ship 200 years from Earth', heroType: 'The Last Keeper' });
  assert.strictEqual(p.setting, 'a generation ship 200 years from Earth');
  assert.ok(p.characters[0].role.includes('The Last Keeper'));
});

console.log(`\n${passed}/10 tests passed`);
