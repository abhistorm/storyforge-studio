/* StoryForge Studio — Anime & Story Episode Builder: generation engine.
   Pure client-side combinational generation from built-in creative banks.
   Works in browser (window.StoryForge) and Node (module.exports) for tests. */
(function (global) {
  'use strict';

  // Seedable RNG (mulberry32) so a plan can be reproduced from its seed.
  function makeRng(seed) {
    let a = (seed >>> 0) || 1;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hashSeed(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }

  const GENRES = {
    thriller: { label: 'Psychological Thriller', labelHi: 'Psychological Thriller',
      tone: 'tense, cerebral, morally grey', palette: ['#0b0e1a', '#7c3aed', '#f43f5e'],
      themes: ['truth vs comfort', 'memory and guilt', 'power of a single choice', 'the mask everyone wears', 'justice without mercy'],
      music: ['dark piano + ticking clock', 'low strings, heartbeat bass', 'distorted music-box theme', 'silence broken by a single violin'] },
    fantasy: { label: 'Fantasy', labelHi: 'Fantasy',
      tone: 'epic, wonder-filled, bittersweet', palette: ['#071a12', '#10b981', '#f59e0b'],
      themes: ['a fading magic returning', 'the price of a wish', 'found family', 'an old promise kept', 'power that corrupts slowly'],
      music: ['orchestral strings + choir', 'celtic flute over war drums', 'solo harp, then full orchestra', 'ancient chant + taiko'] },
    romance: { label: 'Romance', labelHi: 'Romance',
      tone: 'warm, aching, hopeful', palette: ['#1a0b14', '#ec4899', '#fb923c'],
      themes: ['second chances', 'words left unsaid', 'timing is everything', 'healing after loss', 'love across distance'],
      music: ['acoustic guitar + soft piano', 'lo-fi strings at sunset', 'gentle rain ambience + cello', 'old Bollywood-style strings, reimagined'] },
    scifi: { label: 'Sci-Fi', labelHi: 'Sci-Fi',
      tone: 'curious, vast, quietly emotional', palette: ['#04121f', '#06b6d4', '#a3e635'],
      themes: ['what makes us human', 'time cannot be edited', 'first contact, last goodbye', 'memory as currency', 'the colony that forgot Earth'],
      music: ['analog synth arpeggios', 'deep space drone + piano', 'retro-future chiptune strings', 'radio static resolving into melody'] },
    slice: { label: 'Slice of Life', labelHi: 'Slice of Life',
      tone: 'gentle, funny, quietly profound', palette: ['#141007', '#f59e0b', '#38bdf8'],
      themes: ['small days, big feelings', 'a neighbourhood that heals', 'growing up at any age', 'food as love language', 'seasons of a small town'],
      music: ['ukulele + morning birds', 'jazz piano cafe trio', 'harmonium + soft tabla', 'acoustic covers of everyday sounds'] },
  };

  const SETTINGS = [
    'a rain-soaked coastal city where the trains stop at midnight',
    'a floating island academy above the clouds',
    'old Delhi lanes hiding a door that was not there yesterday',
    'a hill-station cafe that only opens during snowfall',
    'a generation ship 200 years from Earth',
    'a small town where everyone shares one dream every Friday',
    'a neon port city built on a drowned metro',
    'a royal court where songs are legal evidence',
    'a boarding school inside a decommissioned lighthouse',
    'a desert caravan that carries bottled memories for trade',
    'a Tokyo back-street studio that animates real memories',
    'a village at the edge of a forest that rearranges itself nightly',
  ];

  const HERO_TYPES = [
    { type: 'The Reluctant Heir', flaw: 'runs from every responsibility', gift: 'remembers everything ever said to them' },
    { type: 'The Fallen Prodigy', flaw: 'cannot forgive their one public failure', gift: 'sees patterns nobody else notices' },
    { type: 'The Quiet Outsider', flaw: 'trusts no one, including themselves', gift: 'calm in any crisis' },
    { type: 'The Cheerful Liar', flaw: 'smiles through every wound', gift: 'can talk anyone into anything' },
    { type: 'The Exiled Protector', flaw: 'protects others, never themselves', gift: 'unmatched instinct for danger' },
    { type: 'The Curious Tinkerer', flaw: 'opens every locked door, literally', gift: 'builds miracles from scrap' },
    { type: 'The Last Keeper', flaw: 'carries a duty that is killing them slowly', gift: 'knows the old songs and what they unlock' },
    { type: 'The Runaway Star', flaw: 'famous for a life they never chose', gift: 'a voice that stops rooms' },
  ];

  const NAMES = ['Aarav','Meera','Ren','Yuki','Kabir','Anaya','Sora','Ira','Dev','Hana','Arjun','Noor','Kai','Tara','Rin','Vihan','Aisha','Jun','Leela','Haru','Zoya','Nikhil','Mina','Rudra','Sana','Kaito','Priya','Elan','Mira','Shin'];
  const TRAITS = ['stubbornly loyal','dry-witted','soft-spoken but unshakeable','recklessly kind','obsessively organised','quietly competitive','hopelessly romantic','brutally honest','secretly sentimental','fearless except about one thing'];
  const ROLES = ['best friend who knows too much','rival with a shared past','mentor hiding a debt','younger sibling figure','mysterious newcomer','the one who left and came back','comic relief with a tragic core','antagonist who might be right'];
  const ARCS = ['learns to ask for help','chooses family over destiny','forgives the unforgivable','gives up the thing they wanted most','finally tells the truth','becomes what they feared, then steps back','lets go of the past literally','takes the throne / stage / helm they refused'];

  const TITLE_A = ['The Last','Echoes of','Beneath','The Eleventh','Paper','Midnight','The Quiet','Seven','The Glass','Where','The Borrowed','Neon','The Forgotten','Monsoon','The Hollow','Starlight'];
  const TITLE_B = ['Hour','Promise','Station','Moon','Letters','Garden','Signal','Season','Door','Harbour','Name','Rain','Crown','Frequency','Lantern','Vow'];

  const BEATS = [
    'a stranger arrives carrying {hero}\'s name written in an old hand',
    'a festival night ends with one impossible photograph',
    '{ally} confesses a secret that reframes episode one',
    'the group splits over a choice with no right answer',
    'a quiet episode: one meal, one confession, everything changes',
    'the antagonist saves {hero}\'s life — and names their price',
    'a message from the past arrives, dated tomorrow',
    'a competition / trial / performance that cannot be won fairly',
    '{hero} uses their gift and pays the visible cost',
    'a journey to the place nobody returns from unchanged',
    'the truth about the setting is revealed to exactly one person',
    'a betrayal that turns out to be a rescue in disguise',
    'two timelines / two versions of the same day collide',
    'a celebration interrupted by the bill coming due',
    '{ally} disappears, leaving only a recorded voice note',
    'the plan works perfectly — which is the problem',
  ];
  const CLIFFHANGERS = [
    'Cut to black on a name nobody should know.',
    'The door opens. It is {hero}, ten years older.',
    'A phone rings inside the sealed room.',
    '"You were never the hero of this story." Smash cut.',
    'The sky changes colour. Everyone looks up. End.',
    'A letter is opened; we see only the first line.',
    'The ally smiles — with the antagonist\'s eyes.',
    'Countdown hits zero. Nothing explodes. Worse.',
    'A childhood photo now shows a different face.',
    'The song plays backwards, and something answers.',
  ];
  const TWISTS = {
    low: ['a gentle reveal about a side character', 'a misunderstanding finally cleared', 'a small kindness that was planned all along'],
    medium: ['the mentor\'s real motive surfaces', 'the setting hides a second layer', 'an ally has been reporting to someone'],
    high: ['the hero caused the inciting incident', 'the antagonist is protecting the hero', 'the whole season happened inside one night / one mind / one loop'],
  };

  function pick(rng, arr) { return arr[Math.floor(rng() * arr.length)]; }
  function pickN(rng, arr, n) {
    const copy = arr.slice(), out = [];
    while (out.length < Math.min(n, copy.length)) out.push(copy.splice(Math.floor(rng() * copy.length), 1)[0]);
    return out;
  }
  function fill(tpl, hero, ally) { return tpl.replaceAll('{hero}', hero).replaceAll('{ally}', ally); }

  function generatePlan(opts) {
    opts = opts || {};
    const genreKey = GENRES[opts.genre] ? opts.genre : 'thriller';
    const genre = GENRES[genreKey];
    const episodes = Math.max(1, Math.min(24, opts.episodes || 12));
    const twist = TWISTS[opts.twist] ? opts.twist : 'medium';
    const seed = (opts.seed != null ? (typeof opts.seed === 'string' ? hashSeed(opts.seed) : opts.seed >>> 0)
                                   : Math.floor(Math.random() * 1e9));
    const rng = makeRng(seed);

    const setting = opts.setting && SETTINGS.includes(opts.setting) ? opts.setting : pick(rng, SETTINGS);
    const heroType = opts.heroType ? (HERO_TYPES.find(h => h.type === opts.heroType) || pick(rng, HERO_TYPES)) : pick(rng, HERO_TYPES);
    const theme = pick(rng, genre.themes);
    const names = pickN(rng, NAMES, 5);
    const heroName = names[0];

    const titles = [];
    while (titles.length < 3) {
      const t = pick(rng, TITLE_A) + ' ' + pick(rng, TITLE_B);
      if (!titles.includes(t)) titles.push(t);
    }

    const characters = [{
      name: heroName, role: 'Protagonist — ' + heroType.type,
      trait: pick(rng, TRAITS), flaw: heroType.flaw, gift: heroType.gift, arc: pick(rng, ARCS),
    }];
    const roles = pickN(rng, ROLES, 4);
    for (let i = 1; i < 5; i++) {
      characters.push({
        name: names[i], role: roles[i - 1], trait: pick(rng, TRAITS),
        flaw: pick(rng, HERO_TYPES).flaw, gift: pick(rng, HERO_TYPES).gift, arc: pick(rng, ARCS),
      });
    }
    const ally = names[1];

    const logline = `In ${setting}, ${heroName} — ${heroType.type.toLowerCase()} who ${heroType.flaw} — is pulled into a story about ${theme}, where every episode ends one answer further from the truth.`;

    const beats = [];
    while (beats.length < episodes) beats.push(...pickN(rng, BEATS, BEATS.length));
    const twistAt = Math.max(1, Math.floor(episodes * 0.75));
    const eps = [];
    for (let i = 0; i < episodes; i++) {
      const isFinale = i === episodes - 1;
      const isTwist = i === twistAt && episodes > 3;
      eps.push({
        number: i + 1,
        title: isFinale ? 'Finale: ' + pick(rng, TITLE_B) + ' of ' + pick(rng, ['Dawn', 'Return', 'Truth', 'Home'])
             : 'Episode ' + (i + 1) + ': ' + pick(rng, TITLE_A) + ' ' + pick(rng, TITLE_B),
        beat: isFinale
          ? `${heroName} faces the choice the whole season built toward — ${theme} — and pays or refuses the price in front of everyone.`
          : fill(beats[i], heroName, ally) + (isTwist ? `. TWIST: ${pick(rng, TWISTS[twist])}.` : '.'),
        cliffhanger: isFinale ? 'Final frame mirrors episode one — one detail changed. Season 2 hook planted.'
                              : fill(pick(rng, CLIFFHANGERS), heroName, ally),
        music: pick(rng, genre.music),
      });
    }

    return {
      seed, genre: genreKey, genreLabel: genre.label, tone: genre.tone, palette: genre.palette,
      setting, theme, titles, title: titles[0], logline, characters, episodes: eps, twist,
    };
  }

  function planToText(plan) {
    const lines = [
      plan.title.toUpperCase(), `Genre: ${plan.genreLabel} | Tone: ${plan.tone} | Seed: ${plan.seed}`,
      `Setting: ${plan.setting}`, `Theme: ${plan.theme}`, '', 'LOGLINE', plan.logline, '',
      'TITLE IDEAS', ...plan.titles.map(t => '- ' + t), '', 'CHARACTERS',
      ...plan.characters.map(c => `- ${c.name} (${c.role}): ${c.trait}; flaw: ${c.flaw}; gift: ${c.gift}; arc: ${c.arc}`),
      '', 'EPISODES',
      ...plan.episodes.flatMap(e => [`${e.title}`, `  Beat: ${e.beat}`, `  Cliffhanger: ${e.cliffhanger}`, `  Music mood: ${e.music}`]),
      '', 'Generated with StoryForge Studio — original story plan, free to use and adapt.',
    ];
    return lines.join('\n');
  }

  const api = { GENRES, SETTINGS, HERO_TYPES, generatePlan, planToText, makeRng, hashSeed };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.StoryForge = api;
})(typeof window !== 'undefined' ? window : globalThis);
