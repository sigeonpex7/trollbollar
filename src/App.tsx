import { useEffect, useRef, useState } from 'react';
import { AR, BACK, BIOME, B, GATES, H, MOB, NPC, Q, R, S, W, WP, attack, craft, gatePos, interact, newGame, update, questDone } from './game';

const url = (f: string) => `${import.meta.env.BASE_URL}assets/${f}`;
const ICON: Record<R, string> = { stone: '🪨', ice: '🧊', cloud: '☁️', scrap: '⚙️', crystal: '💎' };

function draw(ctx: CanvasRenderingContext2D, s: S, im: Record<string, HTMLImageElement>) {
  const bg = im[s.b];
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  if (bg?.complete && bg.width) {
    const r = Math.max(W / bg.width, H / bg.height), w = bg.width * r, h = bg.height * r;
    ctx.drawImage(bg, (W - w) / 2, (H - h) / 2, w, h);
  }
  ctx.fillStyle = '#0003'; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const em = (e: string, x: number, y: number, sz: number) => { ctx.font = `${sz}px serif`; ctx.fillText(e, x, y); };
  const label = (t: string, x: number, y: number) => { ctx.font = 'bold 12px sans-serif'; ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 3; ctx.strokeText(t, x, y); ctx.fillText(t, x, y); };
  const qi = Q.findIndex(q => q.b === s.b);
  if (qi >= 0) { em(Q[qi].npc, NPC.x, NPC.y, 44); label(Q[qi].name + (qi === s.stage && !s.active ? ' ❗' : ''), NPC.x, NPC.y + 34); }
  if (s.b === 'village') GATES.forEach((g: B, i) => { const p = gatePos(i); em(s.unl.includes(g) ? '🌀' : '🔒', p.x, p.y, 48); label(BIOME[g].name, p.x, p.y + 36); });
  else { em('🌀', BACK.x, BACK.y, 44); label('Vila', BACK.x, BACK.y + 32); }
  s.ores.forEach(o => { if (o.hp > 0) em(BIOME[s.b].icon, o.x, o.y, 34); });
  s.mobs.forEach(e => {
    const d = MOB[e.t]; em(d.e, e.x, e.y, d.sz);
    ctx.fillStyle = '#400'; ctx.fillRect(e.x - 22, e.y - d.sz * 0.7, 44, 5);
    ctx.fillStyle = '#f33'; ctx.fillRect(e.x - 22, e.y - d.sz * 0.7, 44 * Math.max(0, e.hp / d.hp), 5);
  });
  const c = im.chick;
  ctx.save(); ctx.translate(s.x, s.y); ctx.scale(s.face, 1);
  if (c?.complete) ctx.drawImage(c, -28, -36, 56, 72); else em('🐤', 0, 0, 48);
  ctx.restore();
  if (s.atk > 0) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(s.x, s.y, 85, 0, 7); ctx.stroke(); }
}

export default function App() {
  const cv = useRef<HTMLCanvasElement>(null);
  const g = useRef<S>(newGame());
  const keys = useRef(new Set<string>());
  const [, force] = useState(0);
  const [started, setStarted] = useState(false);
  const [shop, setShop] = useState(false);
  const s = g.current;

  useEffect(() => {
    if (!started) return;
    const im: Record<string, HTMLImageElement> = {};
    const load = (k: string, f: string) => { const i = new Image(); i.src = url(f); im[k] = i; };
    load('chick', 'chick.png'); (Object.keys(BIOME) as B[]).forEach(b => load(b, BIOME[b].img));
    const ctx = cv.current!.getContext('2d')!;
    const kd = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === ' ') { e.preventDefault(); attack(g.current); }
      else if (k === 'e') interact(g.current);
      else if (k === 'c') setShop(v => (g.current.b === 'village' ? !v : false));
      else keys.current.add(k);
    };
    const ku = (e: KeyboardEvent) => keys.current.delete(e.key.toLowerCase());
    addEventListener('keydown', kd); addEventListener('keyup', ku);
    let last = performance.now(), raf = 0;
    const loop = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000); last = t;
      update(g.current, dt, keys.current); draw(ctx, g.current, im);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const iv = setInterval(() => force(n => n + 1), 120);
    return () => { cancelAnimationFrame(raf); clearInterval(iv); removeEventListener('keydown', kd); removeEventListener('keyup', ku); };
  }, [started]);

  const q = Q[s.stage];
  const questTxt = s.won ? '🏆 Você venceu!' : !q ? '' : s.active
    ? `${q.name} — matar ${s.kills}/${q.kill} · minerar ${s.mined}/${q.mine}${q.craft ? ` · espada ${s.wp >= 1 ? '✔' : '✘'}` : ''}${questDone(s) ? ' → volte ao NPC!' : ''}`
    : `Fale com ${q.name} (${BIOME[q.b].name})`;
  const nw = WP[s.wp + 1], na = AR[s.ar + 1];
  const cost = (c: Partial<Record<R, number>>) => (Object.keys(c) as R[]).map(r => `${c[r]}${ICON[r]}`).join(' ');

  return (
    <div className="wrap">
      <canvas ref={cv} width={W} height={H} onClick={() => attack(g.current)} />
      {started && (
        <div className="hud">
          <div>❤️ {Math.max(0, Math.ceil(s.hp))}/100 · ⚔️ {WP[s.wp].n} (+{WP[s.wp].p}) · 🛡️ {AR[s.ar].n} (-{AR[s.ar].d}) · 📍 {BIOME[s.b].name}</div>
          <div>{(Object.keys(ICON) as R[]).map(r => `${ICON[r]}${s.res[r]} `)}</div>
          <div>📜 {questTxt}</div>
        </div>
      )}
      {s.msgT > 0 && <div className="msg">{s.msg}</div>}
      {s.won && <div className="start"><h1>🏆 Vitória!</h1><p>O Colosso Espelhado caiu. O pintinho é lenda!</p><button onClick={() => { g.current = newGame(); setShop(false); }}>Jogar de novo</button></div>}
      {shop && (
        <div className="panel">
          <h3>🔨 Forja da Vila (C fecha)</h3>
          <p>{nw ? <>Arma: {nw.n} (+{nw.p}) — {cost(nw.c)}<button onClick={() => craft(g.current, 'w')}>Forjar</button></> : 'Arma no máximo!'}</p>
          <p>{na ? <>Armadura: {na.n} (-{na.d} dano) — {cost(na.c)}<button onClick={() => craft(g.current, 'a')}>Forjar</button></> : 'Armadura no máximo!'}</p>
        </div>
      )}
      {!started && (
        <div className="start">
          <img src={url('chick.png')} alt="" />
          <h1>TrollBollar Quest</h1>
          <p>WASD mover · Espaço/clique atacar · E interagir · C forja (vila)</p>
          <button onClick={() => setStarted(true)}>Jogar</button>
        </div>
      )}
    </div>
  );
}
