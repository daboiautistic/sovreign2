'use strict';
// SOVEREIGN — simulation, map and interface. All monetary amounts are billions.
const $ = (s) => document.querySelector(s),
  W = ATLAS.world,
  keys = Object.keys(W);
let foreign = keys.filter((k) => k !== 'USA');
const clamp = (x, l = 0, h = 100) => Math.max(l, Math.min(h, x)),
  round = Math.round,
  floor = Math.floor,
  abs = Math.abs;
const sum = (a) => a.reduce((s, x) => s + x, 0),
  clean = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
const dollars = (x) =>
    (x < 0 ? '−' : '') + '$' + (abs(x) >= 1000 ? (abs(x) / 1000).toFixed(2) + 'T' : round(abs(x)) + 'B'),
  plus = (x) => (x > 0 ? '+' : '') + round(x),
  cash = (x) => (x > 0 ? '+' : '') + dollars(x);
const names = [
  'Alex Mercer',
  'Morgan Hale',
  'Jordan Reed',
  'Harper Diaz',
  'Emerson Hayes',
  'Avery Park',
  'Cameron Blake',
  'Elliot Grant',
  'Casey Rhodes',
];
const paths = [
  [
    'The Populist',
    'Unite the people behind you.',
    'people',
    'Public mandate',
    'Your rallies fill stadiums. Workers expect a share of the prosperity you promised.',
    '+12 approval and +3 influence per quarter. Workers lose trust if social funding falls below 100%.',
    { pop: 12, workers: 10, elite: -5 },
  ],
  [
    'The General',
    'Take command of the military.',
    'medal',
    'Military takeover',
    'With the cabinet splintering, senior officers look to you to restore order.',
    '+16 officer loyalty and +15% combat strength. Defense cuts below 100% anger the officers.',
    { army: 16, ready: 8, pop: -4 },
  ],
  [
    'The Tycoon',
    'Turn wealth into political power.',
    'bank',
    'Corporate takeover',
    'An alliance of industrialists will finance your bid in exchange for a favorable tax code.',
    '+$450B and +1% of output as quarterly revenue. Taxes above 26% cost business support.',
    { money: 450, elite: 14, workers: -5 },
  ],
];
const rise = [
  [
    [
      'The first rally',
      'Union organizers and local governors both want top billing.',
      ['Back the union ticket', { workers: 10, pop: 6, elite: -4 }],
      ['Tour the state capitals', { order: 6, ip: 18 }],
    ],
    [
      'A national strike',
      'Transit workers have stopped the trains. Your coalition is split.',
      ['Guarantee a wage floor', { money: -140, pop: 7, workers: 8 }],
      ['Broker a short truce', { elite: 6, order: 4, workers: -3 }],
    ],
    [
      'The national vote',
      'The convention will back an executive charter. What will you promise?',
      ['A citizens’ assembly', { pop: 8, ip: -15, order: 3 }],
      ['A cabinet for life', { ip: 35, elite: 7, pop: -6 }],
    ],
  ],
  [
    [
      'The deadlock',
      'The defense council wants your answer before the civilian cabinet meets.',
      ['Accept joint command', { army: 8, order: 6, pop: -3 }],
      ['Meet the governors', { pop: 5, elite: 4, ready: -3 }],
    ],
    [
      'The officers’ charter',
      'The generals want a say in economic policy.',
      ['Expand veterans’ benefits', { army: 8, workers: 5, money: -110 }],
      ['Give business a seat', { army: -4, elite: 10, ip: 18 }],
    ],
    [
      'A new chain of command',
      'The emergency council votes tonight.',
      ['Guarantee civilian rights', { pop: 9, order: 3, army: -5 }],
      ['Extend emergency rule', { order: 7, army: 6, pop: -6 }],
    ],
  ],
  [
    [
      'The rescue fund',
      'A credit squeeze has frozen payrolls in the Midwest.',
      ['Guarantee small loans', { money: -140, workers: 9, pop: 6 }],
      ['Refinance industry', { elite: 8, infra: 6, workers: -3 }],
    ],
    [
      'The press barons',
      'A publishing group offers its endorsement.',
      ['Fund local papers', { money: -90, pop: 6, order: 5 }],
      ['Take the endorsement', { elite: 8, ip: 20, pop: -4 }],
    ],
    [
      'A boardroom vote',
      'The coalition needs one last bloc before it can name you executive.',
      ['Invite the unions', { workers: 8, pop: 6, elite: -4 }],
      ['Offer a construction boom', { infra: 10, ip: 20, money: -120 }],
    ],
  ],
];
const labels = {
  pop: 'approval',
  order: 'stability',
  army: 'officers',
  workers: 'workers',
  elite: 'business',
  civic: 'civil society',
  ip: 'influence',
  ready: 'readiness',
  infra: 'infrastructure',
  heat: 'tension',
  fatigue: 'war fatigue',
  health: 'health',
  infl: 'inflation',
  jobs: 'joblessness',
  guard: 'security',
  merit: 'heir training',
  money: 'treasury',
  gdp: 'output',
};
const gov = ['Federal Republic', 'Provisional Government', 'Executive Directorate'];
const treaties = ['CAN', 'MEX', 'GBR', 'JPN', 'DEU', 'KOR'];
const friends = [
  'AUS',
  'FRA',
  'NZL',
  'NLD',
  'POL',
  'ITA',
  'PRT',
  'DNK',
  'NOR',
  'SWE',
  'FIN',
  'BEL',
  'ESP',
  'ISL',
  'TWN',
  'CHE',
  'IRL',
  'AUT',
  'SGP',
  'ISR',
  'PHL',
  'UKR',
];
const hostility = { PRK: -68, RUS: -48, CHN: -15, IRN: -52, CUB: -28, VEN: -27, BLR: -23, SYR: -30 };
const powers = {
  CHN: 128,
  RUS: 95,
  IND: 88,
  GBR: 72,
  FRA: 73,
  DEU: 65,
  JPN: 67,
  KOR: 65,
  CAN: 49,
  MEX: 40,
  IRN: 55,
  TUR: 61,
  ISR: 64,
  AUS: 53,
  BRA: 56,
  PRK: 49,
  PAK: 56,
  USA: 150,
};
const items = ['Energy', 'Food', 'Metals', 'Technology', 'Goods'];
const exportsByType = [
  'CAN SAU IRN NGA RUS KWT QAT ARE VEN DZA IRQ NOR OMN AGO LBY AZE KAZ',
  'MEX ARG BRA NZL THA UKR ETH COL VNM ESP IDN PAK URY',
  'CHL AUS ZAF PER COD ZMB BOL GRL MNG GIN',
  'TWN KOR JPN DEU CHN GBR FRA ISR IND SGP CHE FIN SWE',
  'ITA NLD TUR EGY IDN POL AUT GRC',
];
for (const k of keys) {
  let t = W[k],
    h = [...k].reduce((a, b) => a * 31 + b.charCodeAt(0), 0);
  t.base =
    hostility[k] ??
    (treaties.includes(k)
      ? k === 'CAN'
        ? 80
        : k === 'MEX'
          ? 53
          : 68
      : friends.includes(k)
        ? 49
        : (h % 42) - 12);
  t.power =
    powers[k] || round(7 + Math.min(49, Math.sqrt(t.g) * 0.61 + Math.sqrt(t.p) * 1.55) + (h % 8));
  t.item = exportsByType.findIndex((s) => s.split(' ').includes(k));
  if (t.item === -1) t.item = h % 5;
  t.value = round(4 + Math.min(31, Math.sqrt(t.g) * 0.45 + (k === 'CAN' || k === 'MEX' ? 6 : 0)));
}
let S;
function fresh(seed = Date.now() >>> 0) {
  let s = {
    version: 1,
    seed,
    turn: 0,
    path: -1,
    phase: 0,
    step: 0,
    name: 'Alex Mercer',
    age: 42,
    start: 0,
    diff: 1,
    gen: 1,
    history: [],
    heir: null,
    money: 1250,
    gdp: 28800,
    debt: 18600,
    infl: 2.8,
    jobs: 4.6,
    infra: 62,
    ip: 75,
    pop: 58,
    order: 72,
    army: 68,
    workers: 58,
    elite: 65,
    civic: 61,
    ready: 86,
    health: 100,
    guard: 55,
    heat: 12,
    fatigue: 0,
    tax: 24,
    social: 100,
    defense: 100,
    civil: 100,
    div: 36,
    sea: 12,
    air: 18,
    losses: 0,
    plan: 0,
    tech: [0, 0, 0, 0],
    research: null,
    laws: [0, 0, 0, 0, 0],
    cd: {},
    countries: {},
    wars: [],
    focus: -1,
    honors: [],
    streak: 0,
    envoy: 12,
    series: [28800],
    growth: 2.1,
    news: [],
    queued: null,
    over: null,
    eventTurn: 8,
    deck: [],
    conquered: 0,
    won: 0,
    term: 0,
  };
  for (const k of foreign)
    s.countries[k] = { rel: W[k].base, trade: treaties.includes(k), ally: false, occ: null, truce: 0 };
  s.news.push([0, 'Washington, D.C.', 'A divided nation prepares for a change of power.']);
  return s;
}
function rng() {
  S.seed = (Math.imul(S.seed, 1664525) + 1013904223) >>> 0;
  return S.seed / 4294967296;
}
const pick = (a) => a[floor(rng() * a.length)],
  date = (q = S.turn) => ['Jan', 'Apr', 'Jul', 'Oct'][q % 4] + ' 1, ' + (2028 + floor(q / 4));
const age = () => S.age + floor((S.turn - S.start) / 4),
  duration = (q) => floor(q / 4) + 'y ' + (q % 4) * 3 + 'm';
const nation = (k) => S.countries[k],
  owned = (k) => k === mpHome() || nation(k).occ !== null,
  war = (k) => S.wars.find((w) => w.k === k),
  enemy = (k) => S.wars.find((w) => w.k === k || w.foes.includes(k)),
  allies = () => foreign.filter((k) => nation(k).ally),
  deals = () => foreign.filter((k) => nation(k).trade),
  lands = () => foreign.filter(owned);
const goodies = (i) => Math.min(3, deals().filter((k) => W[k].item === i).length);
const ipGain = () =>
  round(7 + S.order * 0.08 + S.elite * 0.04 + (S.path === 0 ? 3 : 0) + S.laws[2] * 2 + S.tech[3] * 2);
function log(a, b) {
  S.news.unshift([S.turn, a, b]);
  S.news.length = Math.min(S.news.length, 120);
}
function effect(e) {
  for (const [k, v] of Object.entries(e)) S[k] += v;
  limits();
}
function limits() {
  for (const k of [
    'pop',
    'order',
    'army',
    'workers',
    'elite',
    'civic',
    'ready',
    'guard',
    'health',
    'heat',
    'fatigue',
    'infra',
  ])
    S[k] = clamp(S[k]);
  S.ip = clamp(S.ip, 0, 300);
  S.infl = clamp(S.infl, 0, 35);
  S.jobs = clamp(S.jobs, 1, 30);
}
function choosePath(i, name, a, d) {
  S.path = i;
  S.phase = 1;
  S.name = name || names[0];
  S.age = a;
  S.diff = d;
  effect(paths[i][5]);
  log('Washington', S.name + ' begins a bid for power as ' + paths[i][0].toLowerCase() + '.');
}
function step(i) {
  let a = rise[S.path][S.step],
    c = a[i + 2];
  effect(c[1]);
  log(a[0], c[0] + '.');
  S.step++;
  advance();
  if (S.step === 3) {
    S.phase = 2;
    S.term = S.turn;
    log('Executive charter', S.name + ' has seized power in the United States.');
    S.queued = { type: 'inaugural' };
  }
}
function relation(k, by) {
  let n = nation(k);
  n.rel = clamp(n.rel + by, -100, 100);
  if (n.trade && n.rel < 10) {
    n.trade = false;
    log('Trade suspended', W[k].n + ' has closed its market.');
  }
  if (n.ally && n.rel < 40) {
    n.ally = false;
    log('Pact broken', W[k].n + ' leaves your alliance.');
  }
}
function worldShift(amount, k) {
  for (const x of foreign)
    if (x !== k && !owned(x) && !enemy(x)) {
      let v =
        (k && W[x].r === W[k].r ? 1.45 : 1) *
        (nation(x).ally ? 0.48 : 1) *
        (S.tech[3] ? 1 - S.tech[3] * 0.07 : 1);
      relation(x, round(amount * v));
    }
}
const policies = [
  ['Universal clinics', 'health', 'Improve health, approval and worker loyalty. Costs 1.4% of output.'],
  ['Industrial credits', 'factory', 'Boost growth and business loyalty. Costs 1% of output.'],
  [
    'State broadcasting',
    'radio',
    'Gain 2 influence each turn and steady the government. Alienates civil society.',
  ],
  [
    'National service',
    'shield',
    'Cut recruitment costs by 35% and improve officer loyalty. Raises fatigue and hurts approval.',
  ],
  [
    'Open courts',
    'scale',
    'Reduce world tension faster and restore civic trust. Costs 2 influence per turn.',
  ],
];
const programs = [
  [
    'Industrial systems',
    'factory',
    'Automated ports',
    'Smart factories',
    'Circular industry',
    'Each level adds 0.7 points of growth and $10B in quarterly revenue.',
  ],
  [
    'Joint operations',
    'swords',
    'Fleet coordination',
    'Air command',
    'Joint logistics',
    'Each level adds 12% military power and improves readiness recovery.',
  ],
  [
    'Public health',
    'health',
    'Community care',
    'Early screening',
    'Precision medicine',
    'Each level raises public confidence and delays health decline.',
  ],
  [
    'Foreign service',
    'globe',
    'Language schools',
    'Arbitration courts',
    'Summit network',
    'Each level adds 2 influence per turn, softens backlash and raises trade earnings by 10%.',
  ],
];
const power = () =>
  round(
    (S.div * 2 + S.sea * 3 + S.air * 2.4) *
      (0.45 + S.ready * 0.0065) *
      (1 + 0.12 * S.tech[1]) *
      (S.path === 1 ? 1.15 : 1),
  );
const personnel = () => (S.div * 25 + S.sea * 22 + S.air * 11) / 1000;
const tradeValue = (k) =>
  round(W[k].value * (1 + S.tech[3] * 0.1 + Math.max(0, nation(k).rel - 55) / 200));
function budget(s = S) {
  let q = s.gdp / 4,
    trade = sum(deals().map(tradeValue)),
    territory = sum(lands().map((k) => round(((5 + Math.sqrt(W[k].g) * 0.82) * nation(k).occ) / 100)));
  let tax = (q * (s.tax + (s.path === 2 ? 1 : 0))) / 100 + 10 * s.tech[0],
    social = (q * 0.094 * s.social) / 100,
    defense = (q * 0.039 * s.defense) / 100 + 1.5 * s.div + 3 * s.sea + 1.6 * s.air,
    civil = (q * 0.049 * s.civil) / 100,
    interest = (s.debt * (0.022 + s.infl * 0.003 + Math.max(0, s.debt / s.gdp - 1) * 0.025)) / 4,
    laws = q * (s.laws[0] * 0.014 + s.laws[1] * 0.01),
    warCost =
      sum(s.wars.map((w) => (55 + w.commit * 1.3) * (w.stance === 1 ? 1.4 : w.stance === 2 ? 0.7 : 1))) +
      lands().length * 10,
    fixed = q * 0.025,
    rev = tax + trade + territory,
    spend = social + defense + civil + interest + laws + warCost + fixed;
  return {
    tax,
    trade,
    territory,
    social,
    defense,
    civil,
    interest,
    laws,
    warCost,
    fixed,
    rev,
    spend,
    net: round(rev - spend),
  };
}
const actions = {
  relief: ['Emergency relief', 'people', 120, 12, 3, { pop: 7, workers: 8, infl: 0.4 }],
  summit: ['National forum', 'bank', 40, 18, 3, { civic: 9, order: 6, elite: 4 }],
  protect: ['Renew the guard', 'shield', 80, 15, 5, { guard: 14, army: 3, civic: -2 }],
  roads: ['Build rail & ports', 'factory', 180, 10, 3, { infra: 10, jobs: -0.5, elite: 5 }],
  reform: ['Monetary tightening', 'bank', 35, 9, 2, { infl: -1.6, jobs: 0.5, elite: -3 }],
  drill: ['Joint exercises', 'swords', 95, 10, 2, { ready: 15, army: 6, heat: 2 }],
  rest: ['Veterans’ leave', 'medal', 90, 8, 3, { fatigue: -14, army: 6, ready: -4 }],
  rally: ['Public address', 'radio', 10, 16, 2, { pop: 5, order: 3 }],
  clinic: ['Medical retreat', 'health', 65, 12, 6, { health: 7, order: -2 }],
  detente: ['World peace summit', 'globe', 160, 35, 6, { heat: -13 }],
};
function pay(b, p) {
  S.money -= b;
  S.ip -= p;
}
const cooldown = (k) => Math.max(0, (S.cd[k] || 0) - S.turn);
function domestic(k) {
  let [a, , b, p, q, e] = actions[k];
  pay(b, p);
  effect(e);
  S.cd[k] = S.turn + q;
  if (k === 'detente') worldShift(7);
  log('Executive order', a + ' approved.');
}
const arms = [
  ['div', 'Army divisions', 'tank', 4, 120],
  ['sea', 'Carrier groups', 'ship', 1, 140],
  ['air', 'Air wings', 'jet', 2, 110],
];
const price = (i) => round(arms[i][4] * (S.laws[3] ? 0.65 : 1) * (1 - 0.06 * goodies(2)));
function recruit(i) {
  let [a, b, , n] = arms[i];
  pay(price(i), 10);
  S[a] += n;
  effect({ ready: -3, army: 2 });
  log('Mobilization', n + ' new ' + b.toLowerCase() + ' commissioned.');
}
const researchCost = (i) => round((130 + S.tech[i] * 85) * (1 - 0.06 * goodies(3)));
function research(i) {
  pay(researchCost(i), 12);
  S.research = { i, q: 4 + S.tech[i] * 2 };
  log('Research', programs[i][S.tech[i] + 2] + ' funded.');
}
const loyalty = () => round(0.29 * S.army + 0.24 * S.workers + 0.2 * S.elite + 0.27 * S.civic);
const risk = () =>
  clamp(
    (Math.max(0, 55 - S.pop) * 0.045 +
      Math.max(0, 58 - S.order) * 0.062 +
      Math.max(0, 45 - S.civic) * 0.05 +
      S.heat * 0.008 +
      S.wars.length * 0.35 +
      Math.max(0, 50 - S.guard) * 0.055 -
      0.38) *
      (1.2 - S.guard * 0.009) *
      [0.65, 1, 1.45][S.diff],
    0,
    25,
  );
const coup = () =>
  clamp(
    (Math.max(0, 42 - S.order) * 0.45 +
      Math.max(0, 40 - S.army) * 0.5 +
      Math.max(0, 32 - S.pop) * 0.35) *
      [0.65, 1, 1.45][S.diff],
  );
const succession = () =>
  S.heir
    ? clamp(
        round(
          S.pop * 0.3 +
            S.order * 0.24 +
            loyalty() * 0.22 +
            S.heir.skill * 0.36 +
            S.heir.bonus -
            S.wars.length * 6 -
            S.fatigue * 0.09 -
            (S.diff - 1) * 5,
        ),
        1,
        100,
      )
    : 0;
function appoint(i, name) {
  let [type, years, skill, bonus] = heirs[i];
  S.heir = { name: name || names[(S.gen + 1) % names.length], type, years, skill, bonus, turn: S.turn };
  pay(65, 25);
  log('Dynasty', S.heir.name + ' is designated heir.');
}
const heirs = [
  ['Family heir', 22, 24, 6],
  ['Cabinet protégé', 36, 51, 0],
  ['Senior commander', 48, 63, -2],
];
function end(title, body) {
  S.over = { title, body };
  S.queued = null;
  log(title, body);
}
function inherit(retire = false) {
  const h = S.heir,
    old = S.name,
    reason = retire ? 'stepped down' : 'died of old age';
  if (!h)
    return end(
      'The line ends',
      old +
        ' ' +
        reason +
        ' at age ' +
        age() +
        ' without naming an heir. The council dissolved the throne.',
    );
  if (rng() * 100 >= succession())
    return end(
      'Succession failed',
      old +
        ' ' +
        reason +
        '. The council rejected ' +
        h.name +
        ' despite a ' +
        succession() +
        '% chance of succession.',
    );
  S.history.unshift([old, age(), S.turn - S.term, S.honors.length]);
  S.focus = -1;
  S.honors = [];
  S.streak = 0;
  S.gen++;
  S.age = h.years + floor((S.turn - h.turn) / 4);
  S.name = h.name;
  S.start = S.term = S.turn;
  S.health = 100;
  S.heir = null;
  effect({ ip: -20, order: -7, pop: -4, guard: -6 });
  log('Succession', S.name + ' succeeds ' + old + '. The dynasty holds.');
  S.queued = { type: 'heir', old };
}
// Foreign policy and a front-based combat model
function strength(k) {
  if (mpPlayer(k)) return mpPlayer(k).power;
  return round(
    W[k].power * (1 + Math.min(0.6, S.turn / 320) + Math.max(0, -nation(k).rel - 40) * 0.002),
  );
}
function danger(k) {
  const n = nation(k);
  if (mpHuman(k) || mpBlocked(k) || S.locked?.[k] || owned(k) || enemy(k) || n.ally || n.truce > S.turn)
    return 0;
  return clamp(
    (Math.max(0, 10 - n.rel) * 0.57 + S.heat * 0.46 - 12 + (n.trade ? -14 : 0)) * (0.8 + S.diff * 0.2),
    0,
    86,
  );
}
const allocation = () => sum(S.wars.map((w) => w.commit)),
  distance = (k) =>
    S.home
      ? mpDistance(k)
      : ['CAN', 'MEX'].includes(k)
        ? 1
        : W[k].r === 'North America'
          ? 0.94
          : ['South America', 'Europe'].includes(W[k].r)
            ? 0.84
            : 0.72;
function battle(w) {
  if (w.duel) return mpPower(w);
  const logistic = Math.min(1, distance(w.k) + S.sea * 0.009 + goodies(0) * 0.025),
    bonus = S.plan === 0 ? 1 : S.plan === 1 ? 1.13 : 0.93;
  const help = sum(allies().map((k) => strength(k))) * 0.16,
    opp = sum(w.foes.map((k) => strength(k))) * 0.55;
  let atk = round(
    (((power() * w.commit) / 100) * logistic * bonus + help / Math.max(1, S.wars.length)) *
      (w.stance === 1 ? 1.24 : w.stance === 2 ? 0.8 : 1) *
      (1 - S.fatigue / 270),
  );
  let def = round(
    (strength(w.k) + opp) * (1 + S.heat * 0.0018) * [0.85, 1, 1.2][S.diff] * (w.counter ? 0.85 : 1),
  );
  return { atk, def, logistic };
}
function hostile(k) {
  return foreign
    .filter((x) => x !== k && danger(x) > 0)
    .sort((a, b) => danger(b) - danger(a) || W[b].power - W[a].power);
}
function join(w, x) {
  w.foes.push(x);
  let n = nation(x);
  n.trade = false;
  relation(x, -60);
  log('Coalition expands', W[x].n + ' joins ' + W[w.k].n + ' against you.');
}
function declare(k, commit, counter = false) {
  let n = nation(k);
  if (!counter) pay(115, 26);
  n.trade = n.ally = false;
  n.rel = -100;
  let w = { k, commit, foes: [], progress: 0, stance: 0, turns: 0, counter };
  S.wars.push(w);
  if (!counter) {
    effect({ heat: 17, pop: -5, order: -3, civic: -5 });
    worldShift(-12, k);
  }
  log(
    counter ? 'Coalition offensive' : 'War declared',
    W[k].n + (counter ? ' has opened a front against you.' : ' is at war with ' + W[mpHome()].n + '.'),
  );
  if (!counter)
    for (let x of hostile(k).slice(0, 6))
      if (w.foes.length < 2 && rng() * 100 < danger(x) * 0.55) join(w, x);
}
function endWar(w, how) {
  let k = w.k,
    n = nation(k);
  S.wars = S.wars.filter((v) => v !== w);
  for (let x of [k, ...w.foes]) nation(x).truce = S.turn + 12;
  if (how === 'annex') {
    n.occ = 32;
    S.conquered++;
    S.won++;
    effect({ heat: 11, fatigue: -6, pop: 4, order: -4, army: 7 });
    worldShift(-7, k);
    log('Annexation', W[k].n + ' is now under your control.');
  } else if (how === 'treaty') {
    S.won++;
    n.rel = 15;
    effect({ money: round(55 + Math.sqrt(W[k].g) * 2), fatigue: -10, pop: 5, order: 4, heat: -7 });
    log('Treaty signed', W[k].n + ' accepts your terms.');
  } else if (how === 'peace') {
    effect({ heat: -5, pop: -4, army: -5, fatigue: -8, money: -80 });
    log('Ceasefire', 'A three-year truce begins with ' + W[k].n + '.');
  } else {
    effect({ army: -17, order: -20, pop: -16, money: -320, fatigue: -10 });
    log('Front lost', 'Defeat against ' + W[k].n + ' has shaken the regime.');
    if (w.counter)
      end(
        'Government overthrown',
        'A foreign coalition entered ' + W[mpHome()].c[0] + '. The Directorate surrendered.',
      );
  }
}
function combat() {
  for (const w of [...S.wars]) {
    if (w.duel || w.progress >= 100) continue;
    w.turns++;
    if (w.foes.length < 4 && w.turns % 2 === 0) {
      let pool = hostile(w.k).slice(0, 10);
      if (pool.length) {
        let k = pick(pool);
        if (rng() * 100 < danger(k) * 0.62) join(w, k);
      }
    }
    let { atk, def } = battle(w);
    let change = clamp(round(((atk - def) / Math.max(atk, def)) * 40 + 6 + (rng() - 0.5) * 13), -35, 42);
    if (w.stance === 2) change = Math.max(change, -8);
    w.progress = clamp(w.progress + change, -100, 100);
    let losses = round(
      (0.5 + rng()) *
        (1 + def / 42) *
        (w.stance === 1 ? 1.7 : w.stance === 2 ? 0.48 : 1) *
        (S.plan === 2 ? 0.65 : 1) *
        1000,
    );
    S.losses += losses;
    S.ready -= 2 + losses / 1800;
    S.fatigue += (w.stance === 1 ? 5 : 3) + (S.plan === 1 ? 1 : 0);
    if (rng() < losses / 14500 && S.div > 2) S.div--;
    log(
      W[w.k].n + ' front',
      plus(change) + ' front progress. ' + losses.toLocaleString('en-US') + ' casualties.',
    );
    if (w.progress <= -100) endWar(w, 'defeat');
    else if (w.progress === 100) log('Victory', 'Choose terms for ' + W[w.k].n + ' in Military.');
    if (S.over) return;
  }
}
const events = [
  [
    'River basin floods',
    'The river has broken through two levees. County leaders ask for emergency housing.',
    ['Open the reserve fund', { money: -165, pop: 6, workers: 7 }],
    ['Send the engineers', { ready: -9, infra: 4, army: 4 }],
    ['Leave recovery to the states', { pop: -6, order: -4 }],
  ],
  [
    'The pension march',
    'Retirees have filled the avenues outside the legislature. Their checks have fallen behind prices.',
    ['Index pensions', { money: -200, pop: 7, infl: 0.4 }],
    ['Offer a one-time payment', { money: -75, order: 3 }],
    ['Hold the line', { elite: 5, workers: -9, pop: -4 }],
  ],
  [
    'A place at the table',
    'The new trade congress asks your cabinet to sponsor its arbitration office.',
    ['Sponsor the office', { money: -110, heat: -8, ip: 14 }],
    ['Offer observers', { ip: 7 }],
    ['Walk out', { elite: 4, heat: 6, ip: 17 }],
  ],
  [
    'The general’s memoir',
    'A retired general is preparing to publish a damaging account of the cabinet.',
    ['Allow publication', { civic: 9, order: -5 }],
    ['Release the minutes', { ip: -15, pop: 4, civic: 5 }],
    ['Seal the archives', { army: 6, civic: -12, order: 4 }],
  ],
  [
    'The semiconductor race',
    'A consortium wants a long contract to manufacture chips domestically.',
    ['Back the new foundry', { money: -235, infra: 9, jobs: -0.6 }],
    ['Invite international bids', { elite: -5, heat: -4, infra: 4 }],
    ['Protect the treasury', { elite: 4, workers: -3 }],
  ],
  [
    'Capital blackout',
    'Half the city goes dark during your annual address. The power grid needs repairs.',
    ['Rebuild the grid', { money: -160, infra: 8, pop: 4 }],
    ['Patch the fault', { money: -45, order: -2 }],
    ['Delay repairs', { infra: -7, pop: -4 }],
  ],
  [
    'The cabinet leak',
    'The morning papers report that two ministers diverted funds.',
    ['Call an inquiry', { elite: -6, civic: 9, pop: 5 }],
    ['Replace the cabinet', { ip: -18, order: 6, guard: 4 }],
    ['Close ranks', { elite: 6, pop: -8, civic: -6 }],
  ],
  [
    'A record harvest',
    'Grain silos are overflowing and exporters expect a windfall.',
    ['Ship the surplus', { money: 145, elite: 6 }],
    ['Stock school kitchens', { workers: 7, pop: 5, infl: -0.6 }],
    ['Donate abroad', { heat: -7, ip: 10 }],
  ],
  [
    'The spring exercises',
    'Defense chiefs request a larger exercise on short notice.',
    ['Approve the deployment', { money: -135, ready: 12, army: 8, heat: 5 }],
    ['Invite foreign observers', { heat: -6, ready: 5, army: -3 }],
    ['Send the troops home', { fatigue: -7, army: -4, pop: 3 }],
  ],
  [
    'Campus boycotts',
    'Students across the country have boycotted classes to demand independent university boards.',
    ['Allow elections', { civic: 12, ip: -10 }],
    ['Fund scholarships', { money: -100, pop: 6 }],
    ['Back the rectors', { order: 4, civic: -10, ip: 9 }],
  ],
  [
    'A divided court',
    'Several governors refuse to recognize a new executive order.',
    ['Negotiate a compromise', { ip: -15, order: 5, civic: 5 }],
    ['Delegate to the states', { civic: 9, elite: -5 }],
    ['Insist on compliance', { army: 5, pop: -5, order: -4 }],
  ],
  [
    'The bond auction',
    'Traders see signs of inflation ahead of the next bond sale.',
    ['Support the currency', { money: -120, infl: -1.2, elite: 6 }],
    ['Put jobs first', { jobs: -0.7, infl: 0.7, workers: 6 }],
    ['Make no announcement', { ip: 6, elite: -3 }],
  ],
  [
    'A new rail corridor',
    'Two rival bids arrive to connect the coasts by high-speed rail.',
    ['Use public funds', { money: -250, infra: 12, workers: 7 }],
    ['Sell concessions', { money: 130, elite: 6, workers: -7 }],
    ['Reject both bids', { civic: 4, infra: -3 }],
  ],
  [
    'Diplomatic incident',
    'A visiting delegation leaves the summit after a public dispute over tariffs.',
    ['Make a concession', { money: -70, heat: -7, elite: -3 }],
    ['Issue a joint statement', { ip: -8, heat: -2 }],
    ['Stand firm', { ip: 15, heat: 6, pop: 3 }],
  ],
  [
    'The winter fuel bill',
    'Heating costs are rising and the coldest weeks lie ahead.',
    ['Cap prices', { money: -140, pop: 7, elite: -6 }],
    ['Subsidize imports', { money: -75, infl: -0.4, workers: 4 }],
    ['Trust the market', { infl: 0.6, elite: 7, pop: -6 }],
  ],
  [
    'The state banquet',
    'The anniversary of the charter has arrived. Which guests will sit at your table?',
    ['Decorated officers', { army: 8, workers: -3 }],
    ['Labor delegates', { workers: 8, elite: -3 }],
    ['Foreign dignitaries', { heat: -4, ip: 10, army: -3 }],
  ],
  [
    'The empty district',
    'A manufacturing hub is losing residents after its largest factory closed.',
    ['Retrain workers', { money: -115, jobs: -0.4, workers: 7 }],
    ['Offer tax credits', { money: -65, elite: 6, infra: 3 }],
    ['Wait for investors', { jobs: 0.6, workers: -4 }],
  ],
  [
    'An intercepted warning',
    'Your guard reports unusual activity around the residence.',
    ['Change the detail', { money: -100, guard: 10 }],
    ['Trust the chiefs', { army: 6, guard: -4 }],
    ['Suspend public appearances', { pop: -5, guard: 7 }],
  ],
];
function drift(k, t, f = 0.16) {
  S[k] += (t - S[k]) * f;
}
function advance() {
  if (S.over || S.queued || S.wars.some((w) => w.progress === 100)) return;
  let b = budget(),
    s = S;
  s.turn++;
  s.ip += ipGain() - 2 * s.laws[4];
  s.money += b.net;
  if (s.money < 0) {
    let loan = Math.ceil(-s.money / 100) * 100;
    s.debt += loan;
    s.money += loan;
    log('Deficit', 'Bonds issued for ' + dollars(loan) + '.');
  }
  let d = s.diff - 1,
    high = s.debt / s.gdp,
    fight = s.wars.length,
    [clinics, credits, media, service, courts] = s.laws,
    cycle = Math.sin(s.turn * 0.31) * 0.85 + (rng() - 0.5) * 1.6;
  s.growth = clamp(
    1.4 +
      (s.infra - 55) * 0.025 +
      (s.order - 60) * 0.032 +
      (24 - s.tax) * 0.24 +
      (s.elite - 50) * 0.017 +
      credits * 0.9 +
      s.tech[0] * 0.7 +
      0.12 * goodies(4) +
      0.07 * deals().length -
      0.42 * Math.max(0, s.infl - 4) -
      fight * 1.6 -
      Math.max(0, high - 1) * 4 +
      cycle -
      d * 0.5,
    -15,
    10,
  );
  s.gdp = Math.max(8000, s.gdp * (1 + s.growth / 400));
  s.series.push(round(s.gdp));
  if (s.series.length > 24) s.series.shift();
  drift(
    'infl',
    3.6 -
      0.32 * goodies(0) -
      0.28 * goodies(1) +
      Math.max(0, s.growth - 3) * 0.45 +
      Math.max(0, -b.net) * 0.004 +
      fight * 0.7 +
      cycle * 0.34,
    0.22,
  );
  drift('jobs', 6.4 - s.growth * 0.69 - (s.civil - 100) * 0.022, 0.23);
  drift('infra', 60 + (s.civil - 100) * 0.58 + s.tech[0] * 4, 0.045);
  drift(
    'workers',
    62 +
      (s.social - 100) * 0.65 +
      clinics * 11 -
      (s.tax - 24) * 1.25 -
      (s.jobs - 4) * 2.8 -
      s.infl * 1.5 -
      service * 5 -
      (s.path === 0 && s.social < 100 ? 16 : 0),
  );
  drift(
    'elite',
    67 +
      (24 - s.tax) * 2.8 +
      credits * 13 +
      s.growth * 1.3 +
      deals().length * 0.4 -
      (s.path === 2 && s.tax > 26 ? 15 : 0) -
      Math.max(0, high - 1) * 25,
  );
  drift(
    'army',
    65 +
      (s.defense - 100) * 0.7 +
      service * 13 -
      s.fatigue * 0.52 +
      (s.ready - 75) * 0.23 -
      (s.path === 1 && s.defense < 100 ? 20 : 0),
  );
  drift('civic', 61 + clinics * 7 + 18 * courts - media * 26 - service * 7 - fight * 9 - s.heat * 0.17);
  drift(
    'pop',
    0.45 * s.workers +
      0.28 * s.civic +
      0.15 * s.elite +
      12 +
      s.tech[2] * 2 -
      (s.tax - 24) * 0.9 -
      (s.infl - 3) * 2 -
      s.fatigue * 0.25 -
      d * 4 +
      (s.path === 0 ? 4 : 0) +
      cycle,
  );
  drift(
    'order',
    0.46 * loyalty() +
      0.45 * s.pop +
      11 +
      media * 6 -
      (s.jobs - 4) * 1.3 -
      fight * 5 -
      Math.max(0, high - 1) * 25 -
      d * 4,
    0.17,
  );
  drift('guard', 50 + (s.civil - 100) * 0.45, 0.05);
  s.ready += clamp((s.defense - 75) / 7 + s.tech[1] * 1.3 - (fight ? 2 : 0), -6, 10);
  s.fatigue += fight ? service : -3 + service;
  s.heat -= fight ? 0 : 1.15 + courts * 0.9;
  for (let k of foreign) {
    let n = nation(k);
    if (n.occ !== null) {
      n.occ = clamp(n.occ + (s.pop - 46) * 0.08 + (s.civil - 90) * 0.03 - fight * 0.75 - 0.35);
      if (n.occ <= 0) {
        n.occ = null;
        n.rel = -75;
        n.truce = s.turn + 8;
        effect({ order: -9 });
        log('Independence', W[k].n + ' has broken away.');
      }
      continue;
    }
    if (enemy(k) || mpHuman(k) || mpBlocked(k)) continue;
    let target = W[k].base - 8 - s.heat * 0.6 + (n.trade ? 21 : 0) + (n.ally ? 35 : 0) + courts * 4;
    relation(k, (target - n.rel) * 0.024 + (rng() - 0.5) * 2.1);
  }
  if (s.research && --s.research.q <= 0) {
    let i = s.research.i;
    log('Breakthrough', programs[i][s.tech[i] + 2] + ' is complete.');
    s.tech[i]++;
    s.research = null;
  }
  limits();
  if (s.phase !== 2) return;
  combat();
  limits();
  if (s.over) return;
  if (s.heir) {
    s.heir.skill = clamp(s.heir.skill + 0.25);
    if (s.heir.years + floor((s.turn - s.heir.turn) / 4) >= 85) {
      log('Dynasty', s.heir.name + ' has retired at age 85. Choose a new heir.');
      s.heir = null;
    }
  }
  if (age() >= 60) s.health -= Math.max(0.35, (age() - 54) / 18 - 0.12 * s.tech[2] - 0.15 * clinics);
  if (s.debt / s.gdp >= 2.15 || s.order < 6 || s.pop < 5 || s.army < 5)
    return end(
      'Overthrown',
      s.debt / s.gdp >= 2.15
        ? 'The government defaulted on its debt. The cabinet deposed you.'
        : 'The government collapsed as the opposition took control of the capital.',
    );
  if (rng() * 100 < coup())
    return end(
      'Overthrown',
      'The coalition that brought you to power abandoned you. A new government has been sworn in.',
    );
  if (rng() * 100 < risk())
    return end(
      'Assassinated',
      'An assassination cut your reign short. Your rivals dismantled the Directorate before an heir could take office.',
    );
  if (
    age() >= 95 ||
    s.health <= 0 ||
    (age() >= 70 && rng() < Math.max(0.002, (age() - 69) ** 2 * 0.00024 + (100 - s.health) * 0.00017))
  )
    return inherit();
  if (!fight && s.heat > 52 && rng() < (s.heat - 48) / 190) {
    let ks = hostile().filter((k) => nation(k).rel < -50 && W[k].power > 35);
    if (ks.length) {
      let k = pick(ks);
      declare(k, 70, true);
      s.queued = { type: 'attack', k };
    }
  }
  if (!s.queued && !s.wars.some((w) => w.progress === 100)) {
    focusTick();
    if (!s.queued && s.turn >= s.envoy) foreignRequest();
  }
  if (!s.queued && !s.wars.some((w) => w.progress === 100) && s.turn >= s.eventTurn) {
    if (!s.deck.length) s.deck = events.map((_, i) => i);
    s.queued = { type: 'event', i: s.deck.splice(floor(rng() * s.deck.length), 1)[0] };
    s.eventTurn = s.turn + 4 + floor(rng() * 4);
  }
  limits();
}

const objectives = [
  [
    'Bread and roses',
    'people',
    'Keep approval at 75% or higher and unemployment below 5% for 4 consecutive quarters.',
    4,
    () => S.pop >= 75 && S.jobs < 5,
    { ip: 50, civic: 10, order: 8 },
  ],
  [
    'Atlantic compact',
    'trade',
    'Maintain 3 defense pacts and at least 8 trade routes for 4 consecutive quarters.',
    4,
    () => allies().length >= 3 && deals().length >= 8,
    { money: 350, heat: -15, elite: 9 },
  ],
  [
    'Balanced books',
    'bank',
    'Hold debt below 60% of GDP and quarterly income above expenses for 6 consecutive quarters.',
    6,
    () => S.debt / S.gdp < 0.6 && budget().net > 0,
    { infra: 12, ip: 45, workers: 10 },
  ],
  [
    'Command of the seas',
    'ship',
    'Field 16 carrier groups at 85% readiness or more for 3 consecutive quarters.',
    3,
    () => S.sea >= 16 && S.ready >= 85,
    { money: 240, army: 12, ip: 35 },
  ],
  [
    'A lasting empire',
    'flag',
    'Hold 2 foreign territories at 50% local support or higher for 3 consecutive quarters.',
    3,
    () => lands().filter((k) => nation(k).occ >= 50).length >= 2,
    { ip: 60, order: 14, heat: -18 },
  ],
  [
    'The next generation',
    'crown',
    'Maintain at least an 85% succession chance and 70% stability for 4 consecutive quarters.',
    4,
    () => succession() >= 85 && S.order >= 70,
    { guard: 15, health: 8, ip: 35 },
  ],
];
function focusTick() {
  if (S.focus < 0) return;
  let [title, , , q, met, reward] = objectives[S.focus];
  S.streak = met() ? S.streak + 1 : 0;
  if (S.streak >= q) {
    S.honors.push(S.focus);
    S.focus = -1;
    S.streak = 0;
    effect(reward);
    log('National ambition', title + ' achieved. Your reward has been granted.');
    S.queued = { type: 'honor', i: S.honors.at(-1) };
  }
}
function ambition() {
  openBox(
    'ambition',
    'National ambitions',
    '<p>Choose a goal to pursue during this reign. Switching resets your progress. Each ruler can complete each goal once.</p>' +
      objectives
        .map(([title, i, d, q, met, reward], j) => {
          let done = S.honors.includes(j),
            active = S.focus === j;
          return btn(
            'goal:' + j,
            `<b>${title}</b><small>${d}</small><div class="effects">${fx(reward)}</div>${done ? '<small>Completed</small>' : active ? bar('Current streak', S.streak, 'green', q, S.streak + ' / ' + q + 'Q') : ''}`,
            'option ' + (active ? 'lit' : ''),
            active || done,
          );
        })
        .join(''),
  );
}
function foreignRequest() {
  const offers = foreign.filter(
    (k) => !mpHuman(k) && !mpBlocked(k) && !owned(k) && !enemy(k) && nation(k).truce <= S.turn,
  );
  const trade = offers.filter((k) => nation(k).rel >= 15 && !nation(k).trade && W[k].value > 7);
  const rivals = offers.filter((k) => nation(k).rel < -25 && W[k].power >= 35);
  const k =
    S.heat > 35 && rivals.length
      ? pick(rivals)
      : trade.length && deals().length < 12
        ? pick(trade)
        : offers.some((k) => nation(k).trade)
          ? pick(offers.filter((k) => nation(k).trade))
          : pick(offers);
  if (!k) return;
  S.queued = { type: 'diplo', k };
  S.envoy = S.turn + 12 + floor(rng() * 6);
}
function requestData(k) {
  let n = nation(k),
    t = W[k];
  if (n.trade)
    return [
      'A fragile trade route',
      t.n +
        ' wants help modernizing its export terminals. Refusing will damage relations and may close the route.',
      ['Fund the terminals', { money: -125, elite: 6, infra: 4 }, 16],
      ['Send advisers', { ip: -16 }, 5],
      ['Refuse the request', { money: 25 }, -23],
    ];
  if (n.rel >= 15 && deals().length < 12)
    return [
      'A trade delegation',
      t.n +
        ' offers a supply of ' +
        items[t.item].toLowerCase() +
        ' worth ' +
        dollars(tradeValue(k)) +
        ' each quarter.',
      ['Open a trade route', { money: -20 }, 10],
      ['Ask for a future summit', { ip: 6 }, 3],
      ['Reject the offer', { elite: 5 }, -16],
    ];
  return [
    'An uneasy summit',
    t.n + ' is asking for a public guarantee that you will respect its borders.',
    ['Sign a three-year truce', { heat: -8, army: -6 }, 22],
    ['Keep talks open', { ip: -10 }, 6],
    ['Walk away', { heat: 6, army: 8 }, -20],
  ];
}
function envoyBox(k) {
  let a = requestData(k);
  openBox(
    'envoy',
    a[0],
    `<div class="row"><h3>${flag(k)} ${W[k].n}</h3><b class="${tone(nation(k).rel)}">${plus(nation(k).rel)} ties</b></div><p>${a[1]}</p>` +
      a
        .slice(2)
        .map(([t, e, v], i) =>
          btn(
            'envoy:' + i,
            `<b>${t}</b><div class="effects">${fx(e)}<span class="${tone(v)}">${plus(v)} ties</span></div>`,
            'option',
            e.ip < 0 && -e.ip > S.ip,
          ),
        )
        .join(''),
    true,
  );
}
function answerEnvoy(i) {
  let k = S.queued.k,
    n = nation(k),
    [a, e, by] = requestData(k)[2 + i];
  if (i === 0 && !n.trade) {
    if (n.rel >= 15 && deals().length < 12) n.trade = true;
    else n.truce = S.turn + 12;
  }
  effect(e);
  relation(k, by);
  log('Foreign affairs', W[k].n + ' · ' + a + '. Relations ' + plus(by) + '.');
  S.queued = null;
}

const glyphs = {
  world:
    '<path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z" /> <path d="M15 5.764v15" /> <path d="M9 3.236v15" />',
  bank: '<path d="M10 18v-7" /> <path d="M11.119 2.205a2 2 0 0 1 1.762 0l7.84 3.846A.5.5 0 0 1 20.5 7h-17a.5.5 0 0 1-.22-.949z" /> <path d="M14 18v-7" /> <path d="M18 18v-7" /> <path d="M3 22h18" /> <path d="M6 18v-7" />',
  chart:
    '<path d="M12 16v5" /> <path d="M16 14.639V21" /> <path d="M20 10.656V21" /> <path d="m22 3-8.646 8.646a.5.5 0 0 1-.708 0L9.354 8.354a.5.5 0 0 0-.707 0L2 15" /> <path d="M4 18.463V21" /> <path d="M8 14.656V21" />',
  people:
    '<path d="M18 21a8 8 0 0 0-16 0" /> <circle cx="10" cy="8" r="5" /> <path d="M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3" />',
  swords:
    '<path d="m13 19 6-6" /> <path d="M14.5 17.5 3.586 6.586A2 2 0 0 1 3 5.172V3h2.172a2 2 0 0 1 1.414.586L17.5 14.5" /> <path d="m14.828 6.172 2.586-2.586A2 2 0 0 1 18.828 3H21v2.172a2 2 0 0 1-.586 1.414l-2.586 2.586" /> <path d="m16 16 4 4" /> <path d="m19 21 2-2" /> <path d="m5 14 4 4" /> <path d="m5 21-2-2" /> <path d="M7.5 16.5 4 20" />',
  globe:
    '<path d="M21.54 15H17a2 2 0 0 0-2 2v4.54" /> <path d="M7 3.34V5a3 3 0 0 0 3 3 2 2 0 0 1 2 2c0 1.1.9 2 2 2a2 2 0 0 0 2-2c0-1.1.9-2 2-2h3.17" /> <path d="M11 21.95V18a2 2 0 0 0-2-2 2 2 0 0 1-2-2v-1a2 2 0 0 0-2-2H2.05" /> <circle cx="12" cy="12" r="10" />',
  crown:
    '<path d="M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z" /> <path d="M5 21h14" />',
  atom: '<circle cx="12" cy="12" r="1" /> <path d="M20.2 20.2c2.04-2.03.02-7.36-4.5-11.9-4.54-4.52-9.87-6.54-11.9-4.5-2.04 2.03-.02 7.36 4.5 11.9 4.54 4.52 9.87 6.54 11.9 4.5" /> <path d="M15.7 15.7c4.52-4.54 6.54-9.87 4.5-11.9-2.03-2.04-7.36-.02-11.9 4.5-4.52 4.54-6.54 9.87-4.5 11.9 2.03 2.04 7.36.02 11.9-4.5" />',
  settings:
    '<path d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915" /> <circle cx="12" cy="12" r="3" />',
  guide:
    '<path d="M12 5v16" /> <path d="M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z" />',
  help: '<circle cx="12" cy="12" r="10" /> <path d="M9 9.5a3 2.5 0 0 1 6 0c0 2-2 2-3 3.5" /> <path d="M12 17h.01" />',
  sound:
    '<path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z" /> <path d="M16 9a5 5 0 0 1 0 6" /> <path d="M19.364 18.364a9 9 0 0 0 0-12.728" />',
  mute: '<path d="M11 4.702a.7.7 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.7.7 0 0 0 11 19.298z" /> <path d="m16.5 14.5 5-5" /> <path d="m16.5 9.5 5 5" />',
  flag: '<path d="M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528" />',
  save: '<path d="M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" /> <path d="M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7" /> <path d="M7 3v4a1 1 0 0 0 1 1h7" />',
  download:
    '<path d="M12 15V3" /> <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /> <path d="m7 10 5 5 5-5" />',
  upload:
    '<path d="M12 3v12" /> <path d="m17 8-5-5-5 5" /> <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />',
  file: '<path d="M15 2h-4a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V8" /> <path d="M16.706 2.706A2.4 2.4 0 0 0 15 2v5a1 1 0 0 0 1 1h5a2.4 2.4 0 0 0-.706-1.706z" /> <path d="M5 7a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h8a2 2 0 0 0 1.732-1" />',
  back: '<path d="m12 19-7-7 7-7" /> <path d="M19 12H5" />',
  close: '<path d="M18 6 6 18" /> <path d="m6 6 12 12" />',
  menu: '<path d="M4 5h16" /> <path d="M4 12h16" /> <path d="M4 19h16" />',
  down: '<path d="m6 9 6 6 6-6" />',
  right: '<path d="m9 18 6-6-6-6" />',
  left: '<path d="m15 18-6-6 6-6" />',
  forward: '<path d="M5 12h14" /> <path d="m12 5 7 7-7 7" />',
  play: '<path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z" />',
  fast: '<path d="M12 6a2 2 0 0 1 3.414-1.414l6 6a2 2 0 0 1 0 2.828l-6 6A2 2 0 0 1 12 18z" /> <path d="M2 6a2 2 0 0 1 3.414-1.414l6 6a2 2 0 0 1 0 2.828l-6 6A2 2 0 0 1 2 18z" />',
  clock:
    '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /> <path d="M3 3v5h5" /> <path d="M12 7v5l4 2" />',
  date: '<path d="M8 2v3" /> <path d="M16 2v3" /> <rect x="3" y="3" width="18" height="18" rx="2" /> <path d="M3 9h18" /> <path d="M8 13h.01" /> <path d="M12 13h.01" /> <path d="M16 13h.01" /> <path d="M8 17h.01" /> <path d="M12 17h.01" /> <path d="M16 17h.01" />',
  shield:
    '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" /> <path d="m9 12 2 2 4-4" />',
  star: '<path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z" />',
  layers:
    '<path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z" /> <path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12" /> <path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17" />',
  eye: '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" /> <circle cx="12" cy="12" r="3" />',
  target:
    '<line x1="2" x2="5" y1="12" y2="12" /> <line x1="19" x2="22" y1="12" y2="12" /> <line x1="12" x2="12" y1="2" y2="5" /> <line x1="12" x2="12" y1="19" y2="22" /> <circle cx="12" cy="12" r="7" /> <circle cx="12" cy="12" r="3" />',
  plus: '<path d="M5 12h14" /> <path d="M12 5v14" />',
  minus: '<path d="M5 12h14" />',
  search: '<path d="m21 21-4.34-4.34" /> <circle cx="11" cy="11" r="8" />',
  maximize:
    '<path d="M8 3H5a2 2 0 0 0-2 2v3" /> <path d="M21 8V5a2 2 0 0 0-2-2h-3" /> <path d="M3 16v3a2 2 0 0 0 2 2h3" /> <path d="M16 21h3a2 2 0 0 0 2-2v-3" />',
  radio:
    '<path d="M16.247 7.761a6 6 0 0 1 0 8.478" /> <path d="M19.075 4.933a10 10 0 0 1 0 14.134" /> <path d="M4.925 19.067a10 10 0 0 1 0-14.134" /> <path d="M7.753 16.239a6 6 0 0 1 0-8.478" /> <circle cx="12" cy="12" r="2" />',
  scroll:
    '<path d="M15 12h-5" /> <path d="M15 8h-5" /> <path d="M19 17V5a2 2 0 0 0-2-2H4" /> <path d="M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3" />',
  money:
    '<path d="M13.744 17.736a6 6 0 1 1-7.48-7.48" /> <path d="M15 6h1v4" /> <path d="m6.134 14.768.866-.5 2 3.464" /> <circle cx="16" cy="8" r="6" />',
  ip: '<path d="M15.914 4a1.5 1.5 0 0 0-2.474-1.561l-9 9A1.5 1.5 0 0 0 5.5 14h4.002a.5.5 0 0 1 .471.666L8.086 20a1.5 1.5 0 0 0 2.475 1.56l9-9A1.5 1.5 0 0 0 18.5 10h-3.997a.5.5 0 0 1-.472-.667z" />',
  pop: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /> <path d="M16 3.128a4 4 0 0 1 0 7.744" /> <path d="M22 21v-2a4 4 0 0 0-3-3.87" /> <circle cx="9" cy="7" r="4" />',
  order:
    '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" /> <path d="m9 12 2 2 4-4" />',
  army: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />',
  medal:
    '<path d="M7.21 15 2.66 7.14a2 2 0 0 1 .13-2.2L4.4 2.8A2 2 0 0 1 6 2h12a2 2 0 0 1 1.6.8l1.6 2.14a2 2 0 0 1 .14 2.2L16.79 15" /> <path d="M11 12 5.12 2.2" /> <path d="m13 12 5.88-9.8" /> <path d="M8 7h8" /> <circle cx="12" cy="17" r="5" /> <path d="M12 18v-2h-.5" />',
  jet: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2" />',
  ship: '<path d="M12 2v2" /> <path d="M12 9.189V13" /> <path d="M19 12V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v6" /> <path d="M19.38 19A11.6 11.6 0 0 0 21 13l-8.188-3.639a2 2 0 0 0-1.624 0L3 13.001a11.6 11.6 0 0 0 2.81 7.76" /> <path d="M2 20c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1s1.2 1 2.5 1c2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" />',
  tank: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" /> <path d="M15 18H9" /> <path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14" /> <circle cx="17" cy="18" r="2" /> <circle cx="7" cy="18" r="2" />',
  factory:
    '<path d="M12 16h.01" /> <path d="M16 16h.01" /> <path d="M3 19a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8.5a.5.5 0 0 0-.769-.422l-4.462 2.844A.5.5 0 0 1 15 10.5v-2a.5.5 0 0 0-.769-.422L9.77 10.922A.5.5 0 0 1 9 10.5V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2z" /> <path d="M8 16h.01" />',
  health:
    '<path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5" /> <path d="M3.22 13H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27" />',
  scale:
    '<path d="M12 3v18" /> <path d="m19 8 3 8a5 5 0 0 1-6 0zV7" /> <path d="M3 7h1a17 17 0 0 0 8-2 17 17 0 0 0 8 2h1" /> <path d="m5 8 3 8a5 5 0 0 1-6 0zV7" /> <path d="M7 21h10" />',
  trophy:
    '<path d="M10 14.66V17a1 1 0 0 1-1 1 2 2 0 0 0-2 2v2" /> <path d="M14 14.66V17a1 1 0 0 0 1 1 2 2 0 0 1 2 2v2" /> <path d="M17.916 10H19.5A2.5 2.5 0 0 0 22 7.5V5a1 1 0 0 0-1-1h-3" /> <path d="M4 22h16" /> <path d="M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z" /> <path d="M6.084 10H4.5A2.5 2.5 0 0 1 2 7.5V5a1 1 0 0 1 1-1h3" />',
  building:
    '<path d="M10 12h4" /> <path d="M10 8h4" /> <path d="M14 21v-3a2 2 0 0 0-4 0v3" /> <path d="M6 10H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-2" /> <path d="M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16" />',
  trade:
    '<path d="m11 17 2 2a1 1 0 1 0 3-3" /> <path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4" /> <path d="m21 3 1 11h-2" /> <path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3" /> <path d="M3 4h8" />',
  bio: '<circle cx="12" cy="8" r="5" /> <path d="M20 21a8 8 0 0 0-16 0" />',
  arrow: '<path d="M16 7h6v6" /> <path d="m22 7-8.5 8.5-5-5L2 17" />',
  lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2" /> <path d="M7 11V7a5 5 0 0 1 10 0v4" />',
  check: '<path d="M20 6 9 17l-5-5" />',
  danger:
    '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" /> <path d="M12 9v4" /> <path d="M12 17h.01" />',
  news: '<path d="M15 18h-5" /> <path d="M18 14h-8" /> <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-4 0v-9a2 2 0 0 1 2-2h2" /> <rect width="8" height="4" x="10" y="6" rx="1" />',
  skull:
    '<path d="m12.5 17-.5-1-.5 1z" /> <path d="M15 22a1 1 0 0 0 1-1v-1a2 2 0 0 0 1.56-3.25 8 8 0 1 0-11.12 0A2 2 0 0 0 8 20v1a1 1 0 0 0 1 1z" /> <circle cx="15" cy="12" r="1" /> <circle cx="9" cy="12" r="1" />',
  refresh:
    '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" /> <path d="M21 3v5h-5" /> <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" /> <path d="M8 16H3v5" />',
  bolt: '<path d="M15.914 4a1.5 1.5 0 0 0-2.474-1.561l-9 9A1.5 1.5 0 0 0 5.5 14h4.002a.5.5 0 0 1 .471.666L8.086 20a1.5 1.5 0 0 0 2.475 1.56l9-9A1.5 1.5 0 0 0 18.5 10h-3.997a.5.5 0 0 1-.472-.667z" />',
  gear: '<path d="M11 10.27 7 3.34" /> <path d="m11 13.73-4 6.93" /> <path d="M12 22v-2" /> <path d="M12 2v2" /> <path d="M14 12h8" /> <path d="m17 20.66-1-1.73" /> <path d="m17 3.34-1 1.73" /> <path d="M2 12h2" /> <path d="m20.66 17-1.73-1" /> <path d="m20.66 7-1.73 1" /> <path d="m3.34 17 1.73-1" /> <path d="m3.34 7 1.73 1" /> <circle cx="12" cy="12" r="2" /> <circle cx="12" cy="12" r="8" />',
  branch:
    '<rect x="16" y="16" width="6" height="6" rx="1" /> <rect x="2" y="16" width="6" height="6" rx="1" /> <rect x="9" y="2" width="6" height="6" rx="1" /> <path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3" /> <path d="M12 12V8" />',
  pause:
    '<rect x="14" y="3" width="5" height="18" rx="1" /> <rect x="5" y="3" width="5" height="18" rx="1" />',
  map: '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" /> <circle cx="12" cy="10" r="3" />',
  crosshair:
    '<circle cx="12" cy="12" r="10" /> <line x1="22" x2="18" y1="12" y2="12" /> <line x1="6" x2="2" y1="12" y2="12" /> <line x1="12" x2="12" y1="6" y2="2" /> <line x1="12" x2="12" y1="22" y2="18" />',
  wrench:
    '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.106-3.105c.32-.322.863-.22.983.218a6 6 0 0 1-8.259 7.057l-7.91 7.91a1 1 0 0 1-2.999-3l7.91-7.91a6 6 0 0 1 7.057-8.259c.438.12.54.662.219.984z" />',
  book: '<path d="M10 2v7.751a.25.25 0 0 0 .407.195l2.28-1.834a.5.5 0 0 1 .627 0l2.28 1.834A.25.25 0 0 0 16 9.751V2" /> <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20" />',
  compass:
    '<circle cx="12" cy="12" r="10" /> <path d="m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z" />',
  message:
    '<path d="M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z" /> <path d="M7 11h10" /> <path d="M7 15h6" /> <path d="M7 7h8" />',
  hammer:
    '<path d="m15 12-9.373 9.373a1 1 0 0 1-3.001-3L12 9" /> <path d="m18 15 4-4" /> <path d="m21.5 11.5-1.914-1.914A2 2 0 0 1 19 8.172v-.344a2 2 0 0 0-.586-1.414l-1.657-1.657A6 6 0 0 0 12.516 3H9l1.243 1.243A6 6 0 0 1 12 8.485V10l2 2h1.172a2 2 0 0 1 1.414.586L18.5 14.5" />',
  gavel:
    '<path d="m14 13-8.381 8.38a1 1 0 0 1-3.001-3l8.384-8.381" /> <path d="m16 16 6-6" /> <path d="m21.5 10.5-8-8" /> <path d="m8 8 6-6" /> <path d="m8.5 7.5 8 8" />',
  spark:
    '<path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z" /> <path d="M20 2v4" /> <path d="M22 4h-4" /> <circle cx="4" cy="20" r="2" />',
  rank: '<path d="m17 11-5-5-5 5" /> <path d="m17 18-5-5-5 5" />',
  vote: '<path d="m9 12 2 2 4-4" /> <path d="M5 7c0-1.1.9-2 2-2h10a2 2 0 0 1 2 2v12H5z" /> <path d="M22 19H2" />',
  pencil:
    '<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" /> <path d="m15 5 4 4" />',
  tie: '<path d="M12 12h.01" /> <path d="M16 6V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" /> <path d="M22 13a18.15 18.15 0 0 1-20 0" /> <rect width="20" height="14" x="2" y="6" rx="2" />',
  coin: '<path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76" /> <path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8" /> <path d="M12 18V6" />',
  home: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" /> <path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />',
  numbers:
    '<path d="M3 3v16a2 2 0 0 0 2 2h16" /> <path d="M18 17V9" /> <path d="M13 17V5" /> <path d="M8 17v-3" />',
  gem: '<path d="M10.5 3 8 9l4 13 4-13-2.5-6" /> <path d="M17 3a2 2 0 0 1 1.6.8l3 4a2 2 0 0 1 .013 2.382l-7.99 10.986a2 2 0 0 1-3.247 0l-7.99-10.986A2 2 0 0 1 2.4 7.8l2.998-3.997A2 2 0 0 1 7 3z" /> <path d="M2 9h20" />',
};
const icon = (k, z = 18) =>
  '<svg width="' +
  z +
  '" height="' +
  z +
  '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  (glyphs[k] || glyphs.star) +
  '</svg>';
function flag(k) {
  let i = W[k].i;
  return (
    '<i class="flag" style="background-position:' +
    ((i % 16) / 15) * 100 +
    '% ' +
    (floor(i / 16) / 12) * 100 +
    '%"></i>'
  );
}
document.documentElement.style.setProperty('--flags', 'url("' + ATLAS.flags + '")');
let page = 'Overview',
  selected = 'USA',
  mode = 0,
  route = 0,
  units = true,
  toastTimer,
  zoomReq,
  sound = false,
  ctxAudio,
  hoverKey = '',
  showPanel = true;
const board = $('#map'),
  cx = board.getContext('2d'),
  mini = $('#mini'),
  mx = mini.getContext('2d'),
  hoverBox = $('#hover');
const layers = ['Political', 'Relations', 'Commerce', 'Military'];
let H = 0,
  B = 0,
  ratio = 1,
  scale = 1,
  centerX = -94,
  centerY = 34,
  homeScale = 1,
  hotspots = [],
  terrain = new Image(),
  noise = document.createElement('canvas');
const geo = {},
  lakes = new Path2D(ATLAS.lakes),
  states = new Path2D(ATLAS.states);
for (let k of keys) geo[k] = new Path2D(W[k].d);
noise.width = noise.height = 256;
let nx = noise.getContext('2d'),
  tex = nx.createImageData(256, 256);
for (let i = 0; i < tex.data.length; i += 4) {
  tex.data[i] = tex.data[i + 1] = tex.data[i + 2] = Math.random() * 255;
  tex.data[i + 3] = 255;
}
nx.putImageData(tex, 0, 0);
const colors = {
  USA: '#315f96',
  CAN: '#95534e',
  MEX: '#497761',
  GRL: '#708187',
  CUB: '#a56954',
  BRA: '#597657',
  COL: '#ae864f',
  VEN: '#876484',
  PER: '#90755d',
  RUS: '#85555a',
  CHN: '#984a40',
  GBR: '#9b5359',
  IND: '#ae7c44',
  AUS: '#527c74',
  ARG: '#4f7f94',
  CHL: '#986651',
  JPN: '#a26e69',
  ISL: '#566e86',
  FRA: '#546b96',
  DEU: '#727580',
  ITA: '#507767',
  ESP: '#a77c4c',
  GTM: '#717894',
  NIC: '#997a4e',
  BHS: '#4f9a9e',
};
const palette = [
  '#6a6b8c',
  '#946a5e',
  '#547987',
  '#5f846f',
  '#a88657',
  '#9f696a',
  '#796d86',
  '#7f845c',
  '#537f82',
  '#697e98',
  '#7d645b',
];
function color(k) {
  if (owned(k)) return S.home ? mpPalette[S.color] : colors.USA;
  if (S.home && !mode) {
    const leader = mpPlayer(S.occupied[k] || k);
    if (leader) return mpPalette[leader.id];
  }
  let n = nation(k);
  if (enemy(k)) return '#b5423c';
  if (mode === 1)
    return n.ally
      ? '#39ac91'
      : n.rel >= 50
        ? '#43886c'
        : n.rel >= 15
          ? '#587c6a'
          : n.rel >= -10
            ? '#77756a'
            : n.rel >= -40
              ? '#a06648'
              : '#963e41';
  if (mode === 2) return n.trade ? '#3c947a' : n.rel >= 15 ? '#6c786a' : '#654854';
  if (mode === 3)
    return n.ally ? '#38877b' : danger(k) > 24 ? '#ae633f' : W[k].power >= 65 ? '#865463' : '#586876';
  return colors[k] || palette[(W[k].i * 7) % palette.length];
}
const px = (x) => B / 2 + (x - centerX) * scale,
  py = (y) => H / 2 + (centerY - y) * scale * 1.26;
const lon = (x) => centerX + (x - B / 2) / scale,
  lat = (y) => centerY - (y - H / 2) / (scale * 1.26);
const minZoom = () => Math.min(B / 360, H / 185);
function bound() {
  scale = clamp(scale, minZoom(), 130);
  let dw = Math.min(175, (B / scale) * 0.37),
    dh = Math.min(75, (H / scale / 1.26) * 0.35);
  centerX = clamp(centerX, -185 + dw, 185 - dw);
  centerY = clamp(centerY, -70 + dh, 90 - dh);
}
function homeView() {
  scale = homeScale;
  centerX = -94;
  centerY = 34;
  if (mpHome() !== 'USA') {
    let t = W[mpHome()];
    centerX = t.c[1];
    centerY = t.c[2];
    scale = clamp(B / Math.max(36, Math.sqrt(t.a) * 3), homeScale * 0.85, 30);
  }
  bound();
  draw();
}
function resize() {
  let { width, height } = board.getBoundingClientRect();
  if (!width || !height) return;
  let wasHome = abs(homeScale - scale) < 0.02;
  B = width;
  H = height;
  ratio = Math.min(devicePixelRatio, 2);
  board.width = B * ratio;
  board.height = H * ratio;
  homeScale = Math.max(B / 128, H / 100, Math.min(B / 90, H / 80));
  if (wasHome) scale = homeScale;
  bound();
  draw();
}
function zoomAt(f, x = B / 2, y = H / 2) {
  let a = lon(x),
    b = lat(y);
  scale = clamp(scale * f, minZoom(), 130);
  centerX += a - lon(x);
  centerY += b - lat(y);
  bound();
  redraw();
}
function redraw() {
  if (!zoomReq)
    zoomReq = requestAnimationFrame(() => {
      zoomReq = 0;
      draw();
    });
}
const reliefCache = document.createElement('canvas'),
  locatorCache = document.createElement('canvas');
locatorCache.width = 370;
locatorCache.height = 162;
let baseView = {},
  locatorKey = '';
function smallMap() {
  const key = selected + lands().join('') + S.wars.map((w) => [w.k, ...w.foes].join('')).join('');
  if (key !== locatorKey) {
    locatorKey = key;
    let mx = locatorCache.getContext('2d');
    mx.fillStyle = '#0c1c2c';
    mx.fillRect(0, 0, 370, 162);
    mx.save();
    mx.translate(185, 90);
    mx.scale(0.01027, 0.01025);
    for (const k of keys) {
      mx.fillStyle = owned(k)
        ? '#739ccd'
        : enemy(k)
          ? '#dc6250'
          : k === selected
            ? '#f3cc85'
            : '#657480';
      mx.fill(geo[k], 'evenodd');
    }
    mx.restore();
  }
  mx.drawImage(locatorCache, 0, 0);
  mx.lineWidth = 2.6;
  mx.strokeStyle = '#f6d28b';
  mx.fillStyle = '#ffcf681c';
  let r = [(lon(0) + 180) * 1.027, 90 - lat(0) * 1.025, (B / scale) * 1.027, (H / scale / 1.26) * 1.025];
  mx.fillRect(...r);
  mx.strokeRect(...r);
}
// Store a margin around the viewport so drag and hover can reuse the terrain.
function baseMap(c) {
  const z = scale,
    key = mode + '-' + keys.map(color).join(''),
    overscan = 0.16;
  const dx = (centerX - baseView.x) * scale,
    dy = (baseView.y - centerY) * scale * 1.26;
  if (
    baseView.key !== key ||
    baseView.w !== B ||
    baseView.h !== H ||
    baseView.r !== ratio ||
    baseView.z !== z ||
    abs(dx) > B * overscan ||
    abs(dy) > H * overscan
  ) {
    baseView = { key, w: B, h: H, x: centerX, y: centerY, z, r: ratio };
    B *= 1 + 2 * overscan;
    H *= 1 + 2 * overscan;
    reliefCache.width = Math.ceil(B * ratio);
    reliefCache.height = Math.ceil(H * ratio);
    const cc = reliefCache.getContext('2d');
    cc.setTransform(ratio, 0, 0, ratio, 0, 0);
    paintBase(cc);
    B = baseView.w;
    H = baseView.h;
  }
  c.drawImage(
    reliefCache,
    round((B * overscan + (centerX - baseView.x) * scale) * ratio),
    round((H * overscan + (baseView.y - centerY) * scale * 1.26) * ratio),
    B * ratio,
    H * ratio,
    0,
    0,
    B,
    H,
  );
}
function draw() {
  if (!B || !S) return;
  let c = cx,
    sc = scale / 100;
  hotspots = [];
  c.setTransform(ratio, 0, 0, ratio, 0, 0);
  baseMap(c);
  c.save();
  c.translate(px(0), py(0));
  c.scale(sc, sc * 1.26);
  const outline = (k, col, w) => {
    c.strokeStyle = col;
    c.lineWidth = w / sc;
    c.stroke(geo[k]);
  };
  for (let k of [mpHome(), ...lands(), ...S.wars.map((w) => w.k), selected, hoverKey].filter(
    (k, i, a) => k && a.indexOf(k) === i,
  )) {
    let gold = enemy(k) ? '#ff836d' : k === hoverKey && k !== selected ? '#fffbdf' : '#ffd88a';
    outline(k, '#08182bbd', 3.5);
    outline(k, gold, scale < 4 ? 1 : 1.7);
    if (k === hoverKey || (k === selected && k !== mpHome())) {
      c.fillStyle = '#fff4b31c';
      c.fill(geo[k], 'evenodd');
    }
  }
  c.restore();
  if (mode === 2 || mode === 3 || S.wars.length) {
    const route = (k, col, from = mpHome()) => {
      let [a, b] = W[from].c.slice(1),
        [x, y] = W[k].c.slice(1);
      c.beginPath();
      c.moveTo(px(a), py(b));
      c.quadraticCurveTo(
        px((a + x) / 2),
        py((b + y) / 2 + Math.min(24, abs(x - a) * 0.27)),
        px(x),
        py(y),
      );
      c.strokeStyle = col;
      c.lineWidth = 1.8;
      c.setLineDash([6, 4]);
      c.stroke();
      c.setLineDash([]);
    };
    if (mode === 2) for (let k of deals()) route(k, '#86e6ad');
    if (mode === 3) for (let k of allies()) route(k, '#66d2bb');
    for (let w of S.wars) {
      route(w.k, '#ffb49e');
      for (let f of w.foes) route(w.k, '#ff9080', f);
    }
  }
  labelsOnMap(c);
  for (const w of S.wars) {
    const t = W[w.k],
      x = round(px(t.c[1])),
      y = round(py(t.c[2]) - 25);
    if (x < 0 || x > B || y < 0 || y > H) continue;
    c.save();
    c.translate(x, y);
    c.fillStyle = '#26181c';
    c.fillRect(-26, -12, 52, 24);
    c.strokeStyle = '#ed9784';
    c.lineWidth = 1;
    c.strokeRect(-25.5, -11.5, 51, 23);
    c.fillStyle = '#ffdfba';
    c.font = 'bold 12px Plex, sans-serif';
    c.textAlign = 'center';
    c.fillText(plus(w.progress), 0, 3);
    c.fillStyle = w.progress < 0 ? '#ed7565' : '#78c9a3';
    c.fillRect(-23, 7, (46 * (w.progress + 100)) / 200, 2);
    c.restore();
    hotspots.unshift({ x, y, i: 'front' });
  }
  let grad = c.createRadialGradient(
    B * 0.5,
    H * 0.5,
    Math.min(B, H) * 0.27,
    B * 0.5,
    H * 0.5,
    Math.hypot(B, H) * 0.55,
  );
  grad.addColorStop(0, '#050e1900');
  grad.addColorStop(1, '#040c1575');
  c.fillStyle = grad;
  c.fillRect(0, 0, B, H);
  smallMap();
}
function paintBase(c) {
  let sc = scale / 100;
  let sea = c.createLinearGradient(0, 0, B * 0.65, H);
  sea.addColorStop(0, '#18364b');
  sea.addColorStop(0.55, '#122c41');
  sea.addColorStop(1, '#0c2235');
  c.fillStyle = sea;
  c.fillRect(0, 0, B, H);
  c.save();
  c.translate(px(0), py(0));
  c.scale(sc, sc * 1.26);
  c.lineJoin = 'round';
  c.lineCap = 'round';
  const outline = (k, col, w) => {
    c.strokeStyle = col;
    c.lineWidth = w / sc;
    c.stroke(geo[k]);
  };
  for (let w of [15, 8, 4]) {
    c.strokeStyle = '#73bdd414';
    c.lineWidth = w / sc;
    for (let k of keys) c.stroke(geo[k]);
  }
  for (let k of keys) {
    c.fillStyle = color(k);
    c.fill(geo[k], 'evenodd');
  }
  c.fillStyle = '#17354a';
  c.fill(lakes, 'evenodd');
  c.strokeStyle = '#93acb888';
  c.lineWidth = 0.55 / sc;
  c.stroke(lakes);
  if (scale > 3) {
    c.strokeStyle = 'rgba(235,218,185,.35)';
    c.lineWidth = 0.65 / sc;
    c.stroke(states);
  }
  c.restore();
  if (terrain.complete && terrain.naturalWidth) {
    c.save();
    c.globalCompositeOperation = 'overlay';
    c.globalAlpha = 0.74;
    c.drawImage(terrain, px(-180), py(90), scale * 360, scale * 180 * 1.26);
    c.restore();
  }
  c.save();
  c.globalCompositeOperation = 'soft-light';
  c.globalAlpha = 0.135;
  c.fillStyle = c.createPattern(noise, 'repeat');
  c.fillRect(0, 0, B, H);
  c.restore();
  c.beginPath();
  let step = scale > 25 ? 5 : scale < 5 ? 20 : 10;
  for (let i = -180; i <= 180; i += step) {
    c.moveTo(px(i), 0);
    c.lineTo(px(i), H);
  }
  for (let i = -80; i <= 90; i += step) {
    c.moveTo(0, py(i));
    c.lineTo(B, py(i));
  }
  c.lineWidth = 0.65;
  c.strokeStyle = '#b7d6e02b';
  c.stroke();
  c.save();
  c.translate(px(0), py(0));
  c.scale(sc, sc * 1.26);
  for (let k of keys) outline(k, '#162533b0', 1.9);
  for (let k of keys) outline(k, '#f5e2bf9c', 0.68);
  c.restore();
}
function star(c, x, y, r, color) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    let a = (Math.PI * i) / 5 - Math.PI / 2,
      q = r * (i % 2 ? 0.44 : 1);
    c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
  }
  c.closePath();
  c.fillStyle = color;
  c.fill();
}
function labelsOnMap(c) {
  let small = B < 570,
    boxes = small
      ? [
          [B - 55, 0, B, 55],
          [0, 0, 219, 43],
        ]
      : [
          [B - 95, 0, B, 98],
          [0, 0, 205, 58],
        ];
  function reserve(x, y, w, h, force = false) {
    const v = [x - w / 2 - 2, y - h / 2 - 2, x + w / 2 + 2, y + h / 2 + 2];
    if (!force && boxes.some((a) => v[0] < a[2] && v[2] > a[0] && v[1] < a[3] && v[3] > a[1]))
      return false;
    boxes.push(v);
    return true;
  }
  function label(
    txt,
    x,
    y,
    size,
    col,
    sp = 0,
    font = '600 ',
    face = 'Cinzel, Georgia, serif',
    force = false,
    rot = 0,
  ) {
    if (x < -90 || y < -15 || x > B + 90 || y > H + 10) return;
    c.save();
    c.font = font + size + 'px ' + face;
    c.letterSpacing = sp + 'px';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    let w = c.measureText(txt).width;
    if (!reserve(x, y, w, size + 2, force)) {
      c.restore();
      return false;
    }
    c.translate(x, y);
    c.rotate(rot);
    c.lineJoin = 'round';
    c.shadowColor = '#030e19';
    c.shadowBlur = 3;
    c.shadowOffsetY = 1;
    c.strokeStyle = '#09172688';
    c.lineWidth = size > 15 ? 2.5 : 1.8;
    c.strokeText(txt, 0, 0);
    c.fillStyle = col;
    c.fillText(txt, 0, 0);
    c.restore();
    return true;
  }
  let us = clamp(scale * 2.1, 10, 24);
  if (scale >= 1.65)
    label(
      'UNITED STATES',
      px(-100),
      py(39.5),
      us,
      '#fff3d3',
      clamp(scale * 0.31, 0.3, 4),
      '650 ',
      undefined,
      true,
    );
  function capital(k, force = false) {
    let [name, a, b] = W[k].c,
      x = px(a),
      y = py(b),
      home = k === mpHome(),
      r = home ? 8 : 4.5;
    if (x < -8 || x > B + 8 || y < 0 || y > H) return;
    if (!reserve(x, y, r * 2, r * 2, force)) return;
    c.save();
    c.beginPath();
    c.arc(x, y, r + 1.5, 0, Math.PI * 2);
    c.fillStyle = '#0d1b2a';
    c.fill();
    c.strokeStyle = home ? '#ffdb80' : '#f2dbab';
    c.lineWidth = 1.3;
    c.stroke();
    star(c, x, y, r, home ? '#ffda85' : '#f4e1c0');
    c.restore();
    let sz = small ? 10 : home ? 13 : 11.5;
    c.font = '500 ' + sz + 'px Plex, sans-serif';
    let ww = c.measureText(name).width;
    label(
      name,
      x + (x + ww + 18 < B || !small ? 1 : -1) * (ww / 2 + r + 5),
      y + 1,
      sz,
      home ? '#ffe5ac' : '#f3e6d3',
      0.1,
      home ? '650 ' : '500 ',
      'Plex, sans-serif',
      home && scale > 6,
    );
  }
  if (scale >= 2.9 || S.home) capital(mpHome(), true);
  if (S.home)
    for (let p of S.players) if (!p.out && p.k !== mpHome() && p.k !== selected) capital(p.k, true);
  if (selected !== mpHome()) capital(selected, true);
  if (units && scale > 5.4 && mode !== 2 && mode !== 1) {
    let positions = [
      [-131, 33, 'ship', floor(S.sea / 2)],
      [-58, 31, 'ship', Math.ceil(S.sea / 2)],
      [-106, 46, 'tank', S.div],
      [-96, 32, 'jet', S.air],
    ];
    if (mpHome() !== 'USA') {
      const [name, x, y] = W[mpHome()].c;
      positions = [
        [x - 60 / scale, y + 38 / scale, 'tank', S.div],
        [x + 5 / scale, y + 38 / scale, 'jet', S.air],
        [x + 70 / scale, y + 38 / scale, 'ship', S.sea],
      ];
    }
    for (let [a, b, i, n] of positions) {
      let x = px(a),
        y = py(b);
      if (!reserve(x, y, 46, 24)) continue;
      c.save();
      c.translate(round(x), round(y));
      c.fillStyle = '#09131ca6';
      c.fillRect(-24, -9, 48, 23);
      c.fillStyle = '#152b43';
      c.fillRect(-24, -12, 48, 22);
      c.strokeStyle = '#d9bf87';
      c.lineWidth = 1;
      c.strokeRect(-23.5, -11.5, 47, 21);
      c.fillStyle = '#4876a6';
      c.fillRect(-22, -10, 24, 18);
      c.fillStyle = '#ffefd2';
      c.font = '600 12px Plex, sans-serif';
      c.textAlign = 'center';
      c.fillText(n, 12, 3);
      c.translate(-20, -8);
      c.fill(
        new Path2D(
          {
            ship: 'M0 7H20L16 12H4ZM4 6V4H8V1H10V3H13V5H17V6ZM1 14L5 13H16L19 14Z',
            tank: 'M1 8H17L19 10L16 13H3L0 10ZM3 7L5 3H12L14 5H21V6H14V7Z',
            jet: 'M10 0L12 2V5L20 10V11L12 9V12L15 14H5L8 12V9L0 11V10L8 5V2Z',
          }[i],
        ),
      );
      c.restore();
      hotspots.push({ x, y, i });
    }
  }
  let custom = {
    CAN: [-106, 56.5, 2.3, 5.4],
    MEX: [-103, 24.8, 1.55, 2, -0.02],
    GRL: [-41, 71, 1.55, 3],
    BRA: [-53, -8, 2, 3],
    RUS: [90, 61, 2.8, 6],
    CHN: [104, 35, 2.2, 3],
    AUS: [134, -24, 2, 2.6],
    CUB: [-78.5, 21.7, 1, 0.9, 0.18],
    COL: [-73.5, 4, 1, 0.6],
    VEN: [-66, 7, 1, 0.45],
  };
  for (let k of [
    'CAN',
    'MEX',
    ...keys.filter((k) => !['CAN', 'MEX', 'USA'].includes(k)).sort((a, b) => W[b].a - W[a].a),
  ]) {
    let t = W[k];
    if (Math.sqrt(t.a) * scale < 62 && !(k === 'CUB' && scale > 5)) continue;
    let [a, b, q, l, rot] = custom[k] || [
      t.x,
      t.y,
      clamp((1.6 * Math.sqrt(t.a)) / Math.max(6, t.n.length), 0.4, 1.6),
      1,
    ];
    let f = clamp(scale * q, 9, 22);
    if (t.n.length * f * 0.68 > Math.sqrt(t.a) * scale * 1.55 && !custom[k]) continue;
    label(
      t.n.toUpperCase(),
      px(a),
      py(b),
      f,
      '#f1e7d5',
      Math.min(l, scale * 0.48),
      '600 ',
      undefined,
      false,
      rot,
    );
  }
  for (let k of [
    'CAN',
    'MEX',
    'CUB',
    ...foreign.filter((k) => !['CAN', 'MEX', 'CUB'].includes(k)).sort((a, b) => W[b].a - W[a].a),
  ])
    if (!mpPlayer(k) && k !== selected && scale * Math.sqrt(W[k].a) > 100) capital(k);
  if (scale >= 5.8) {
    let citylist = [
      ['Los Angeles', -118.24, 34.05],
      ['New York', -74, 40.7],
      ['Chicago', -87.6, 41.88],
      ['Seattle', -122.33, 47.6],
      ['Miami', -80.19, 25.76],
      ['Vancouver', -123.1, 49.2],
      ['Houston', -95.37, 29.76],
      ['Anchorage', -149.89, 61.2],
      ['San Francisco', -122.43, 37.78],
      ['Denver', -104.99, 39.74],
      ['Toronto', -79.3, 43.6],
      ['Montreal', -73.5, 45.5],
      ['Havana', -82.37, 23.1],
      ...ATLAS.cities.filter((t) => scale > 16 || t[3] > 6900000),
    ];
    for (let [name, a, b] of citylist) {
      let x = px(a),
        y = py(b);
      if (x < 0 || x > B || y < 0 || y > H) continue;
      c.font = '500 11px Plex, sans-serif';
      let left = ['Los Angeles', 'Seattle', 'Vancouver', 'San Francisco'].includes(name);
      if (
        label(
          name,
          x + (left ? -1 : 1) * (c.measureText(name).width / 2 + 6),
          y,
          11,
          '#ebebe2',
          0,
          '500 ',
          'Plex, sans-serif',
        )
      ) {
        c.beginPath();
        c.arc(x, y, 2.6, 0, 7);
        c.fillStyle = '#fcf1d5';
        c.fill();
        c.strokeStyle = '#1a2637';
        c.lineWidth = 1;
        c.stroke();
        reserve(x, y, 6, 6, true);
      }
    }
  }
  for (let [a, b, n] of [
    [-132, 20, 'PACIFIC OCEAN'],
    [-53, 41, 'ATLANTIC OCEAN'],
    [-90, 24, 'Gulf of Mexico'],
    [-75, 15, 'Caribbean Sea'],
    [75, -17, 'INDIAN OCEAN'],
    [157, 24, 'PACIFIC OCEAN'],
    [-12, -22, 'ATLANTIC OCEAN'],
  ]) {
    let big = n.includes('OCEAN');
    if (!big && scale < 8) continue;
    label(
      n,
      px(a),
      py(b),
      big ? clamp(scale * 1.45, 10, 18) : 11,
      big ? '#92afc1ba' : '#acbecbc4',
      big ? 3.4 : 0.9,
      'italic ',
      'Georgia,serif',
      false,
      big ? -0.13 : 0,
    );
  }
}

// Map inputs
const touches = new Map();
let prevGap = 0,
  dragged = false;
const point = (e) => {
  let r = board.getBoundingClientRect();
  return [e.clientX - r.left, e.clientY - r.top];
};
function testHit(x, y) {
  let unit = hotspots.find((h) => abs(h.x - x) < 25 && abs(h.y - y) < 13);
  if (unit) return '@' + unit.i;
  let a = lon(x) * 100,
    b = -lat(y) * 100;
  cx.save();
  cx.resetTransform();
  let k = keys.find((k) => cx.isPointInPath(geo[k], a, b, 'evenodd'));
  cx.restore();
  return k || keys.find((k) => abs(px(W[k].c[1]) - x) < 6 && abs(py(W[k].c[2]) - y) < 6) || '';
}
function mouseOut() {
  if (hoverKey) {
    hoverKey = '';
    redraw();
  }
  hoverBox.style.display = 'none';
}
board.onpointerdown = (e) => {
  mouseOut();
  board.setPointerCapture(e.pointerId);
  touches.set(e.pointerId, point(e));
  dragged = touches.size > 1;
  prevGap = 0;
  board.style.cursor = 'grabbing';
};
board.onpointermove = (e) => {
  let [x, y] = point(e),
    old = touches.get(e.pointerId);
  if (old) {
    let dx = x - old[0],
      dy = y - old[1];
    if (!dragged && Math.hypot(dx, dy) < 4) return;
    dragged = true;
    touches.set(e.pointerId, [x, y]);
    if (touches.size >= 2) {
      let [[a, b], [d, f]] = [...touches.values()],
        gap = Math.hypot(a - d, b - f);
      if (prevGap && gap) zoomAt(gap / prevGap, (a + d) / 2, (b + f) / 2);
      prevGap = gap;
    } else {
      centerX -= dx / scale;
      centerY += dy / scale / 1.26;
      bound();
      redraw();
    }
    return;
  }
  if (e.pointerType === 'touch') return;
  let k = testHit(x, y),
    unit = k.startsWith('@');
  if (k !== hoverKey) {
    hoverKey = unit ? '' : k;
    redraw();
  }
  board.style.cursor = k ? 'pointer' : 'grab';
  if (!k) return mouseOut();
  hoverBox.style.cssText = `display:flex;left:${clamp(x + 15, 5, B - 205)}px;top:${Math.max(4, y - 47)}px`;
  hoverBox.innerHTML = unit
    ? icon('swords') + ' Military command'
    : flag(k) +
      W[k].n +
      ' ' +
      (owned(k) ? '' : `<b class="${tone(nation(k).rel)}">${plus(nation(k).rel)}</b>`);
};
board.onpointerup = (e) => {
  touches.delete(e.pointerId);
  board.style.cursor = 'grab';
  if (dragged) return;
  let k = testHit(...point(e));
  mouseOut();
  if (k.startsWith('@')) go('Military');
  else if (k) inspect(k, false);
  else if (selected !== mpHome()) inspect(mpHome(), false);
};
board.onpointerleave = mouseOut;
board.onpointercancel = () => {
  touches.clear();
  dragged = true;
};
board.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    mouseOut();
    zoomAt(Math.exp(clamp(-e.deltaY, -240, 240) * 0.002), ...point(e));
  },
  { passive: false },
);
mini.onclick = (e) => {
  let r = mini.getBoundingClientRect();
  centerX = ((e.clientX - r.x) / r.width) * 360 - 180;
  centerY = 87.8 - ((e.clientY - r.y) / r.height) * 158;
  bound();
  draw();
};
const navs = {
  Overview: 'bank',
  Economy: 'chart',
  Society: 'people',
  Military: 'swords',
  Diplomacy: 'globe',
  Research: 'atom',
  Dynasty: 'crown',
};
const btn = (a, t, cls = '', no = false, tip = '') =>
  `<button data-do="${a}" class="${cls}" ${no ? 'disabled' : ''} ${tip ? 'title="' + clean(tip) + '" aria-label="' + clean(tip) + '"' : ''}>${t}</button>`;
const sq = (a, i, t, extra = '') => btn(a, icon(i, 19), 'square ' + extra, false, t);
const tag = (i, t) => `<div class="tag">${icon(i, 15)}${t}</div>`;
const stat = (name, val, cls = '') =>
  `<div class="stat"><span>${name}</span><b class="${cls}">${val}</b></div>`;
const block = (t, body, i = '') => `<section><h3>${i ? icon(i, 19) : ''}${t}</h3>${body}</section>`;
const line = (k, v, c = '') =>
  `<div class="line"><span>${k}</span><strong class="${c}">${v}</strong></div>`;
const tone = (n) => (n > 0 ? 'green' : n < 0 ? 'red' : '');
const bar = (title, v, style = '', max = 100, show = round(v) + '%') =>
  `<div class="bar">${line(title, show, style)}<div><i class="${style}" style="width:${clamp((v / max) * 100)}%"></i></div></div>`;
const fx = (e) =>
  Object.entries(e)
    .map(
      ([k, v]) =>
        `<span class="${tone((['infl', 'jobs', 'heat', 'fatigue'].includes(k) ? -1 : 1) * v)}">${k === 'money' ? cash(v) : (v > 0 ? '+' : '') + v + ' ' + labels[k]}</span>`,
    )
    .join('');
function cost(b, p) {
  return [b ? dollars(b) : '', p ? p + ' INF' : ''].filter(Boolean).join(' · ');
}
function blocked(b, p, id = '', allow = false) {
  if (S.phase !== 2 && !allow) return 'Take power first';
  if (cooldown(id)) return 'Ready in ' + cooldown(id) + 'Q';
  if (b && S.money < b) return 'Need ' + dollars(b);
  if (S.ip < p) return 'Need ' + p + ' INF';
  return '';
}
function order(a, t, i, b, p, id = '', why = '', allow = false) {
  let note = why || blocked(b, p, id, allow);
  return btn(
    a,
    `${icon(i, 17)}<span>${t}</span><small>${note || cost(b, p) || 'Free'}</small>`,
    'order',
    !!note,
  );
}
const action = (k) => {
  let [a, i, b, p, q, e] = actions[k];
  return `<div class="action">${order('act:' + k, a, i, b, p, k)}<div class="effects">${fx(e)}${k === 'detente' ? '<span class="green">+7 relations</span>' : ''}</div></div>`;
};
const navbtn = (n) =>
  btn(
    'go:' + n,
    icon(navs[n], 23) +
      `<span>${n}</span>${n === 'Military' && S.wars.length ? '<em>' + S.wars.length + '</em>' : ''}`,
    page === n ? 'active' : '',
  );
function header() {
  let net = budget().net;
  $('#stats').innerHTML = [
    ['money', 'Treasury', dollars(S.money), cash(net), 'Economy'],
    ['ip', 'Influence', round(S.ip), '+' + (ipGain() - 2 * S.laws[4]), 'Society'],
    ['pop', 'Approval', round(S.pop) + '%', '', 'Society'],
    ['order', 'Stability', round(S.order) + '%', '', 'Society'],
    ['army', 'Armed forces', personnel().toFixed(2) + 'M', '', 'Military'],
  ]
    .map(([i, n, v, d, t], j) =>
      btn(
        'go:' + t,
        icon(i, 22) +
          `<div><small>${n}</small><b class="${(j === 2 && S.pop < 35) || (j === 3 && S.order < 40) ? 'red' : ''}">${v}</b> ${d ? `<span class="${j === 0 ? tone(net) : 'green'}">${d}</span>` : ''}</div>`,
        'metric',
      ),
    )
    .join('');
  $('#time').innerHTML =
    icon('date', 20) + `<div><small>Quarter ${(S.turn % 4) + 1}</small><b>${date()}</b></div>`;
  $('#nav').innerHTML =
    Object.keys(navs).map(navbtn).join('') +
    `<div class="push"></div>` +
    btn('guide', icon('guide', 21) + '<span>Guide</span>', 'bottom') +
    btn('settings', icon('settings', 21) + '<span>Menu</span>', 'bottom');
  let [q, a, b] = S.news[0];
  $('#ticker').innerHTML =
    `<span>${icon('radio', 19)} World news</span><small>${date(q)}</small><div>${clean(b)}</div>${icon('right')}`;
  $('.menu').innerHTML = icon('menu', 22);
}
function mapTools() {
  $('#tools').innerHTML =
    btn('layers', icon('layers', 18) + layers[mode] + ' map' + icon('down', 15), 'layer') +
    sq('search', 'search', 'Find a country') +
    btn(
      'mpMenu',
      icon('people', 18) + '<span>' + (S.home ? 'Match room' : 'Multiplayer') + '</span>',
      'layer mpEntry',
      false,
      S.home ? 'Match room' : 'Multiplayer',
    ) +
    sq('expand', showPanel ? 'maximize' : 'down', showPanel ? 'Expand map' : 'Show panel', 'mapExpand');
  $('.zoom').innerHTML =
    sq('in', 'plus', 'Zoom in') +
    sq('out', 'minus', 'Zoom out') +
    sq('center', 'target', 'Center on home country') +
    sq('all', 'maximize', 'Show the world');
  const sets = [
    [],
    [
      ['#39ac91', 'Ally'],
      ['#43886c', 'Friendly'],
      ['#77756a', 'Neutral'],
      ['#a06648', 'Cold'],
      ['#963e41', 'Hostile'],
    ],
    [
      ['#3c947a', 'Partner'],
      ['#6c786a', 'Open'],
      ['#654854', 'Closed'],
    ],
    [
      ['#b5423c', 'Enemy'],
      ['#38877b', 'Ally'],
      ['#ae633f', 'Coalition risk'],
      ['#865463', 'Major power'],
    ],
  ];
  $('#legend').innerHTML = sets[mode]
    .map(([c, n]) => `<span><i style="background:${c}"></i>${n}</span>`)
    .join('');
}
function intro() {
  return `<div class="chapter"><span>Chapter I</span></div><h1>Rise to Power</h1><p class="lead">Choose your path to control the United States.</p><div class="paths">${paths.map(([t, sub, i], n) => btn('route:' + n, `<i>${icon(i, 28)}</i><div><b>${t}</b><small>${sub}</small></div><span class="pick"></span>`, route === n ? 'chosen' : '')).join('')}</div><div class="perks">${icon('spark', 15)}${['+12 approval · +3 influence per quarter', '+16 officer loyalty · +15% combat power', '+$450B treasury · +1% tax revenue'][route]}</div>`;
}
function countryHero() {
  if (S.home) return mpHero();
  return `<div class="hero"><div><h2>${flag('USA')} United States</h2><span>${gov[S.phase]} <i></i> Washington, D.C.</span></div></div>`;
}
function panel() {
  let f = selected !== mpHome(),
    body = '',
    foot = '';
  if (f) {
    let k = selected;
    body = `<div class="foreign"><div class="row">${btn('return', icon('back', 15) + ' ' + W[mpHome()].n, 'quiet')} ${sq('search', 'search', 'Find a country')}</div><h2>${flag(k)}${W[k].n}</h2><p>${W[k].c[0]} · ${W[k].r}</p></div><div class="pad">${foreignBody(k)}</div>`;
  } else {
    let home = page === 'Overview';
    body = home ? countryHero() : '';
    if (S.phase === 0) body += `<div class="pad intro">${intro()}</div>`;
    else if (S.phase === 1) {
      let a = rise[S.path][S.step];
      body += `<div class="pad"><div class="chapter"><span>${paths[S.path][0]} · ${S.step + 1} / 3</span></div><h1>${a[0]}</h1><p>${a[1]}</p>${options(a, 'step')}<p class="muted">Each decision advances one quarter. Your third decision puts you in power.</p></div>`;
    } else body += `<div class="pad">${overview()}</div>`;
  }
  if (!S.phase && (f || !showPanel))
    foot = btn('return', icon('back') + ' Choose your path', 'gold big');
  else if (!S.phase) foot = btn('setup', 'Begin Campaign ' + icon('forward', 20), 'gold big');
  else if (S.phase === 1) foot = btn('decision', icon('vote') + ' Make a decision', 'gold big');
  else if (S.over) foot = btn('over', 'View legacy ' + icon('trophy'), 'gold big');
  else if (S.wars.some((w) => w.progress >= 100))
    foot = btn('victory', 'Choose peace terms ' + icon('flag'), 'gold big');
  else
    foot =
      btn('advance', 'Advance Quarter ' + icon('play', 17), 'gold big') +
      sq('year', 'fast', 'Advance up to one year');
  if (S.home) foot = mpFoot();
  let side = $('#panel'),
    top = side.scrollTop;
  side.innerHTML = body;
  side.scrollTop = top;
  $('#next').innerHTML = foot;
  $('#side').classList.toggle('closed', !showPanel);
}
function options(a, act) {
  return a
    .slice(2)
    .map(([t, e], i) =>
      btn(
        act + ':' + i,
        `<b>${t}</b><div class="effects">${fx(e)}</div>`,
        'option',
        e.ip < 0 && -e.ip > S.ip,
      ),
    )
    .join('');
}
function overview() {
  let v = S.wars.length,
    h = S.heir,
    hint =
      age() >= 65 && !h
        ? 'Name an heir before your reign ends.'
        : S.order < 40
          ? 'Build stability to prevent a coup.'
          : risk() > 0.45
            ? 'Review your personal security.'
            : v
              ? 'Your forces are deployed abroad.'
              : !h
                ? 'Your line of succession is open.'
                : 'Your heir needs a stable transition.';
  return `<div class="row ruled"><div><div class="eyebrow">Head of state</div><h2>${clean(S.name)}</h2></div><span class="seal">${icon('crown', 25)}</span></div>
 ${line('Age & reign', age() + ' · ' + duration(S.turn - S.term))}${line('Dynasty', 'Generation ' + S.gen)}
 <div class="focus">${tag(v ? 'swords' : 'flag', 'Briefing')}<p>${hint}</p>${btn(v ? 'go:Military' : S.order < 40 || risk() > 0.45 ? 'go:Society' : 'go:Dynasty', (v ? 'View fronts' : S.order < 40 || risk() > 0.45 ? 'Society' : 'Succession') + icon('right', 15), 'link')}</div>
 ${btn('ambition', icon('trophy', 16) + (S.focus < 0 ? 'National ambitions · ' + S.honors.length + '/6' : objectives[S.focus][0] + ' · ' + S.streak + '/' + objectives[S.focus][3] + 'Q') + icon('right', 14), 'wide lit')}
 <div class="eyebrow gap">National outlook</div>
 ${bar('Government loyalty', loyalty(), 'green')}${bar('World tension', S.heat, S.heat > 50 ? 'red' : '')}${bar('Military readiness', S.ready, 'blue')}
 ${line('Trade partners', deals().length)}${line('Controlled territories', lands().length + 1)}
 <div class="eyebrow gap">Quick orders</div>${order('act:rally', 'Public address', 'radio', 10, 16, 'rally')}${order('act:protect', 'Renew the guard', 'shield', 80, 15, 'protect')}`;
}
function foreignBody(k) {
  if (mpBlocked(k)) {
    let owner = S.occupied[k];
    return (
      tag('flag', 'Controlled by ' + W[owner].n) +
      btn('inspect:' + owner, flag(owner) + ' View government', 'wide')
    );
  }
  if (mpHuman(k) && !owned(k)) return mpRivalBody(k);
  let n = nation(k),
    t = W[k],
    w = enemy(k),
    tr = n.truce > S.turn;
  let sub = w
    ? 'At war'
    : owned(k)
      ? 'Occupied'
      : n.ally
        ? 'Ally'
        : n.rel >= 50
          ? 'Friendly'
          : n.rel >= 15
            ? 'Cordial'
            : n.rel >= -10
              ? 'Neutral'
              : n.rel >= -40
                ? 'Cold'
                : 'Hostile';
  let info = `${line('Status', sub, w ? 'red' : n.ally ? 'green' : '')}${owned(k) ? bar('Local support', n.occ) : bar('Relations', n.rel + 100, tone(n.rel), 200, plus(n.rel))}${line('Population', t.p >= 1 ? round(t.p * 10) / 10 + 'M' : round(t.p * 1000) + 'K')}${line('GDP', dollars(t.g))}${line('Military power', strength(k))}${line('Export', items[t.item])}`;
  if (owned(k))
    return (
      info +
      line('Quarterly income', dollars(round(((5 + Math.sqrt(t.g) * 0.82) * n.occ) / 100))) +
      `<p>Low approval and war can erode control. At zero support this territory breaks away.</p>` +
      order('integrate:' + k, 'Invest locally', 'factory', 90, 10, k + 'i') +
      btn('release:' + k, 'Grant independence', 'wide')
    );
  if (w)
    return (
      info +
      bar('Front balance', w.progress + 100, 'red', 200, plus(w.progress)) +
      `<p>${W[w.k].n} front · ${w.foes.length} coalition partners</p>` +
      btn('go:Military', 'Manage war ' + icon('right'), 'wide')
    );
  if (S.locked?.[k] && S.locked[k] !== S.home)
    return (
      info +
      line('Active front', W[S.locked[k]].n) +
      '<p>A rival is already fighting here. This country is unavailable for invasion until that front closes.</p>'
    );
  return (
    info +
    line('Coalition risk', round(danger(k)) + '%', danger(k) > 25 ? 'red' : '') +
    `<div class="eyebrow gap">Diplomatic actions</div>` +
    order('visit:' + k, 'Improve ties +18', 'trade', 40, 10, k + 'v') +
    (n.trade
      ? order('cancel:' + k, 'End trade −14', 'close', 0, 0)
      : order(
          'deal:' + k,
          'Trade ' + cash(tradeValue(k)) + '/Q',
          'ship',
          25,
          8,
          '',
          n.rel < 15 ? 'Need +15 ties' : deals().length >= 12 ? '12/12 routes' : '',
        )) +
    (n.ally
      ? order('renounce:' + k, 'Break pact −30', 'close', 0, 0)
      : order(
          'ally:' + k,
          'Defense pact',
          'shield',
          90,
          22,
          '',
          n.rel < 60 ? 'Need +60 ties' : allies().length >= 4 ? '4/4 pacts' : '',
        )) +
    order(
      'sanction:' + k,
      'Sanction −25',
      'gavel',
      0,
      8,
      k + 's',
      n.ally ? 'Allied' : n.trade ? 'End trade' : '',
    ) +
    `<p class="muted">Trade closes below +10. Pacts break below +40. Allies contribute forces to your side. Sanctions add 4 business loyalty and 3 tension.</p>` +
    btn(
      'invasion:' + k,
      icon('swords') + (tr ? 'Truce · ' + (n.truce - S.turn) + 'Q' : 'Plan invasion'),
      'wide danger',
      tr || n.ally || S.phase < 2 || S.wars.length >= 2 || allocation() > 80,
    ) +
    (S.phase < 2
      ? '<p>Foreign orders unlock when you take power.</p>'
      : n.ally
        ? '<p>Break your pact to invade.</p>'
        : allocation() > 80 || S.wars.length >= 2
          ? '<p>Requires one open front and 20% reserves.</p>'
          : '')
  );
}
function chart() {
  let a = S.series.slice(),
    lo = Math.min(...a) * 0.997,
    hi = Math.max(...a) * 1.003;
  if (a.length === 1) a.unshift(a[0] / 1.005);
  let d = a.map((v, i) => `${(i * 300) / (a.length - 1)},${66 - ((v - lo) / (hi - lo)) * 62}`).join(' ');
  return `<svg class="chart" viewBox="0 0 300 76" preserveAspectRatio="none"><defs><linearGradient id="green" x2="0" y2="1"><stop stop-color="#6fdbbb" stop-opacity=".3"/><stop offset="1" stop-color="#6fdbbb" stop-opacity="0"/></linearGradient></defs><path d="M0 12H300M0 36H300M0 60H300" stroke="#ffffff18"/><polygon points="0,76 ${d} 300,76" fill="url(#green)"/><polyline points="${d}" fill="none" stroke="#80ceac" stroke-width="2"/></svg>`;
}
function ledger(s = S) {
  let b = budget(s);
  return (
    line('Tax & industry', cash(b.tax), 'green') +
    line('Trade & territories', cash(b.trade + b.territory), 'green') +
    line('Health & welfare', dollars(-b.social)) +
    line('Defense & units', dollars(-b.defense)) +
    line('Public works', dollars(-b.civil)) +
    line('Federal operations', dollars(-b.fixed)) +
    line('Interest', dollars(-b.interest)) +
    line('Laws & conflicts', dollars(-b.laws - b.warCost)) +
    `<hr>` +
    line('Quarterly balance', cash(b.net), tone(b.net))
  );
}
const sliders = [
  ['tax', 'Effective tax rate', 14, 42, 1],
  ['social', 'Health & welfare', 50, 160, 5],
  ['civil', 'Public works', 50, 160, 5],
  ['defense', 'Defense', 50, 160, 5],
];
const slider = ([id, n, min, max, step], v) =>
  `<label class="range">${n}<b id="val${id}">${v}%</b><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${v}"></label>`;
const stats = (a) => `<div class="stats">${a.map((t) => stat(...t)).join('')}</div>`;
function economy() {
  return (
    stats([
      ['Annual GDP', dollars(S.gdp)],
      ['Real growth', S.growth.toFixed(1) + '%', tone(S.growth)],
      ['Inflation', S.infl.toFixed(1) + '%'],
      ['Jobless rate', S.jobs.toFixed(1) + '%'],
    ]) +
    `<div class="grid">${block('Federal budget', sliders.map((a) => slider(a, S[a[0]])).join('') + btn('budget', 'Apply budget', 'wide gold', S.phase !== 2) + `<p>Apply now or advance to adopt these settings. Funding starts at 100%. High taxes lower growth. Cuts affect loyalty and readiness.</p>`, 'money')}${block('Quarterly forecast', '<div id="forecast">' + ledger() + '</div>', 'chart')}${block('National debt', line('Bonds outstanding', dollars(S.debt)) + bar('Debt to GDP', (S.debt / S.gdp) * 100, '', 215, round((S.debt / S.gdp) * 100) + '%') + order('borrow', 'Issue $250B', 'bank', 0, 5) + order('repay', 'Repay bonds', 'money', 250, 0, '', S.debt < 250 ? 'Paid down' : '') + '<p>Deficits issue bonds automatically. Default at 215% of GDP ends your reign.</p>', 'bank')}${block('Output history', chart() + line('Infrastructure', round(S.infra) + '/100') + action('roads') + action('reform'), 'factory')}</div>`
  );
}
function society() {
  return (
    stats([
      ['Approval', round(S.pop) + '%'],
      ['Stability', round(S.order) + '%'],
      ['Coup risk', coup().toFixed(1) + '%', 'red'],
      ['Assassination', risk().toFixed(1) + '%', 'red'],
    ]) +
    `<div class="grid">${block(
      'Power blocs',
      [
        ['Workers', 'workers'],
        ['Business', 'elite'],
        ['Officers', 'army'],
        ['Civil society', 'civic'],
        ['Personal security', 'guard'],
      ]
        .map(([n, k]) => bar(n, S[k], S[k] > 55 ? 'green' : S[k] < 35 ? 'red' : ''))
        .join('') +
        '<p>Risks are per quarter. Low approval, disorder and an angry army invite a coup. Your guard deters assassination.</p>' +
        action('protect') +
        action('summit'),
      'people',
    )}${block('Domestic laws', policies.map(([t, i, d], j) => `<div class="law">${btn('law:' + j, icon(i, 17) + `<b>${t}</b><i class="switch ${S.laws[j] ? 'on' : ''}"></i>`, '', !!blocked(0, 18, 'law' + j))}<p>${d} ${cooldown('law' + j) ? 'Locked for ' + cooldown('law' + j) + 'Q.' : ''}</p></div>`).join('') + '<p>Enact or repeal for 18 influence. Laws stay in force for at least 4 quarters.</p>', 'scale')}${block('Public programs', action('relief') + action('rally'), 'radio')}${block('Political base', S.phase ? `<h2>${paths[S.path][0]}</h2><p>${paths[S.path][4]}</p>` : 'Select a path on Overview.', 'flag')}</div>`
  );
}

const stances = ['Balanced', 'Offensive', 'Entrench'],
  doctrines = ['Combined arms', 'Rapid advance', 'Preservation'];
function front(w) {
  let { atk, def, logistic } = battle(w);
  return block(
    flag(w.k) + W[w.k].n + (w.counter ? ' · Defense' : ' · Invasion'),
    bar('Front balance', w.progress + 100, tone(w.progress), 200, plus(w.progress)) +
      line('Your power / enemy', atk + ' / ' + def) +
      (w.duel
        ? '<p>Rival front · At +100 you capture their capital. At −100 your dynasty falls.</p>'
        : '') +
      line('Supply efficiency', round(logistic * 100) + '%') +
      `<p>${w.foes.length ? 'Opposing coalition includes ' + w.foes.map((k) => W[k].n).join(', ') + '.' : 'No additional enemies on this front.'}</p>` +
      (w.progress >= 100
        ? btn('victory', 'Choose peace terms', 'wide gold')
        : `<div class="row">${sq('dec:' + w.k, 'minus', 'Recall 10%')}<b>${w.commit}% committed</b>${sq('inc:' + w.k, 'plus', 'Deploy 10%')}</div><div class="segment">${stances.map((s, i) => btn('stance:' + w.k + ':' + i, s, i === w.stance ? 'active' : '')).join('')}</div><p>Offensive boosts power but costs more lives and funds. Entrench limits losses and slows retreat.</p>${order('peace:' + w.k, 'Negotiate truce', 'flag', 80, 10)}`),
  );
}
function military() {
  return (
    stats([
      ['Combat power', power()],
      ['Readiness', round(S.ready) + '%'],
      ['Reserves', 100 - allocation() + '%'],
      ['War fatigue', round(S.fatigue) + '%'],
    ]) +
    `<div class="grid">
 ${S.wars.map(front).join('')}
 ${block('Armed forces', arms.map(([k, t, i, n], j) => line(t, S[k]) + order('recruit:' + j, 'Add ' + n + ' ' + t.toLowerCase(), i, price(j), 10)).join('') + `<p>New units carry upkeep and cost 3 readiness. Carrier groups improve supply on distant fronts.</p>` + line('Total manpower', personnel().toFixed(2) + 'M') + line('Casualties', S.losses.toLocaleString('en-US')), 'shield')}
 ${block('High command', `<div class="eyebrow">Doctrine</div>` + doctrines.map((s, i) => btn('plan:' + i, icon(i === S.plan ? 'check' : 'right', 16) + s, 'wide ' + (i === S.plan ? 'lit' : ''), S.phase !== 2)).join('') + '<p>Rapid advance adds 13% attack and 1 fatigue per front. Preservation cuts casualties by 35% for 7% less power.</p>' + action('drill') + action('rest'), 'medal')}
 ${block('War room', line('Active fronts', S.wars.length + ' / 2') + line('Defense pacts', allies().length + ' / 4') + line('Victories', S.won) + `<p>Select a country on the map to invade. Reach +100 to annex or demand a treaty. At −100 you lose the front. Defeat on home soil ends the dynasty.</p>` + btn('search', icon('search') + ' Choose a country', 'wide'), 'swords')}
 ${block(
   'Territories',
   lands()
     .map((k) => btn('inspect:' + k, flag(k) + W[k].n + ' · ' + round(nation(k).occ) + '%', 'wide'))
     .join('') ||
     '<p>You control ' +
       W[mpHome()].n +
       '. Annexed territories pay tribute while local support lasts.</p>',
   'flag',
 )}</div>`
  );
}
let filter = 'All',
  query = '';
const pools = {
  All: () => true,
  Players: (k) => !!mpPlayer(k),
  Trade: (k) => nation(k).trade,
  Allies: (k) => nation(k).ally,
  Threats: (k) => danger(k) > 15 || enemy(k),
  Occupied: owned,
};
function directory() {
  let list = foreign.filter(
    (k) =>
      pools[filter](k) &&
      (W[k].n + ' ' + k + ' ' + W[k].c[0] + ' ' + items[W[k].item])
        .toLowerCase()
        .includes(query.toLowerCase().trim()),
  );
  list.sort((a, b) => (filter === 'Threats' ? danger(b) - danger(a) : W[b].g - W[a].g));
  return (
    list
      .map((k) =>
        btn(
          'inspect:' + k,
          `${flag(k)}<b>${W[k].n}</b><small>${enemy(k) ? 'At war' : mpPlayer(k) ? 'Player' : owned(k) ? 'Occupied' : nation(k).ally ? 'Ally' : nation(k).trade ? 'Trading' : items[W[k].item]}</small><strong class="${tone(nation(k).rel)}">${plus(nation(k).rel)}</strong>${icon('right', 15)}`,
          'country',
        ),
      )
      .join('') || '<p>No countries match this filter.</p>'
  );
}
function searchArea() {
  return `<div class="find">${icon('search')}<input type="search" id="query" value="${clean(query)}" placeholder="Country, capital or export" autocomplete="off" aria-label="Country, capital or export"></div><div class="segment filters">${Object.keys(
    pools,
  )
    .filter((k) => S.home || k !== 'Players')
    .map((k) => btn('filter:' + k, k, filter === k ? 'active' : ''))
    .join('')}</div><div class="directory" id="directory">${directory()}</div>`;
}
function diplomacy() {
  return (
    stats([
      ['Trade routes', deals().length + '/12'],
      ['Trade income', cash(budget().trade), 'green'],
      ['Alliances', allies().length + '/4'],
      ['Tension', round(S.heat) + '%', S.heat > 50 ? 'red' : ''],
    ]) +
    `<div class="grid">${block('World directory', searchArea(), 'globe')}${block('Trade network', items.map((n, i) => line(n, goodies(i) + ' / 3') + `<p>${['Reduces inflation and improves military supply.', 'Holds down food price inflation.', 'Reduces recruitment cost by 6% per source.', 'Cuts research costs by 6% per source.', 'Improves annual GDP growth.'][i]}</p>`).join('') + `<p>Each route earns revenue. The first three sources of each export also grant bonuses.</p>` + action('detente'), 'ship')}${block(
      'The balance of power',
      `<p>Invasions hurt relations worldwide, especially nearby. Hostile governments may join your enemy. At over 52% tension a coalition can bring the war to you.</p>` +
        hostile()
          .slice(0, 6)
          .map((k) => line(W[k].n, round(danger(k)) + '% risk', 'red'))
          .join(''),
      'danger',
    )}</div>`
  );
}
function labs() {
  let r = S.research;
  return `<p>${r ? 'In progress · ' + programs[r.i][2 + S.tech[r.i]] + ' · ' + r.q + ' quarters remaining.' : 'Fund one project at a time. Each breakthrough lasts across generations.'}</p><div class="grid">${programs.map(([t, ic, a, b, c, tip], i) => block(t, `<p>${tip}</p>` + [a, b, c].map((l, j) => `<div class="node ${j < S.tech[i] ? 'done' : ''}">${icon(j < S.tech[i] ? 'check' : j > S.tech[i] ? 'lock' : 'atom')} ${l}</div>`).join('') + (S.tech[i] >= 3 ? '<p class="green">Branch complete</p>' : r && r.i === i ? bar('Researching', 4 + 2 * S.tech[i] - r.q, 'blue', 4 + 2 * S.tech[i], r.q + 'Q left') : order('research:' + i, 'Fund · ' + (4 + S.tech[i] * 2) + 'Q', 'atom', researchCost(i), 12, '', r ? 'Labs busy' : '')), ic)).join('')}</div>`;
}
function dynasty() {
  let h = S.heir;
  return (
    stats([
      ['Generation', S.gen],
      ['Age', age()],
      ['Health', round(S.health) + '%'],
      ['Succession', succession() + '%'],
    ]) +
    `<div class="grid">${block('Head of state', `<h2>${clean(S.name)}</h2>` + line('Time in power', duration(S.turn - S.term)) + bar('Health', S.health, 'green') + action('clinic') + `<p>Health declines from 60. Natural death becomes possible at 70 and certain by 95. A coup or assassination ends your campaign immediately.</p>` + btn('retire', 'Abdicate', 'wide danger', !h || S.phase !== 2 || (age() < 55 && S.turn - S.term < 32)) + '<p>Abdicate from age 55 or after eight years in power. A failed transfer ends your reign.</p>', 'crown')}
 ${block('Line of succession', h ? `<h2>${clean(h.name)}</h2>` + line(h.type, 'Age ' + (h.years + floor((S.turn - h.turn) / 4))) + bar('Training', h.skill, 'blue') + bar('Succession chance', succession(), 'green') + order('train', 'Mentor heir +14', 'guide', 85, 12, 'train', h.skill >= 100 ? 'Fully trained' : '') + order('appoint', 'Replace heir', 'bio', 65, 25) : '<p>No designated heir. Your dynasty ends if you die of old age before naming a successor.</p>' + order('appoint', 'Name an heir', 'crown', 65, 25), 'branch')}
 ${block('Council support', bar('Approval', S.pop) + bar('Stability', S.order) + bar('Loyalty', loyalty()) + '<p>These three scores and training determine the chance of a peaceful transfer. Wars and fatigue hurt your chances. Heirs retire at 85.</p>', 'people')}
 ${block('Dynastic record', S.history.map(([name, a, q, h]) => line(clean(name) + ' · ' + a, duration(q) + ' · ' + h + ' honors')).join('') || '<p>No past rulers yet. Successful heirs inherit your treasury, laws, military, technology and diplomatic commitments.</p>', 'scroll')}</div>`
  );
}
function render(reset = false) {
  let r = $('#report');
  r.hidden = page === 'Overview';
  $('#board').style.visibility = r.hidden ? 'visible' : 'hidden';
  if (!r.hidden) {
    let pos = r.scrollTop;
    r.innerHTML = `<div class="reporthead"><h1>${icon(navs[page], 26)} ${page}</h1>${sq('go:Overview', 'close', 'Return to map')}</div>${S.phase !== 2 ? btn('return', 'Preview · ' + (S.phase === 0 ? 'Begin your campaign' : 'Finish your rise') + ' to issue orders ' + icon('right', 14), 'preview') : ''}${{ Economy: economy, Society: society, Military: military, Diplomacy: diplomacy, Research: labs, Dynasty: dynasty }[page]()}`;
    r.scrollTop = reset ? 0 : pos;
  }
  header();
  mapTools();
  panel();
  if (reset) $('#panel').scrollTop = 0;
  if (r.hidden) draw();
}
function go(n) {
  page = n;
  selected = mpHome();
  showPanel = page === 'Overview';
  filter = 'All';
  query = '';
  render(true);
}
function inspect(k, focus = true) {
  page = 'Overview';
  selected = k;
  showPanel = true;
  if (focus) {
    centerX = W[k].x;
    centerY = W[k].y;
    scale = clamp(B / Math.max(24, Math.sqrt(W[k].a) * 3.6), homeScale * 0.8, 45);
    bound();
  }
  render(true);
}

const dlg = $('#modal');
function openBox(type, t, body, hard = false) {
  dlg.dataset.type = type;
  dlg.innerHTML = `<div class="modalHead"><h2>${t}</h2>${hard ? '' : sq('close', 'close', 'Close')}</div><div class="content">${body}</div>`;
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = 0;
  dlg.dataset.locked = hard ? '1' : '0';
}
function closeBox() {
  dlg.close();
  dlg.innerHTML = '';
}
dlg.oncancel = (e) => {
  e.preventDefault();
  if (dlg.dataset.locked !== '1') {
    closeBox();
    if (S.over && !S.home) legacy();
  }
};
dlg.onclick = (e) => {
  if (e.target === dlg && dlg.dataset.locked !== '1') {
    let r = dlg.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
      closeBox();
      if (S.over && !S.home) legacy();
    }
  }
};
const textField = (name, val, id = 'ruler') =>
  `<label>${name}<input type="text" maxlength="30" id="${id}" value="${clean(val)}"></label>`;
function setup() {
  let [t, , i, u, desc, bonus] = paths[route];
  openBox(
    'setup',
    t,
    tag(i, u) +
      `<p>${desc}</p><div class="callout">${bonus}</div>` +
      textField('Ruler name', names[0]) +
      `<div class="row form"><label>Starting age<input id="age" type="number" min="28" max="75" value="42"></label><label>Difficulty<select id="difficulty"><option>Forgiving</option><option selected>Standard</option><option>Iron rule</option></select></label></div><p>Three decisions stand between you and permanent rule. Then hold on to power as long as your dynasty can.</p>` +
      btn('start', 'Start the campaign ' + icon('forward'), 'wide gold'),
  );
}
function nextPrompt() {
  if (S.over) return legacy();
  let q = S.queued;
  if (q) {
    if (q.type === 'diplo') return envoyBox(q.k);
    if (q.type === 'honor') {
      let o = objectives[q.i];
      return openBox(
        'honor',
        'Ambition achieved',
        tag('trophy', o[0]) +
          '<p>' +
          o[2] +
          '</p><div class="effects">' +
          fx(o[5]) +
          '</div>' +
          btn('ack', 'Claim honors', 'wide gold'),
        true,
      );
    }
    if (q.type === 'event') {
      let a = events[q.i];
      return openBox(
        'event',
        a[0],
        tag('scroll', 'Cabinet decision · ' + date()) + `<p>${a[1]}</p>` + options(a, 'event'),
        true,
      );
    }
    let [t, d] =
      q.type === 'inaugural'
        ? [
            'Absolute power',
            'The executive charter is sealed. You now rule the United States as dictator. You can now set the budget, issue orders and wage war. Name an heir in Dynasty to prepare for succession.',
          ]
        : q.type === 'heir'
          ? [
              'The dynasty survives',
              clean(q.old) +
                ' has handed power to ' +
                clean(S.name) +
                '. The treasury and all existing commitments are yours. Remember to designate a new heir.',
            ]
          : [
              'War on home soil',
              W[q.k].n +
                ' has opened a front. Losing this defensive war will end your government. Manage the front in Military.',
            ];
    return openBox(
      'announcement',
      t,
      tag('flag', date()) +
        `<p>${d}</p>` +
        btn('ack', q.type === 'attack' ? 'Open military command' : 'Continue', 'wide gold'),
      true,
    );
  }
  if (S.wars.some((w) => w.progress >= 100)) return victory();
}
function victory() {
  let w = S.wars.find((w) => w.progress >= 100);
  openBox(
    'victory',
    'Victory · ' + W[w.k].n,
    `<p>Your opponent has surrendered. Choose the terms of peace.</p>` +
      btn(
        'win:annex',
        '<b>Annex territory</b><small>Take direct control. Starts at 32% support and raises tension by 11.</small>',
        'option',
      ) +
      btn(
        'win:treaty',
        '<b>Sign a treaty</b><small>Gain ' +
          dollars(round(55 + Math.sqrt(W[w.k].g) * 2)) +
          ' and 5 approval. Reduce tension by 7.</small>',
        'option',
      ),
    true,
  );
}
function legacy() {
  if (S.home) return mpRoom();
  openBox(
    'legacy',
    S.over.title,
    tag('trophy', 'The record · ' + date()) +
      `<p>${clean(S.over.body)}</p>` +
      stats([
        ['Dynasty', duration(S.turn)],
        ['Rulers', S.gen],
        ['Victories', S.won],
        ['Annexations', S.conquered],
      ]) +
      line('National ambitions achieved', S.honors.length + sum(S.history.map((h) => h[3]))) +
      line('Final treasury', dollars(S.money)) +
      line('Final approval', round(S.pop) + '%') +
      btn('new', 'New campaign', 'wide gold') +
      btn('settings', 'Manage saves', 'wide'),
    true,
  );
}
function appointBox() {
  openBox(
    'appoint',
    'Designate an heir',
    textField('Successor name', names[(S.gen + 1) % names.length], 'heirName') +
      `<p>Appointment costs $65B and 25 influence. New heirs replace any previous designation.</p>` +
      heirs
        .map(([name, yrs, skill, b], i) =>
          btn(
            'heir:' + i,
            `<b>${name} · ${yrs}</b><small>${skill}% trained · ${plus(b)} succession bonus</small>`,
            'option',
          ),
        )
        .join(''),
  );
}
function warPreview(k, commit) {
  if (mpPlayer(k))
    return (
      line('Your expedition', mpPower({ k, commit, stance: 0 }).atk) +
      line('Rival total power', mpPlayer(k).power) +
      line('Base cost / quarter', dollars(55 + commit * 1.3)) +
      '<p>Your opponent can adjust their defense before the quarter resolves. A lost capital ends the dynasty.</p>'
    );
  let { atk, def, logistic } = battle({ k, commit, foes: [], stance: 0 });
  return (
    line('Effective strength', atk + ' vs ' + def, atk >= def ? 'green' : 'red') +
    line('Supply efficiency', round(logistic * 100) + '%') +
    line('Base cost / quarter', dollars(55 + commit * 1.3)) +
    line(
      'Potential opponents',
      hostile(k)
        .slice(0, 3)
        .map((x) => W[x].n)
        .join(', ') || 'None yet',
    )
  );
}
function invadeBox(k) {
  let v = Math.min(70, 100 - allocation());
  openBox(
    'invasion',
    'Invade ' + W[k].n,
    slider(['commit', 'Forces committed', 20, 100 - allocation(), 10], v) +
      `<div id="estimate" data-k="${k}">${warPreview(k, v)}</div><div class="callout">Declaring war breaks trade, raises tension by 17 and damages relations worldwide. ${mpPlayer(k) ? 'Allied support, fatigue and deployment orders can shift the balance.' : 'New enemies may join immediately. Estimates exclude enemy mobilization and reinforcements.'}</div>` +
      order('declare:' + k, 'Declare war', 'swords', 115, 26),
  );
}
function guide() {
  if (S.home) return mpGuide();
  openBox(
    'guide',
    'Field guide',
    `<div class="manual">
 <h3>I · Take power</h3><p>Choose a path, name your ruler and make three quarterly decisions. Bonuses and political obligations remain with your dynasty. Each turn represents three months. Select a national ambition on Overview to earn rewards. Each ruler gets six new goals.</p>
 <h3>II · Keep the coalition together</h3><p>Review Society to see how taxes, laws and your budget affect workers, officers, business and civic trust. Influence (INF) pays for orders and recovers each quarter up to 300. Reducing spending saves money, but may cost approval or security.</p>
 <h3>III · Build a surplus</h3><p>Watch inflation, jobs, interest payments and quarterly income. Fund research, adjust the budget or negotiate trade deals. Run out of cash and the state issues bonds. At 215% debt to GDP it defaults and you lose.</p>
 <h3>IV · Shape the world</h3><p>Drag or pinch the map, click a country or use search. Change layers to see trade routes and alliances. Secure trade at +15 relations and pacts at +60. A partner suspends trade below +10 and breaks a pact below +40.</p>
 <h3>V · Command the military</h3><p>Choose Plan invasion from a country. Up to two fronts share 100% of your forces. Keep reserves, recruit, watch supply and manage fatigue. Reach +100 to dictate peace or −100 to lose. At over 52 tension hostile powers may attack at home. Losing that war ends your reign.</p>
 <h3>VI · Survive</h3><p>Assassination or overthrow ends play even with an heir. Keep stability, army loyalty and approval high. Appoint and train a successor before old age. A successful transfer keeps your empire intact. There is no fixed end date.</p>
 <h3>Controls</h3><p>Space advances a quarter. Double arrows advance up to four quarters, stopping for decisions. Keys 1–7 open departments and Escape returns to the map. Autosaves stay in this browser. Export a save from Menu to move between devices.</p>
 <p>Alternate-history simulation. Country statistics, forces and events are fictional game values. Boundaries are simplified for play.</p></div>`,
  );
}
let storageOK = true;
const saveId = (i) => 'sovereign.v1.' + i;
function storeSave(i = 0) {
  if (S.home) return false;
  try {
    localStorage.setItem(saveId(i), JSON.stringify(S));
    storageOK = true;
    return true;
  } catch {
    storageOK = false;
    return false;
  }
}
function readSave(i = 0) {
  try {
    let a = JSON.parse(localStorage.getItem(saveId(i)));
    return valid(a) && !a.home ? a : null;
  } catch {
    return null;
  }
}
function valid(a) {
  if (
    !a ||
    a.version !== 1 ||
    !Number.isInteger(a.turn) ||
    a.turn < 0 ||
    !Number.isInteger(a.phase) ||
    a.phase < 0 ||
    a.phase > 2 ||
    (a.phase && (!Number.isInteger(a.path) || !paths[a.path])) ||
    !Array.isArray(a.wars)
  )
    return false;
  let base = fresh(1);
  if (
    Object.entries(base).some(
      ([k, v]) =>
        v !== null &&
        (typeof v === 'number'
          ? !Number.isFinite(a[k])
          : Array.isArray(v)
            ? !Array.isArray(a[k])
            : typeof a[k] !== typeof v),
    )
  )
    return false;
  if (
    !a.countries ||
    !a.news.length ||
    !a.cd ||
    !Number.isInteger(a.focus) ||
    a.focus < -1 ||
    a.focus >= objectives.length ||
    !foreign.every((k) => a.countries[k] && Number.isFinite(a.countries[k].rel))
  )
    return false;
  if (
    !a.wars.every(
      (w) => foreign.includes(w.k) && Array.isArray(w.foes) && w.foes.every((k) => foreign.includes(k)),
    )
  )
    return false;
  if ((a.phase === 1 && !rise[a.path][a.step]) || (a.queued?.type === 'event' && !events[a.queued.i]))
    return false;
  if (['diplo', 'attack'].includes(a.queued?.type) && !foreign.includes(a.queued.k)) return false;
  if (a.queued?.type === 'honor' && !objectives[a.queued.i]) return false;
  if (
    a.history.some(
      (t) =>
        !Array.isArray(t) || !Number.isFinite(t[1]) || !Number.isFinite(t[2]) || !Number.isFinite(t[3]),
    )
  )
    return false;
  if (
    a.heir &&
    (!Number.isFinite(a.heir.years) ||
      !Number.isFinite(a.heir.skill) ||
      !Number.isFinite(a.heir.turn) ||
      !Number.isFinite(a.heir.bonus))
  )
    return false;
  if (a.news.some((t) => !Array.isArray(t) || !Number.isFinite(t[0]))) return false;
  if (
    !a.tech.every((x) => Number.isInteger(x) && x >= 0 && x <= 3) ||
    a.tech.length !== 4 ||
    a.laws.length !== 5 ||
    !a.laws.every((v) => [0, 1].includes(v))
  )
    return false;
  if (
    a.research &&
    (!Number.isInteger(a.research.i) || !programs[a.research.i] || !Number.isFinite(a.research.q))
  )
    return false;
  if (!a.wars.every((w) => [w.commit, w.progress, w.stance, w.turns].every(Number.isFinite)))
    return false;
  return !/[<>]/.test(
    JSON.stringify({ ...a, name: '', news: [], history: [], heir: null, over: null, queued: null }),
  );
}
function settings() {
  let slots = [1, 2, 3]
    .map((i) => {
      let v = readSave(i);
      return `<div class="save"><div><b>Slot ${i}</b><small>${v ? clean(v.name) + ' · ' + date(v.turn) : 'Empty'}</small></div>${btn('save:' + i, 'Save', 'tiny', !S.phase)}${btn('load:' + i, 'Load', 'tiny', !v)}</div>`;
    })
    .join('');
  openBox(
    'settings',
    'Game menu',
    btn('mpMenu', icon('people') + ' Multiplayer · 2–4 players', 'wide lit') +
      `<p>${storageOK ? 'Autosave is local to this browser.' : 'Local storage unavailable. Use Export to keep progress.'}</p>${slots}<div class="row">${btn('export', icon('download', 16) + ' Export save', 'wide', !S.phase)}${btn('import', icon('upload', 16) + ' Import save', 'wide')}<input id="upload" type="file" hidden accept=".json,application/json"></div><hr>` +
      btn(
        'sound',
        icon(sound ? 'sound' : 'mute') + ' Sound effects · ' + (sound ? 'On' : 'Off'),
        'wide',
      ) +
      btn('guide', icon('guide') + ' Field guide', 'wide') +
      btn('news', icon('news') + ' World news', 'wide') +
      btn('reset', icon('refresh') + ' New campaign', 'wide danger'),
  );
}
function download() {
  let a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' }));
  a.download = 'Sovereign-Q' + S.turn + '.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}
function resume(s) {
  let prev = S;
  try {
    S = s;
    closeBox();
    route = Math.max(0, S.path);
    go('Overview');
    homeView();
    nextPrompt();
    storeSave();
  } catch {
    S = prev;
    go('Overview');
    settings();
    notify('Invalid save file.');
  }
}
function beep(high = false) {
  if (!sound) return;
  try {
    ctxAudio ??= new (window.AudioContext || window.webkitAudioContext)();
    let a = ctxAudio,
      o = a.createOscillator(),
      g = a.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(high ? 520 : 340, a.currentTime);
    o.frequency.exponentialRampToValueAtTime(high ? 780 : 175, a.currentTime + 0.1);
    g.gain.setValueAtTime(0.045, a.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + 0.16);
    o.connect(g);
    g.connect(a.destination);
    o.start();
    o.stop(a.currentTime + 0.18);
  } catch {}
}
function notify(t) {
  clearTimeout(toastTimer);
  let n = $('#toast');
  n.textContent = t;
  n.classList.add('on');
  toastTimer = setTimeout(() => n.classList.remove('on'), 2800);
}
function finish(msg = '', reset = false) {
  closeBox();
  limits();
  storeSave();
  render(reset);
  nextPrompt();
  if (msg && !dlg.open) notify(msg);
}
function pass(n) {
  if (S.home) return mpHandle(MP.view.rows[MP.view.me].ready ? 'unready' : 'ready');
  if (page === 'Economy' && sliders.some(([a]) => S[a] !== draft()[a])) {
    Object.assign(S, draft());
    log('Fiscal policy', 'New budget implemented.');
  }
  if (S.phase !== 2 || S.over || S.queued) return;
  let t = S.turn,
    lo = S.money;
  for (let i = 0; i < n; i++) {
    advance();
    if (S.over || S.queued || S.wars.some((w) => w.progress >= 100)) break;
  }
  finish(`${S.turn - t}Q elapsed · ${cash(S.money - lo)} treasury`);
}
function draft() {
  return Object.fromEntries(sliders.map(([k]) => [k, +$('#' + k).value]));
}
document.addEventListener('input', (e) => {
  const el = e.target;
  if (el.id === 'query') {
    query = el.value;
    $('#directory').innerHTML = directory();
    $('#directory').scrollTop = 0;
  }
  if (el.type === 'range') {
    $('#val' + el.id).textContent = el.value + '%';
    if (el.id === 'commit') {
      let x = $('#estimate');
      x.innerHTML = warPreview(x.dataset.k, +el.value);
    } else $('#forecast').innerHTML = ledger({ ...S, ...draft() });
  }
});
document.addEventListener('change', async (e) => {
  if (e.target.id === 'upload' && e.target.files.length)
    try {
      let f = e.target.files[0];
      if (f.size > 2000000) throw Error();
      let v = JSON.parse(await f.text());
      if (!valid(v)) throw Error();
      resume(v);
    } catch {
      openBox(
        'bad',
        'Unable to load',
        '<p>Choose a valid Sovereign save exported from this version.</p>' +
          btn('settings', 'Back to menu', 'wide'),
      );
    }
});
function confirmBox(t, p, a, b = 'Confirm') {
  openBox('confirm', t, `<p>${p}</p>` + btn(a, b, 'wide gold') + btn('close', 'Cancel', 'wide'));
}
document.addEventListener('click', (e) => {
  let button = e.target.closest('button[data-do]');
  if (!button || button.disabled) return;
  let [a, k, x] = button.dataset.do.split(':'),
    i = Number(k),
    n = nation(k),
    w = war(k),
    t = W[k],
    msg = '';
  if (mpHandle(a, k, x)) return;
  beep(['step', 'advance', 'start', 'year', 'win'].includes(a));
  switch (a) {
    case 'go':
      closeBox();
      return go(k);
    case 'return':
      closeBox();
      return go('Overview');
    case 'decision': {
      let q = rise[S.path][S.step];
      return openBox('choice', q[0], '<p>' + q[1] + '</p>' + options(q, 'step'));
    }
    case 'home':
      go('Overview');
      return homeView();
    case 'close':
      closeBox();
      if (S.over && !S.home) legacy();
      return;
    case 'inspect':
      closeBox();
      return inspect(k);
    case 'route':
      route = i;
      return panel();
    case 'setup':
      return setup();
    case 'start':
      choosePath(
        route,
        $('#ruler').value.trim(),
        clamp(round(+$('#age').value || 42), 28, 75),
        $('#difficulty').selectedIndex,
      );
      go('Overview');
      break;
    case 'step':
      step(i);
      break;
    case 'event': {
      let q = events[S.queued.i];
      effect(q[2 + i][1]);
      log(q[0], q[2 + i][0] + '.');
      S.queued = null;
      break;
    }
    case 'ack':
      if (S.queued.type === 'attack') go('Military');
      S.queued = null;
      break;
    case 'advance':
      return pass(1);
    case 'year':
      return pass(4);
    case 'victory':
      return victory();
    case 'over':
      return legacy();
    case 'win':
      endWar(
        S.wars.find((v) => v.progress >= 100),
        k,
      );
      break;
    case 'in':
      return zoomAt(1.34);
    case 'out':
      return zoomAt(0.745);
    case 'center':
      return homeView();
    case 'all':
      centerX = 0;
      centerY = 12;
      scale = minZoom();
      return draw();
    case 'expand':
      showPanel = !showPanel;
      panel();
      mapTools();
      resize();
      return;
    case 'layers':
      return openBox(
        'layers',
        'Map layers',
        layers
          .map((l, j) =>
            btn(
              'mode:' + j,
              icon(mode === j ? 'check' : 'layers') + l,
              'wide ' + (j === mode ? 'lit' : ''),
            ),
          )
          .join('') + btn('units', icon('swords') + 'Unit counters · ' + (units ? 'On' : 'Off'), 'wide'),
      );
    case 'mode':
      mode = i;
      closeBox();
      mapTools();
      return draw();
    case 'units':
      units = !units;
      closeBox();
      return draw();
    case 'news':
      return openBox(
        'news',
        'World news',
        S.news
          .map(
            ([q, a, b]) =>
              `<article><small>${date(q)}</small><b>${clean(a)}</b><p>${clean(b)}</p></article>`,
          )
          .join(''),
      );
    case 'search':
      filter = 'All';
      query = '';
      openBox('search', 'Find a country', searchArea());
      return $('#query').focus();
    case 'filter':
      filter = k;
      $('#directory').innerHTML = directory();
      $('#directory').scrollTop = 0;
      document
        .querySelectorAll('.filters button')
        .forEach((b) => b.classList.toggle('active', b.dataset.do === 'filter:' + filter));
      return;
    case 'guide':
      return guide();
    case 'settings':
      return settings();
    case 'sound':
      sound = !sound;
      beep(true);
      return settings();
    case 'save':
      if (readSave(i))
        return confirmBox(
          'Replace slot ' + i + '?',
          'Your earlier manual save will be replaced.',
          'write:' + i,
          'Replace',
        );
    case 'write':
      storeSave(i);
      return settings();
    case 'load':
      return confirmBox(
        'Load slot ' + i + '?',
        'This replaces your current autosave.',
        'read:' + i,
        'Load',
      );
    case 'read':
      return resume(readSave(i));
    case 'export':
      return download();
    case 'import':
      return $('#upload').click();
    case 'reset':
      return confirmBox(
        'Start over?',
        'A new campaign will replace the autosave. Manual slots are kept.',
        'new',
        'Start again',
      );
    case 'new':
      mode = 0;
      return resume(fresh());
    default:
      if (S.phase !== 2 || S.over) return;
      switch (a) {
        case 'ambition':
          return ambition();
        case 'goal':
          S.focus = i;
          S.streak = 0;
          log('National ambition', objectives[i][0] + ' selected.');
          msg = 'Ambition selected';
          break;
        case 'envoy':
          answerEnvoy(i);
          break;
        case 'act':
          domestic(k);
          msg = actions[k][0] + ' approved';
          break;
        case 'budget':
          Object.assign(S, draft());
          log('Fiscal policy', 'Budget approved at a ' + S.tax + '% tax rate.');
          msg = 'Budget approved';
          break;
        case 'borrow':
          S.debt += 250;
          S.money += 250;
          S.ip -= 5;
          if (S.debt / S.gdp >= 2.15)
            end('Overthrown', 'The government defaulted. The cabinet deposed you.');
          break;
        case 'repay':
          S.debt -= 250;
          S.money -= 250;
          break;
        case 'law':
          S.ip -= 18;
          S.laws[i] = 1 - S.laws[i];
          S.cd['law' + i] = S.turn + 4;
          log('Legislation', policies[i][0] + (S.laws[i] ? ' enacted.' : ' repealed.'));
          break;
        case 'recruit':
          recruit(i);
          msg = 'New units commissioned';
          break;
        case 'plan':
          S.plan = i;
          msg = doctrines[i] + ' selected';
          break;
        case 'research':
          research(i);
          msg = 'Research started';
          break;
        case 'visit':
          pay(40, 10);
          relation(k, 18);
          S.cd[k + 'v'] = S.turn + 2;
          msg = 'Relations improved with ' + t.n;
          break;
        case 'deal':
          pay(25, 8);
          n.trade = true;
          relation(k, 4);
          log('Trade opened', t.n + ' supplies ' + items[t.item].toLowerCase() + '.');
          msg = 'New trade route signed';
          break;
        case 'cancel':
          n.trade = false;
          relation(k, -14);
          log('Trade ended', 'Imports from ' + t.n + ' have ceased.');
          break;
        case 'ally':
          n.ally = true;
          pay(90, 22);
          relation(k, 8);
          log('Defense pact', t.n + ' joins your alliance.');
          msg = 'Pact signed';
          break;
        case 'renounce':
          n.ally = false;
          relation(k, -30);
          log('Defense pact', 'Pact with ' + t.n + ' dissolved.');
          break;
        case 'sanction':
          S.ip -= 8;
          S.cd[k + 's'] = S.turn + 4;
          relation(k, -25);
          S.heat += 3;
          S.elite += 4;
          log('Sanctions', t.n + ' sanctioned. Business loyalty +4, tension +3.');
          break;
        case 'invasion':
          return invadeBox(k);
        case 'declare':
          declare(k, +$('#commit').value);
          go('Military');
          msg = 'A new front has opened';
          break;
        case 'inc':
          if (allocation() <= 90) w.commit += 10;
          else return notify('All forces committed');
          break;
        case 'dec':
          if (w.commit > 20) w.commit -= 10;
          else return notify('Minimum commitment is 20%');
          break;
        case 'stance':
          w.stance = +x;
          break;
        case 'peace':
          return confirmBox(
            'Ceasefire with ' + t.n + '?',
            'Pay $80B and 10 influence. Lose 4 approval and 5 officer loyalty. Fatigue falls by 8 and tension falls by 5.',
            'truce:' + k,
            'End war',
          );
        case 'truce':
          S.ip -= 10;
          endWar(w, 'peace');
          break;
        case 'integrate':
          n.occ = clamp(n.occ + 18);
          pay(90, 10);
          S.cd[k + 'i'] = S.turn + 3;
          msg = 'Local support +18';
          break;
        case 'release':
          return confirmBox(
            'Release ' + t.n + '?',
            'Lose this territory, reduce tension by 10 and improve international relations.',
            'free:' + k,
          );
        case 'free':
          n.occ = null;
          n.rel = 40;
          n.truce = S.turn + 12;
          S.heat -= 10;
          worldShift(5);
          log('Independence', t.n + ' is independent.');
          break;
        case 'appoint':
          return appointBox();
        case 'heir':
          appoint(i, $('#heirName').value.trim());
          break;
        case 'train':
          pay(85, 12);
          S.heir.skill = clamp(S.heir.skill + 14);
          S.cd.train = S.turn + 4;
          msg = 'Heir mentored';
          break;
        case 'retire':
          return confirmBox(
            'Abdicate the throne?',
            clean(S.heir.name) +
              ' has a ' +
              succession() +
              '% chance of taking power. If the transfer fails, the game ends.',
            'transfer',
            'Abdicate',
          );
        case 'transfer':
          inherit(true);
          break;
        default:
          return;
      }
  }
  finish(msg, a === 'step');
});
document.addEventListener('keydown', (e) => {
  if (dlg.open || e.target.matches('input,select,textarea') || e.altKey || e.ctrlKey || e.metaKey)
    return;
  if (e.key === 'Escape') go('Overview');
  if (
    e.key === ' ' &&
    !e.repeat &&
    S.phase === 2 &&
    (!e.target.matches('button') || e.target.matches('[data-do=advance]'))
  ) {
    e.preventDefault();
    pass(1);
  }
  if (/^[1-7]$/.test(e.key)) go(Object.keys(navs)[Number(e.key) - 1]);
});
function compass() {
  let arms = Array.from(
    { length: 8 },
    (_, i) =>
      `<g transform="rotate(${45 * i} 50 50)"><path d="M50 ${i % 2 ? 23 : 7} L54 50H50Z" fill="#f2cf92"/><path d="M50 ${i % 2 ? 23 : 7} L46 50H50Z" fill="#1a2b3a" stroke="#f2cf92" stroke-width=".6"/></g>`,
  ).join('');
  $('.compass').innerHTML =
    `<svg viewBox="0 -5 100 105"><g fill="none" stroke="#f2cf92"><circle cx="50" cy="50" r="31"/><circle cx="50" cy="50" r="35" stroke-width="3" stroke-dasharray=".7 4.3"/><circle cx="50" cy="50" r="37" stroke-width=".5"/></g>${arms}<circle cx="50" cy="50" r="4" fill="#14293c" stroke="#f7d593"/><text x="50" y="5" text-anchor="middle" fill="#f7d593" font-size="12" font-weight="bold" font-family="Georgia">N</text></svg>`;
}
S = readSave() || fresh();
route = Math.max(0, S.path);
compass();
render(true);
resize();
homeView();
nextPrompt();
terrain.onload = () => {
  let tmp = document.createElement('canvas');
  tmp.width = terrain.width;
  tmp.height = terrain.height;
  let ctx = tmp.getContext('2d');
  ctx.drawImage(terrain, 0, 0);
  let img = ctx.getImageData(0, 0, tmp.width, tmp.height);
  for (let i = 0; i < img.data.length; i += 4) {
    let v = 128 + (img.data[i] - 206) * 2.3;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
  }
  ctx.putImageData(img, 0, 0);
  terrain = tmp;
  terrain.complete = true;
  terrain.naturalWidth = tmp.width;
  baseView = {};
  redraw();
};
terrain.src = ATLAS.relief;
new ResizeObserver(resize).observe(board);
document.fonts.ready.then(() => redraw());
mpInit();
