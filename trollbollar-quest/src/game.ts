export type B = 'village' | 'snow' | 'sky' | 'city' | 'planet';
export type R = 'stone' | 'ice' | 'cloud' | 'scrap' | 'crystal';
export const W = 960, H = 540;

export const BIOME: Record<B, { name: string; img: string; ore: R; icon: string; mob: string }> = {
  village: { name: 'Vila', img: 'village.jpg', ore: 'stone', icon: '🪨', mob: '' },
  snow: { name: 'Floresta Nevada', img: 'snow.jpg', ore: 'ice', icon: '🧊', mob: 'wolf' },
  sky: { name: 'Skylands', img: 'sky.jpg', ore: 'cloud', icon: '☁️', mob: 'harpy' },
  city: { name: 'Cidade Abandonada', img: 'city.jpg', ore: 'scrap', icon: '⚙️', mob: 'mutant' },
  planet: { name: 'Planeta Espelho', img: 'planet.jpg', ore: 'crystal', icon: '💎', mob: 'shard' },
};
export const MOB: Record<string, { n: string; e: string; hp: number; d: number; s: number; sz: number }> = {
  wolf: { n: 'Lobo Gélido', e: '🐺', hp: 20, d: 8, s: 70, sz: 34 },
  harpy: { n: 'Harpia', e: '🦅', hp: 40, d: 12, s: 95, sz: 34 },
  mutant: { n: 'Mutante', e: '🧟', hp: 75, d: 16, s: 65, sz: 38 },
  shard: { n: 'Cristal Vivo', e: '🔷', hp: 130, d: 22, s: 80, sz: 38 },
  boss: { n: 'Colosso Espelhado', e: '🗿', hp: 900, d: 34, s: 70, sz: 110 },
};
type Cost = Partial<Record<R, number>>;
export const WP: { n: string; p: number; c: Cost }[] = [
  { n: 'Bicada Básica', p: 5, c: {} },
  { n: 'Espada de Pedra', p: 9, c: { stone: 4 } },
  { n: 'Lâmina de Gelo', p: 15, c: { ice: 6, stone: 3 } },
  { n: 'Sabre das Nuvens', p: 24, c: { cloud: 6, ice: 3 } },
  { n: 'Cutelo de Sucata', p: 36, c: { scrap: 8, cloud: 3 } },
  { n: 'Lâmina Espelhada', p: 55, c: { crystal: 8, scrap: 4 } },
];
export const AR: { n: string; d: number; c: Cost }[] = [
  { n: 'Penas Simples', d: 0, c: {} },
  { n: 'Peitoral de Pedra', d: 3, c: { stone: 5 } },
  { n: 'Manto de Gelo', d: 5, c: { ice: 6, stone: 2 } },
  { n: 'Colete de Nuvem', d: 8, c: { cloud: 6, ice: 2 } },
  { n: 'Armadura de Sucata', d: 12, c: { scrap: 8, cloud: 2 } },
  { n: 'Couraça de Cristal', d: 17, c: { crystal: 8, scrap: 3 } },
];
export const Q: { b: B; name: string; npc: string; ask: string; kill: number; mine: number; craft: boolean; next: B | null }[] = [
  { b: 'village', name: 'Anciã Penugem', npc: '🧙', ask: 'Pintinho! Minere 4 pedras (E perto da pedra) e forje a Espada de Pedra (tecla C). Então abro o caminho para a Floresta Nevada.', kill: 0, mine: 4, craft: true, next: 'snow' },
  { b: 'snow', name: 'Eremita do Gelo', npc: '🧝', ask: 'Lobos gélidos assolam a floresta. Derrote 5 e minere 4 gelos.', kill: 5, mine: 4, craft: false, next: 'sky' },
  { b: 'sky', name: 'Capitã dos Ventos', npc: '🧑‍✈️', ask: 'Harpias atacam as ilhas! Derrube 6 e colete 4 nuvens sólidas.', kill: 6, mine: 4, craft: false, next: 'city' },
  { b: 'city', name: 'Sobrevivente Rex', npc: '🧑‍🔧', ask: 'Mutantes dominam a cidade. Elimine 6 e traga 5 sucatas.', kill: 6, mine: 5, craft: false, next: 'planet' },
  { b: 'planet', name: 'Guardião Espelhado', npc: '👽', ask: 'Derrote o Colosso Espelhado, o chefe final deste planeta!', kill: 1, mine: 0, craft: false, next: null },
];
export const NPC = { x: 480, y: 230 };
export const BACK = { x: 60, y: 490 };
export const GATES: B[] = ['snow', 'sky', 'city', 'planet'];
export const gatePos = (i: number) => ({ x: 130 + i * 230, y: 140 });

export interface Ent { x: number; y: number; hp: number; t: string; cd: number }
export interface Ore { x: number; y: number; hp: number; re: number }
export interface S {
  b: B; x: number; y: number; hp: number; res: Record<R, number>; wp: number; ar: number;
  stage: number; active: boolean; kills: number; mined: number; unl: B[];
  mobs: Ent[]; ores: Ore[]; atk: number; cd: number; msg: string; msgT: number; face: number; sp: number; won: boolean;
}
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const dist = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);
export const say = (s: S, m: string, t = 4) => { s.msg = m; s.msgT = t; };
const spawnBoss = (s: S) => { if (!s.mobs.some(e => e.t === 'boss')) s.mobs.push({ x: 480, y: 120, hp: MOB.boss.hp, t: 'boss', cd: 0 }); };

export function enter(s: S, b: B) {
  s.b = b; s.x = 480; s.y = 430; s.mobs = [];
  s.ores = Array.from({ length: 6 }, () => ({ x: rnd(60, 900), y: rnd(260, 500), hp: 3, re: 0 }));
  if (b === 'planet' && s.stage === 4 && s.active) spawnBoss(s);
}
export function newGame(): S {
  const s: S = { b: 'village', x: 480, y: 430, hp: 100, res: { stone: 0, ice: 0, cloud: 0, scrap: 0, crystal: 0 }, wp: 0, ar: 0,
    stage: 0, active: false, kills: 0, mined: 0, unl: ['village'], mobs: [], ores: [], atk: 0, cd: 0, msg: '', msgT: 0, face: 1, sp: 0, won: false };
  enter(s, 'village');
  say(s, 'Fale com a Anciã (E) para começar sua jornada!', 6);
  return s;
}
export const questDone = (s: S) => {
  const q = Q[s.stage];
  return !!q && s.kills >= q.kill && s.mined >= q.mine && (!q.craft || s.wp >= 1);
};

export function update(s: S, dt: number, k: Set<string>) {
  if (s.won) return;
  const dx = (k.has('d') || k.has('arrowright') ? 1 : 0) - (k.has('a') || k.has('arrowleft') ? 1 : 0);
  const dy = (k.has('s') || k.has('arrowdown') ? 1 : 0) - (k.has('w') || k.has('arrowup') ? 1 : 0);
  const l = Math.hypot(dx, dy) || 1;
  s.x = clamp(s.x + (dx / l) * 210 * dt, 20, W - 20);
  s.y = clamp(s.y + (dy / l) * 210 * dt, 20, H - 20);
  if (dx) s.face = dx;
  s.cd -= dt; s.atk -= dt; s.msgT -= dt; s.sp -= dt;
  const m = BIOME[s.b].mob;
  if (m && s.sp <= 0) {
    s.sp = 3;
    if (s.mobs.filter(e => e.t !== 'boss').length < 6)
      s.mobs.push({ x: Math.random() < 0.5 ? 30 : W - 30, y: rnd(150, H - 30), hp: MOB[m].hp, t: m, cd: 0 });
  }
  for (const e of s.mobs) {
    const d = MOB[e.t], ax = s.x - e.x, ay = s.y - e.y, di = Math.hypot(ax, ay) || 1;
    e.x += (ax / di) * d.s * dt; e.y += (ay / di) * d.s * dt; e.cd -= dt;
    if (di < d.sz * 0.6 + 20 && e.cd <= 0) { e.cd = 0.9; s.hp -= Math.max(1, d.d - AR[s.ar].d); }
  }
  for (const o of s.ores) if (o.hp <= 0) { o.re -= dt; if (o.re <= 0) o.hp = 3; }
  if (s.hp <= 0) { s.hp = 100; enter(s, 'village'); say(s, 'Você desmaiou e acordou na vila.'); }
}

export function attack(s: S) {
  if (s.cd > 0 || s.won) return;
  s.cd = 0.35; s.atk = 0.15;
  for (const e of s.mobs) if (dist(e, s) < 100 + MOB[e.t].sz / 3) { e.hp -= WP[s.wp].p; e.x += Math.sign(e.x - s.x) * 14; }
  const q = Q[s.stage];
  s.mobs = s.mobs.filter(e => {
    if (e.hp > 0) return true;
    if (Math.random() < 0.5) s.res[BIOME[s.b].ore]++;
    if (s.active && q && q.b === s.b && (s.b !== 'planet' || e.t === 'boss')) s.kills++;
    return false;
  });
}

export function interact(s: S) {
  if (s.won) return;
  const q = Q[s.stage];
  const qi = Q.findIndex(x => x.b === s.b);
  if (qi >= 0 && dist(s, NPC) < 80) {
    if (qi < s.stage) return say(s, `${Q[qi].name}: Obrigada por tudo, herói!`);
    if (!s.active) { s.active = true; s.kills = 0; s.mined = 0; if (s.stage === 4) spawnBoss(s); return say(s, `${q.name}: ${q.ask}`, 8); }
    if (s.stage === 4 && s.mobs.every(e => e.t !== 'boss') && s.kills < 1) spawnBoss(s);
    if (questDone(s)) {
      s.active = false; s.stage++;
      if (q.next) { s.unl.push(q.next); enter(s, q.next); say(s, `${q.name}: Missão cumprida! Siga para ${BIOME[q.next].name}!`, 6); }
      else { s.won = true; }
      return;
    }
    return say(s, `${q.name}: Matar ${s.kills}/${q.kill} · Minerar ${s.mined}/${q.mine}${q.craft ? ` · Forjar espada: ${s.wp >= 1 ? 'ok' : 'falta'}` : ''}`);
  }
  if (s.b === 'village') {
    for (let i = 0; i < 4; i++) if (dist(s, gatePos(i)) < 60) {
      const b = GATES[i];
      return s.unl.includes(b) ? enter(s, b) : say(s, `Portal selado. Complete a missão anterior.`);
    }
  } else if (dist(s, BACK) < 60) return enter(s, 'village');
  for (const o of s.ores) if (o.hp > 0 && dist(s, o) < 60) {
    if (--o.hp <= 0) {
      o.re = 8; const n = 1 + Math.floor(Math.random() * 2); s.res[BIOME[s.b].ore] += n;
      if (s.active && q && q.b === s.b) s.mined += n;
      say(s, `+${n} ${BIOME[s.b].icon}`, 1.5);
    }
    return;
  }
}

export function craft(s: S, k: 'w' | 'a') {
  const L = k === 'w' ? WP : AR, i = (k === 'w' ? s.wp : s.ar) + 1, it = L[i];
  if (!it) return say(s, 'Já está no nível máximo!');
  const keys = Object.keys(it.c) as R[];
  if (keys.some(r => s.res[r] < (it.c[r] ?? 0))) return say(s, 'Faltam recursos.');
  keys.forEach(r => (s.res[r] -= it.c[r] ?? 0));
  if (k === 'w') s.wp = i; else s.ar = i;
  say(s, `Forjado: ${it.n}!`);
}
