import { useEffect, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { ArrowLeft, ArrowRight, ArrowUp, Bomb, Crosshair, Pause, Play, Shield, Volume2, VolumeX, X } from 'lucide-react';

const W = 960, H = 540, GROUND = 430;
type Control = 'left' | 'right' | 'jump' | 'fire' | 'shield' | 'bomb';
type Mode = 'ready' | 'playing' | 'paused' | 'lost';
type Enemy = { x: number; y: number; hp: number; max: number; kind: 'walker' | 'drone' | 'dragon'; fire: number; phase: number; breath: number; aim: number; facing: number; charging: boolean; orbTimer: number; fireballTimer: number };
type Bolt = { x: number; y: number; vx: number; vy: number; hostile: boolean; power: number; tier?: number; fireball?: boolean; redLaser?: boolean };
type EnergyBomb = { x: number; y: number; vx: number; vy: number; fuse: number };
type Blast = { x: number; y: number; life: number };
type Particle = { x: number; y: number; vx: number; vy: number; life: number; color: string };
type Pickup = { x: number; y: number; life: number; vx?: number; vy?: number; type: 'health' | 'power' };
// Retain the original storage key so existing reward balances carry over.
const walletKey = 'grk-robot-red-bombs';
function readBalance() {
  try {
    const n = Number(localStorage.getItem(walletKey));
    return Number.isSafeInteger(n) && n > 0 ? n : 0;
  } catch { return 0; }
}
type World = {
  redLasers: number; fireRequested: boolean; gift: string;
  x: number; y: number; vy: number; face: number; health: number; city: number; cityCleared: boolean;
  inv: number; cooldown: number; score: number; killed: number; spawned: number; dragons: number;
  spawn: number; delay: number; time: number; weapon: number; bombCooldown: number; bombRequested: boolean; bombs: EnergyBomb[]; blasts: Blast[]; enemies: Enemy[]; bolts: Bolt[]; sparks: Particle[]; pickups: Pickup[];
};
const fresh = (): World => ({
  redLasers: 0, fireRequested: false, gift: "",
  x: 175, y: GROUND, vy: 0, face: 1, health: 100, city: 0, cityCleared: false,
  inv: 0, cooldown: 0, score: 0, killed: 0, spawned: 0, dragons: 0, spawn: 1, delay: 0, time: 0,
  weapon: 1, bombCooldown: 0, bombRequested: false, bombs: [], blasts: [], enemies: [], bolts: [], sparks: [], pickups: [],
});
// Original city themes cycle into new districts indefinitely, with seeded skylines.
const cityThemes = [
  { name:'Neon Harbor', sky:'#060c24', horizon:'#254469', tower:'#132b46', light:'#35d4e6', style:'harbor' },
  { name:'Solar City', sky:'#432043', horizon:'#e88953', tower:'#5b3542', light:'#ffe4a0', style:'towers' },
  { name:'Frosthaven', sky:'#18304a', horizon:'#82b8d9', tower:'#344f65', light:'#b3f2ff', style:'mountain' },
  { name:'Emerald District', sky:'#071a26', horizon:'#146c61', tower:'#153e38', light:'#6dffb1', style:'domes' },
  { name:'Ironworks', sky:'#29151e', horizon:'#a14b3c', tower:'#422c39', light:'#ffbc6b', style:'factory' },
  { name:'Crystal Point', sky:'#21153e', horizon:'#6a50a4', tower:'#38345b', light:'#d9b2ff', style:'spires' },
  { name:'Golden Dunes', sky:'#6e3b46', horizon:'#f0b870', tower:'#945d44', light:'#fff0a6', style:'desert' },
  { name:'Skybridge City', sky:'#102c45', horizon:'#5582b4', tower:'#274566', light:'#87dfed', style:'bridges' },
  { name:'Midnight Metro', sky:'#070d1e', horizon:'#24314b', tower:'#132138', light:'#ff6eb3', style:'towers' },
  { name:'Thunder Bay', sky:'#182535', horizon:'#4f6c80', tower:'#293e4e', light:'#b2e8ff', style:'harbor' },
  { name:'Redstone City', sky:'#401d2a', horizon:'#b4513f', tower:'#633534', light:'#ff9166', style:'desert' },
  { name:'Aurora Heights', sky:'#14203c', horizon:'#477d79', tower:'#334264', light:'#85ffc4', style:'mountain' },
  { name:'Silver Junction', sky:'#182632', horizon:'#7a8f9f', tower:'#3b5163', light:'#d5f8ff', style:'factory' },
  { name:'Moonlight Plaza', sky:'#12142b', horizon:'#524b85', tower:'#342f55', light:'#b1a2ff', style:'domes' },
  { name:'Coral Port', sky:'#583046', horizon:'#e47a83', tower:'#714b59', light:'#ffd8ad', style:'harbor' },
  { name:'Titan City', sky:'#1c2239', horizon:'#546e95', tower:'#263c61', light:'#87c6ff', style:'spires' },
  { name:'Jade Valley', sky:'#10342c', horizon:'#73aa65', tower:'#314f39', light:'#dbff7c', style:'mountain' },
  { name:'Nova Terminal', sky:'#2a1742', horizon:'#8662a9', tower:'#422d64', light:'#e4a3ff', style:'bridges' },
  { name:'Sunset Citadel', sky:'#5a2546', horizon:'#f17e4e', tower:'#6e3853', light:'#ffe098', style:'towers' },
  { name:'Obsidian Ridge', sky:'#11121a', horizon:'#565364', tower:'#262b38', light:'#ffb86c', style:'factory' },
] as const;
const cityName = (index: number) => {
  const theme = cityThemes[index % cityThemes.length];
  const district = Math.floor(index / cityThemes.length);
  return district === 0 ? theme.name : theme.name + ' · District ' + (district + 1);
};
function enterNextCity(w: World) {
  w.city++; w.gift = '';
  w.cityCleared=false;
  w.x=54; w.y=GROUND; w.vy=0; w.face=1;
  w.spawned=0; w.spawn=.7; w.delay=1.8;
  w.enemies=[]; w.bolts=[]; w.bombs=[]; w.blasts=[]; w.pickups=[]; w.sparks=[];
}
function changeBalance(w: World, amount: number) {
  w.redLasers += amount;
  try { localStorage.setItem(walletKey, String(w.redLasers)); } catch { /* Keep the session balance. */ }
}
function awardCity(w: World) {
  changeBalance(w, 20);
  // Select one useful reward, with points always available.
  const options = ['points'];
  if (w.health < 100) options.push('repair');
  if (w.weapon < weaponNames.length) options.push('upgrade');
  switch (options[Math.floor(Math.random() * options.length)]) {
    case 'repair': w.health = 100; return 'Full health restored';
    case 'upgrade': w.weapon++; return 'Blaster upgrade · ' + weaponNames[w.weapon - 1];
    default: w.score += 1000; return '+1,000 bonus points';
  }
}
const robotsBeforeDragon = (w: World) => Math.min(20, 10 + w.dragons * 2);
const weaponNames = ['Laser', 'Pulse', 'Plasma', 'Twin Plasma', 'Nova Blaster'];
const difficulty = (w: World) => Math.min(12, w.dragons + 1);
const size = (e: Enemy) => e.kind === 'dragon' ? [190, 165] : e.kind === 'drone' ? [54, 35] : [43, 65];
const BOMB_COOLDOWN = 2.4, BLAST_RADIUS = 135, BLAST_DURATION = .45;
const FIRE_RANGE = 390, FIRE_SPREAD = .30, FIRE_DURATION = 1.9;
const shotInterval = (tier: number) => Math.max(.105, .25 - tier * .025);
const shotCount = (tier: number) => tier >= 5 ? 3 : tier >= 4 ? 2 : 1;
const dragonHealth = (tier: number, d: number) => Math.max(160, Math.ceil(12 * tier * shotCount(tier) / shotInterval(tier) + 30 * d));
const mouth = (e: Enemy) => ({ x: e.x + e.facing * 99, y: e.y - 112 });
function inDragonFlame(e: Enemy, x: number, y: number) {
  const m = mouth(e), dx = x - m.x, dy = y - m.y;
  const forward = dx * Math.cos(e.aim) + dy * Math.sin(e.aim);
  const across = Math.abs(-dx * Math.sin(e.aim) + dy * Math.cos(e.aim));
  return forward >= -10 && forward <= FIRE_RANGE + 12 && across <= 15 + Math.max(0, forward) * FIRE_SPREAD;
}
const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));
const keyMap: Record<string, Control> = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'jump', KeyW: 'jump', Space: 'fire', KeyB: 'bomb', ShiftLeft: 'shield', ShiftRight: 'shield' };
function burst(w: World, x: number, y: number, color: string, n = 12) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = 35 + Math.random() * 150;
    w.sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: .25 + Math.random() * .5, color });
  }
}
function spawn(w: World, dragon = false) {
  const d = difficulty(w);
  const kind = dragon ? 'dragon' : w.spawned % 4 === 2 ? 'drone' : 'walker';
  const hp = dragon ? dragonHealth(w.weapon, d) : kind === 'drone' ? 2 + Math.floor(d / 4) : 2 + Math.floor(d / 3);
  w.enemies.push({ x: w.x > W * .62 ? -100 : W + 100, y: kind === 'drone' ? 285 : GROUND, hp, max: hp, kind, phase: Math.random() * 6, fire: dragon ? 3.8 : 1.3 + Math.random() * 1.2, breath: 0, aim: 0, facing: w.x > W * .62 ? 1 : -1, charging: false, orbTimer: 2.5, fireballTimer: 1.2 });
  if (!dragon) w.spawned++;
}
function update(w: World, controls: Set<Control>, dt: number, sound: (kind: 'fire' | 'hit' | 'power' | 'breath' | 'fireball' | 'bomb' | 'applause') => void): Mode {
  w.time += dt; w.inv = Math.max(0, w.inv - dt); w.cooldown -= dt; w.bombCooldown = Math.max(0, w.bombCooldown - dt);
  const movement = Number(controls.has('right')) - Number(controls.has('left'));
  if (movement) w.face = movement;
  w.x = clamp(w.x + movement * 300 * dt, 32, W - 32);
  if (controls.has('jump') && w.y >= GROUND) w.vy = -625;
  w.vy += 1480 * dt; w.y = Math.min(GROUND, w.y + w.vy * dt);
  if (w.y === GROUND) w.vy = 0;
  // Unlimited protection whenever the player holds Shield. No charge meter.
  const shielding = controls.has('shield');
  // Space / Laser fires continuously, automatically using earned red balls first.
  // Bombs are an independent action, so both attacks can be used together.
  if ((controls.has('fire') || w.fireRequested) && w.cooldown <= 0 && !w.cityCleared && w.delay <= 0) {
    w.cooldown = shotInterval(w.weapon);
    const redLaser = w.redLasers > 0;
    const shot: Bolt = { x: w.x + w.face * 39, y: w.y - 54, vx: w.face * 820, vy: 0, hostile: false, power: redLaser ? w.weapon * 4 : w.weapon, tier: w.weapon, redLaser };
    w.bolts.push(shot);
    if (redLaser) {
      changeBalance(w, -1);
    } else {
      if (w.weapon >= 4) w.bolts.push({ ...shot, y: shot.y - 17, vy: -55 });
      if (w.weapon >= 5) w.bolts.push({ ...shot, y: shot.y + 17, vy: 55 });
    }
    sound('fire');
  }
  w.fireRequested = false;
  if ((controls.has('bomb') || w.bombRequested) && w.bombCooldown <= 0 && !w.cityCleared && w.delay <= 0) {
    w.bombs.push({ x: w.x + w.face * 24, y: w.y - 58, vx: w.face * 465, vy: -160, fuse: .95 });
    w.bombCooldown = BOMB_COOLDOWN;
  }
  w.bombRequested = false;
  const d = difficulty(w);
  if (w.delay > 0) {
    w.delay = Math.max(0, w.delay - dt);
  } else if (!w.cityCleared && !w.enemies.some(e => e.kind === 'dragon')) {
    w.spawn -= dt;
    if (w.spawned < robotsBeforeDragon(w) && w.spawn <= 0 && w.enemies.length < 7) {
      spawn(w); w.spawn = Math.max(.65, 1.7 - d * .075);
    } else if (w.spawned >= robotsBeforeDragon(w) && w.enemies.length === 0) {
      spawn(w, true);
    }
  }
  const hurt = (damage: number, x: number, y: number) => {
    if (w.inv > 0) return;
    if (shielding) { burst(w, x, y, '#67e8f9', 5); return; }
    w.health = Math.max(0, w.health - damage); w.inv = .65; burst(w, x, y, '#fb7185', 9); sound('hit');
  };
  for (const e of w.enemies) {
    const [ew, eh] = size(e);
    const dx = w.x - e.x;
    const distance = Math.abs(dx);
    const speed = e.kind === 'dragon' ? 55 + d * 2 : e.kind === 'drone' ? 90 + d * 6 : 57 + d * 6;
    if (e.kind === 'dragon') {
      // The glowing reactor ejects collectible red energy cores during combat.
      // Only the dragon provides weapon upgrades; these are not damaging projectiles.
      if (e.x > 65 && e.x < W - 65) {
        e.orbTimer -= dt;
        if (e.orbTimer <= 0) {
          const direction = w.x < e.x ? -1 : 1;
          const x = e.x + direction * 18, y = e.y - 62;
          const target = clamp(w.x, 35, W - 35);
          w.pickups.push({ x, y, type: 'power', life: 20, vx: clamp((target - x) * 1.4, -310, 310), vy: -125 });
          burst(w, x, y, '#ff304f', 12);
          e.orbTimer = 5;
        }
      }
      // Lob distinct orange fireballs between the sustained fire-breath attacks.
      e.fireballTimer -= dt;
      if (e.fireballTimer <= 0 && !e.charging && e.breath <= 0 && distance < 650) {
        e.facing = dx < 0 ? -1 : 1;
        const m = mouth(e);
        const ax = w.x - m.x, ay = w.y - 44 - m.y;
        const length = Math.hypot(ax, ay) || 1;
        const speed = 265 + d * 10;
        w.bolts.push({ x: m.x, y: m.y, vx: ax / length * speed, vy: ay / length * speed, hostile: true, power: 14, fireball: true });
        burst(w, m.x, m.y, '#ff9a32', 8);
        e.fireballTimer = 2.1;
        sound('fireball');
      }
      // Telegraph, then lock the fire direction so the hero can dodge it.
      if (e.breath > 0) {
        e.breath = Math.max(0, e.breath - dt);
        if (e.breath > 0 && inDragonFlame(e, w.x, w.y - 47)) hurt(10, w.x, w.y - 47);
        if (e.breath === 0) e.fire = 3.2;
      } else {
        if (!e.charging) {
          e.facing = dx < 0 ? -1 : 1;
          if (distance > 260) e.x += Math.sign(dx) * speed * dt;
        }
        e.fire -= dt;
        if (e.fire <= .95 && distance < 490 && !e.charging) {
          const m = mouth(e);
          e.aim = Math.atan2(w.y - 47 - m.y, w.x - m.x);
          e.charging = true;
          e.fire = .95;
        }
        if (e.charging && e.fire <= 0) {
          e.charging = false;
          e.breath = FIRE_DURATION;
          sound('breath');
        }
      }
    } else {
      if (distance > (e.kind === 'drone' ? 210 : 90)) e.x += Math.sign(dx) * speed * dt;
      if (e.kind === 'drone') e.y = 274 + Math.sin(w.time * 2.4 + e.phase) * 35;
      e.fire -= dt;
      if (e.fire <= 0 && distance < 780) {
        e.fire = 2.1 + Math.random() * .6;
        const sy = e.y - eh * .52, tx = w.x - e.x, ty = w.y - 47 - sy;
        const dist = Math.hypot(tx, ty) || 1, speed = 195 + d * 12;
        w.bolts.push({ x: e.x, y: sy, vx: tx / dist * speed, vy: ty / dist * speed, hostile: true, power: 8 });
      }
    }
    if (distance < ew / 2 + 22 && w.y > e.y - eh && w.y - 78 < e.y) hurt(12, w.x, w.y - 40);
  }
  for (const b of w.bolts) {
    b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.hostile) {
      const radius = b.fireball ? 17 : 0;
      if (Math.abs(b.x - w.x) < (shielding ? 48 : 23) + radius && b.y < w.y + 2 + radius && b.y > w.y - (shielding ? 100 : 83) - radius) {
        hurt(b.power, b.x, b.y); b.power = 0;
        if (b.fireball) burst(w, b.x, b.y, '#ff9a32', 20);
      } else if (b.fireball && b.y >= GROUND) {
        burst(w, b.x, GROUND, '#ff9a32', 16);
        b.power = 0;
      }
    } else {
      for (const e of w.enemies) {
        const [ew, eh] = size(e);
        const radius = b.redLaser ? 15 : 8;
        if (e.hp > 0 && Math.abs(b.x - e.x) < ew / 2 + radius && b.y > e.y - eh - radius && b.y < e.y + radius) {
          e.hp -= b.power; b.power = 0; burst(w, b.x, b.y, b.redLaser ? '#ff3050' : '#38bdf8', b.redLaser ? 16 : 6); break;
        }
      }
    }
  }
  for (const bomb of w.bombs) {
    bomb.x += bomb.vx * dt; bomb.y += bomb.vy * dt;
    bomb.vy += 560 * dt; bomb.fuse -= dt;
    if (bomb.x < 12 || bomb.x > W - 12) { bomb.x = clamp(bomb.x,12,W-12); bomb.fuse = 0; }
    const impact = w.enemies.some(e => {
      const [ew,eh] = size(e);
      return e.hp > 0 && Math.abs(e.x-bomb.x)<ew/2+12 && bomb.y>e.y-eh-12 && bomb.y<e.y+12;
    });
    if (bomb.fuse <= 0 || bomb.y >= GROUND - 8 || impact) {
      bomb.fuse = 0; bomb.y = Math.min(bomb.y,GROUND-8);
      w.blasts.push({ x: bomb.x, y: bomb.y, life: BLAST_DURATION });
      burst(w,bomb.x,bomb.y,'#fbbf24',38);
      burst(w,bomb.x,bomb.y,'#67e8f9',25);
      sound('bomb');
      for (const e of w.enemies) {
        if (e.hp <= 0) continue;
        const [ew,eh] = size(e);
        const nearX = clamp(bomb.x,e.x-ew/2,e.x+ew/2);
        const nearY = clamp(bomb.y,e.y-eh,e.y);
        if (Math.hypot(bomb.x-nearX,bomb.y-nearY) <= BLAST_RADIUS) {
          // Strong against groups, scaled against the boss to preserve a fair fight.
          e.hp -= e.kind === 'dragon' ? Math.max(16, Math.ceil(e.max * .095)) : 8;
        }
      }
    }
  }
  w.bombs = w.bombs.filter(b => b.fuse>0);
  for (const blast of w.blasts) blast.life -= dt;
  w.blasts = w.blasts.filter(b => b.life>0);
  w.bolts = w.bolts.filter(b => b.power > 0 && b.x > -70 && b.x < W + 70 && b.y > 0 && b.y < H);
  w.enemies = w.enemies.filter(e => {
    if (e.hp > 0) return true;
    const dragon = e.kind === 'dragon';
    if (dragon) {
      w.dragons++;
      w.score += 1500;
      // Stop enemy spawns until the hero physically crosses the right-hand gate.
      w.cityCleared = true;
      w.delay = 3.2;
      w.health = Math.min(100, w.health + 20);
      w.gift = awardCity(w);
      sound('applause');
      w.bolts = w.bolts.filter(b => !b.hostile);
    } else {
      w.killed++;
      w.score += 100;
    }
    burst(w, e.x, e.y - 30, dragon ? '#fb923c' : '#fbbf24', dragon ? 60 : 18); sound('hit');
    const drop = (type: Pickup['type'], offset = 0) => {
      w.pickups.push({ x: clamp(e.x + offset, 30, W - 30), y: Math.min(GROUND - 18, e.y - 25), type, life: 20 });
    };
    if (dragon) drop('power', -18);
    if (dragon || w.killed % 4 === 0) drop('health', 26);

    return false;
  });
  w.pickups = w.pickups.filter(p => {
    p.life -= dt;
    if (p.life <= 0) return false;
    if (p.vx !== undefined && p.vy !== undefined) {
      p.x = clamp(p.x + p.vx * dt, 30, W - 30);
      p.vy += 530 * dt;
      p.y = Math.min(GROUND - 19, p.y + p.vy * dt);
      if (p.y >= GROUND - 19) {
        p.vy = 0;
        p.vx *= Math.pow(.035, dt);
      }
    } else p.y = Math.min(GROUND - 19, p.y + 140 * dt);
    if (Math.abs(p.x - w.x) < 35 && Math.abs(p.y - (w.y - 30)) < 47) {
      if (p.type === 'health') w.health = Math.min(100, w.health + 30);
      else if (w.weapon < weaponNames.length) w.weapon++;
      else w.score += 75;
      burst(w, p.x, p.y, p.type === 'power' ? '#ff394f' : '#67e8f9', 12);
      sound('power'); return false;
    }
    return true;
  });
  for (const p of w.sparks) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 160 * dt; p.life -= dt; }
  w.sparks = w.sparks.filter(p => p.life > 0);
  if (w.health <= 0) return 'lost';
  if (w.cityCleared && w.delay <= 0 && movement > 0 && w.x >= W - 33) {
    enterNextCity(w);
    sound('power');
  }
  return 'playing';
}
function rect(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, color: string, radius = 0) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x, y, width, height, radius); ctx.fill();
}
function drawDragon(ctx: CanvasRenderingContext2D, e: Enemy, w: World) {
  ctx.save();
  ctx.translate(e.x, e.y);
  ctx.scale(e.facing, 1);
  const flap = Math.sin(w.time * 4.5) * 10;
  const metal = ctx.createLinearGradient(-115,-155,100,5);
  metal.addColorStop(0,'#e8f2fb'); metal.addColorStop(.28,'#829bb3');
  metal.addColorStop(.52,'#374c60'); metal.addColorStop(.78,'#9aafbd'); metal.addColorStop(1,'#293e53');
  const dark = ctx.createLinearGradient(0,-150,0,0);
  dark.addColorStop(0,'#617a96'); dark.addColorStop(.65,'#192b3f'); dark.addColorStop(1,'#0b1828');
  const plate = (fill: string | CanvasGradient, points: number[][], outline='#101d2b') => {
    ctx.beginPath(); points.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y)); ctx.closePath();
    ctx.fillStyle=fill; ctx.fill(); ctx.strokeStyle=outline; ctx.lineWidth=1.7; ctx.stroke();
  };
  const line = (points: number[][], color: string, width: number) => {
    ctx.beginPath(); points.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
    ctx.strokeStyle=color; ctx.lineWidth=width; ctx.lineJoin='round'; ctx.lineCap='round'; ctx.stroke();
  };
  const joint = (x:number,y:number,r:number) => {
    ctx.fillStyle='#101f30'; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle='#a2b6c7'; ctx.lineWidth=2; ctx.stroke();
    ctx.fillStyle='#58718a'; ctx.beginPath(); ctx.arc(x,y,r*.52,0,Math.PI*2); ctx.fill();
  };
  const glow = (x:number,y:number,r:number,color:string) => {
    ctx.shadowBlur=15; ctx.shadowColor=color; ctx.fillStyle=color;
    ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
    ctx.shadowBlur=0; ctx.fillStyle='#fff5f5'; ctx.beginPath(); ctx.arc(x-1,y-1,r*.38,0,Math.PI*2); ctx.fill();
  };
  // Segmented hydraulic tail with metal blade.
  line([[-43,-52],[-72,-36],[-94,-41],[-113,-61]],'#14283a',14);
  for(let i=0;i<3;i++) {
    const x=-59-i*17, y=-43+(i===0?0:i===1?3:-8);
    plate(metal,[[x-9,y-8],[x+9,y-6],[x+6,y+8],[x-10,y+6]]);
  }
  plate(metal,[[-108,-54],[-125,-78],[-126,-50],[-116,-35],[-106,-45]]);
  // Two angular armored mechanical wings, separate struts and glowing lines.
  plate(dark,[[-20,-81],[-75,-151-flap],[-122,-159-flap],[-97,-115],[-112,-83],[-69,-94],[-43,-57]]);
  plate(metal,[[-24,-87],[-75,-151-flap],[-122,-159-flap],[-89,-132],[-56,-95],[-44,-59]]);
  line([[-34,-82],[-75,-143-flap],[-111,-151-flap]],'#94b0c9',2.5);
  line([[-53,-90],[-87,-116],[-103,-88]],'#f43f5e',2);
  plate(dark,[[-3,-88],[17,-154+flap],[59,-174+flap],[49,-131],[84,-112],[44,-112],[31,-69]]);
  plate(metal,[[0,-89],[19,-153+flap],[59,-174+flap],[43,-145],[30,-112],[26,-74]]);
  plate('#415c75',[[29,-119],[49,-131],[84,-112],[44,-112],[32,-78]]);
  line([[10,-91],[24,-149+flap],[51,-163+flap]],'#fda4af',2.3);
  // Main chassis: armored belly, segmented plating, vents and central red reactor.
  plate(dark,[[-55,-76],[-25,-104],[20,-99],[49,-72],[43,-34],[4,-20],[-45,-31],[-61,-50]]);
  plate(metal,[[-54,-76],[-25,-99],[20,-95],[41,-73],[12,-54],[-31,-55]]);
  plate('#607991',[[-45,-52],[-14,-54],[2,-35],[-12,-23],[-45,-31]]);
  plate(metal,[[11,-52],[40,-68],[43,-34],[17,-24],[4,-34]]);
  line([[-41,-74],[-25,-86],[13,-86]],'#d5e5ef',2);
  for(let i=0;i<3;i++) line([[-43+i*9,-44],[-38+i*9,-34]],'#192c3d',3);
  joint(-26,-65,13); joint(22,-64,12); glow(14,-62,8+Math.sin(w.time*6)*1.4,'#ff304f');
  // Neck pistons and articulated head armor.
  line([[28,-56],[38,-98],[58,-120]],'#111c2b',25);
  plate(metal,[[22,-79],[31,-110],[53,-134],[71,-119],[45,-72],[30,-51]]);
  plate('#445d75',[[31,-105],[54,-129],[64,-118],[43,-91]]);
  line([[31,-79],[42,-98],[59,-117]],'#9eb5c8',3);
  joint(43,-98,8);
  plate(dark,[[38,-125],[58,-146],[82,-141],[102,-126],[111,-111],[100,-99],[74,-102],[48,-111]]);
  plate(metal,[[40,-128],[58,-145],[82,-138],[99,-125],[80,-119],[54,-117]]);
  plate('#627b92',[[79,-119],[102,-126],[111,-111],[99,-105],[79,-109]]);
  plate('#172334',[[76,-114],[108,-112],[100,-104],[78,-106]]);
  // Red targeting eye and mechanical horns.
  plate(metal,[[53,-141],[45,-166],[65,-145]]);
  plate(metal,[[73,-141],[86,-158],[83,-133]]);
  ctx.shadowBlur=12; ctx.shadowColor='#ff293e'; plate('#ff5261',[[64,-130],[82,-132],[76,-124],[65,-125]],'#ff9ba6'); ctx.shadowBlur=0;
  glow(99,-112,e.breath>0?6:3,e.breath>0?'#ffad45':'#f43f5e');
  // Hydraulic legs and clawed feet.
  joint(-30,-29,11); joint(29,-29,11);
  plate(dark,[[-39,-31],[-22,-32],[-16,-10],[5,-8],[10,0],[-40,0]]);
  plate(metal,[[-35,-28],[-25,-28],[-20,-12],[-30,-8]]);
  plate(dark,[[20,-31],[39,-32],[47,-10],[62,-6],[65,0],[20,0]]);
  plate(metal,[[25,-28],[35,-28],[44,-13],[34,-8]]);
  for (const x of [-32,-18,40,53]) plate(metal,[[x,-8],[x+7,-3],[x+8,0],[x-2,0]]);
  joint(-29,-14,5); joint(39,-14,5);
  // Blade-like fins and small yellow warning markings.
  for(let i=0;i<4;i++) plate(metal,[[-46+i*16,-89],[-39+i*16,-108],[-29+i*16,-88]]);
  line([[-15,-92],[-5,-92]],'#fbbf24',3);
  line([[2,-92],[12,-92]],'#fbbf24',3);
  ctx.restore();
}
function drawDragonFire(ctx: CanvasRenderingContext2D, e: Enemy, time: number) {
  if (!e.charging && e.breath <= 0) return;
  const m = mouth(e);
  ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(e.aim);
  if (e.charging) {
    ctx.strokeStyle = '#ffae50'; ctx.lineWidth = 2; ctx.setLineDash([9, 8]);
    ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(FIRE_RANGE,0); ctx.stroke(); ctx.setLineDash([]);
    ctx.shadowBlur = 26; ctx.shadowColor = '#ff6b00'; ctx.fillStyle = '#fff0a3';
    ctx.beginPath(); ctx.arc(0,0,9 + Math.sin(time*18)*3,0,Math.PI*2); ctx.fill();
  } else {
    const gradient = ctx.createLinearGradient(0, 0, FIRE_RANGE, 0);
    gradient.addColorStop(0, '#fff5ac'); gradient.addColorStop(.19, '#ffe26b');
    gradient.addColorStop(.46, '#ff8a22'); gradient.addColorStop(.82, '#f04417b8'); gradient.addColorStop(1, '#e6371720');
    ctx.shadowBlur = 28; ctx.shadowColor = '#f97316'; ctx.fillStyle = gradient;
    ctx.beginPath(); ctx.moveTo(0,-12);
    for (let x=20; x<=FIRE_RANGE; x+=10) ctx.lineTo(x, -(12+x*FIRE_SPREAD) * (.85+.15*Math.sin(x*.09-time*23)));
    for (let x=FIRE_RANGE; x>=0; x-=10) ctx.lineTo(x, (12+x*FIRE_SPREAD) * (.85+.15*Math.sin(x*.08-time*20+2)));
    ctx.closePath(); ctx.fill();
    ctx.shadowBlur = 0;
    for(let i=0;i<42;i++) {
      const x = (i*73+time*510)%FIRE_RANGE;
      const y = Math.sin(i*8.4+time*9)*(10+x*FIRE_SPREAD)*.65;
      const r = 5+(i%7)*2+x*.027;
      ctx.fillStyle = i%3===0?'#fff7b0b8':i%3===1?'#ffba28b0':'#ff531c9c';
      ctx.beginPath(); ctx.ellipse(x,y,r*1.6,r,0,0,Math.PI*2); ctx.fill();
    }
  }
  ctx.restore();
}
function draw(ctx: CanvasRenderingContext2D, w: World, controls: Set<Control>) {
  const theme = cityThemes[w.city % cityThemes.length];
  const seeded = (i:number) => {
    const n=Math.sin((w.city+1)*78.233 + i*127.1)*43758.5453;
    return n-Math.floor(n);
  };
  const sky=ctx.createLinearGradient(0,0,0,H);
  sky.addColorStop(0,theme.sky);sky.addColorStop(.77,theme.horizon);sky.addColorStop(1,'#081121');
  ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
  // Ambient stars, sun/moon, and themed distant landscapes.
  ctx.fillStyle='#dceeff';
  for(let i=0;i<65;i++){
    const x=seeded(i)*W,y=seeded(i+90)*245;
    ctx.globalAlpha=.13+seeded(i+200)*.4;ctx.fillRect(x,y,1+(i%3===0?1:0),2);
  }
  ctx.globalAlpha=1;
  ctx.shadowColor=theme.light;ctx.shadowBlur=22;ctx.fillStyle=theme.light;
  ctx.beginPath();ctx.arc(730+seeded(220)*110,80+seeded(222)*45,37+seeded(224)*20,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
  if(theme.style==='mountain' || theme.style==='desert'){
    for(let i=0;i<6;i++){
      const x=i*200-50,h=110+seeded(i+300)*160;
      ctx.fillStyle=theme.tower;ctx.globalAlpha=.55;ctx.beginPath();ctx.moveTo(x-100,GROUND);ctx.lineTo(x+65,GROUND-h);ctx.lineTo(x+200,GROUND);ctx.closePath();ctx.fill();
      if(theme.style==='mountain'){ctx.fillStyle='#d0e8f4';ctx.beginPath();ctx.moveTo(x+20,GROUND-h*.72);ctx.lineTo(x+65,GROUND-h);ctx.lineTo(x+110,GROUND-h*.65);ctx.closePath();ctx.fill();}
    }
    ctx.globalAlpha=1;
  }
  if(theme.style==='harbor'){
    ctx.fillStyle='#103649';ctx.fillRect(0,GROUND-55,W,55);
    ctx.strokeStyle=theme.light;ctx.globalAlpha=.32;
    for(let i=0;i<8;i++){ctx.beginPath();ctx.moveTo(0,GROUND-50+i*6);ctx.lineTo(W,GROUND-50+i*6);ctx.stroke();}
    ctx.globalAlpha=1;
  }
  // Distant silhouettes, mildly parallax-shifted as the hero walks.
  for(let i=0;i<17;i++){
    const x=i*65-22-w.x*.018, h=52+seeded(i+430)*135;
    ctx.globalAlpha=.48;rect(ctx,x,GROUND-h,49,h,theme.tower,2);
  }
  ctx.globalAlpha=1;
  const shift=w.x*.035;
  for(let i=0;i<14;i++){
    const x=i*74-18-shift, bw=49+seeded(i+500)*20;
    const h=(theme.style==='desert'?50:82)+seeded(i+650)*(theme.style==='spires'?242:155);
    rect(ctx,x,GROUND-h,bw,h,theme.tower,theme.style==='domes'?8:2);
    if(theme.style==='spires' || (theme.style==='towers' && i%3===0)){
      ctx.fillStyle=theme.tower;ctx.beginPath();ctx.moveTo(x,GROUND-h);ctx.lineTo(x+bw*.5,GROUND-h-30);ctx.lineTo(x+bw,GROUND-h);ctx.closePath();ctx.fill();
      rect(ctx,x+bw*.5-2,GROUND-h-44,4,20,theme.light);
    } else if(theme.style==='domes'){
      ctx.fillStyle=theme.tower;ctx.beginPath();ctx.arc(x+bw/2,GROUND-h+1,bw/2,Math.PI,Math.PI*2);ctx.fill();
      ctx.strokeStyle=theme.light;ctx.lineWidth=2;ctx.beginPath();ctx.arc(x+bw/2,GROUND-h+1,bw/2,Math.PI,Math.PI*2);ctx.stroke();
    } else if(theme.style==='factory' && i%2===0){
      rect(ctx,x+8,GROUND-h-48,12,48,theme.tower,2);rect(ctx,x+6,GROUND-h-49,16,7,'#394a5c',1);
    } else if(theme.style==='bridges' && i>0 && i%2===1){
      rect(ctx,x-27,GROUND-75,31,9,theme.tower,2);rect(ctx,x-27,GROUND-75,31,2,theme.light);
    }
    for(let j=0;j<Math.floor(h/22)-1;j++)for(let k=0;k<3;k++){
      if(seeded(i*70+j*3+k+900)>.35){
        ctx.globalAlpha=.22+seeded(i*80+j*4+k+1400)*.62;
        rect(ctx,x+8+k*(bw-16)/3,GROUND-h+13+j*22,5,8,theme.light,1);
      }
    }
    ctx.globalAlpha=1;
  }
  rect(ctx,0,GROUND,W,H-GROUND,'#0b1628');
  rect(ctx,0,GROUND,W,5,theme.light);
  for(let i=0;i<W;i+=96){rect(ctx,i,GROUND+23,65,5,'#25415e');rect(ctx,i+20,GROUND+72,52,3,'#182e48');}
  // Right-hand exit gate stays locked until the dragon has been defeated.
  const gateColor=w.cityCleared?'#67f5ab':'#e87872';
  rect(ctx,W-70,GROUND-105,10,105,'#263d52',2);rect(ctx,W-15,GROUND-105,10,105,'#263d52',2);
  rect(ctx,W-70,GROUND-110,65,8,gateColor,3);
  ctx.strokeStyle=gateColor;ctx.lineWidth=3;
  if(w.cityCleared){ctx.beginPath();ctx.moveTo(W-56,GROUND-53);ctx.lineTo(W-28,GROUND-53);ctx.lineTo(W-39,GROUND-65);ctx.moveTo(W-28,GROUND-53);ctx.lineTo(W-39,GROUND-41);ctx.stroke();}
  else { for(let i=1;i<5;i++)rect(ctx,W-69+i*11,GROUND-95,3,95,'#6f3e49',1); }
  ctx.fillStyle=gateColor;ctx.font='bold 11px sans-serif';ctx.textAlign='center';ctx.fillText(w.cityCleared?'EXIT OPEN':'LOCKED',W-37,GROUND-120);
  // Original armored human character with animated legs, exposed face and energy blaster.
  ctx.save(); ctx.translate(w.x, w.y); ctx.scale(w.face, 1);
  if (w.inv > 0 && Math.floor(w.time * 18) % 2) ctx.globalAlpha = .45;
  const walk = controls.has('left') || controls.has('right') ? Math.sin(w.time * 18) * 7 : 0;
  rect(ctx, -16, -32, 13, 28 + walk, '#264d87', 3); rect(ctx, 3, -32, 13, 28 - walk, '#326bb1', 3);
  rect(ctx, -18, -9 + walk, 19, 9, '#0a1628', 3); rect(ctx, 2, -9 - walk, 19, 9, '#0a1628', 3);
  rect(ctx, -23, -67, 45, 40, '#2467c6', 9); rect(ctx, -12, -62, 25, 23, '#183f79', 5); rect(ctx, -6, -57, 12, 12, '#62f5ff', 3);
  rect(ctx, -17, -94, 32, 30, '#dba57b', 10); rect(ctx, -19, -97, 35, 12, '#29374d', 5); rect(ctx, 4, -82, 5, 4, '#142335', 1);
  rect(ctx, 10, -63, 20, 14, '#7aa7de', 5); rect(ctx, 26, -65, 22 + (w.weapon - 1) * 4, 15, '#263b56', 3);
  rect(ctx, 38, -62, 13 + (w.weapon - 1) * 4, 5, w.weapon >= 3 ? '#ff647a' : '#63f3ff', 2);
  rect(ctx, -22, -57, 9, 26, '#173e75', 4); ctx.restore();
  if (controls.has('shield')) { ctx.strokeStyle = '#67e8f9'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(w.x, w.y - 45, 51, 60, 0, 0, Math.PI * 2); ctx.stroke(); }
  for (const e of w.enemies) {
    ctx.save(); ctx.translate(e.x, e.y); const [ew, eh] = size(e); ctx.scale(ew / 44, eh / 68);
    if (e.kind === 'dragon') {
      ctx.restore();
      drawDragonFire(ctx, e, w.time);
      drawDragon(ctx, e, w);
      rect(ctx, e.x - ew / 2, e.y - eh - 24, ew, 7, '#263347', 3);
      rect(ctx, e.x - ew / 2, e.y - eh - 24, ew * Math.max(0, e.hp / e.max), 7, '#fb923c', 3);
      ctx.fillStyle = '#ffb35f'; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('MECHA FIRE DRAGON', e.x, e.y - eh - 31);
      continue;
    }
    if (e.kind === 'drone') {
      rect(ctx, -27, -43, 54, 24, '#64748b', 10); rect(ctx, -14, -55, 28, 30, '#344b65', 9);
      rect(ctx, -21, -40, 42, 8, '#ff5674', 4); rect(ctx, -13, -16, 26, 4, '#4fe5ff', 2);
    } else {
      rect(ctx, -18, -24, 14, 24, '#263747', 3); rect(ctx, 4, -24, 14, 24, '#34495f', 3);
      rect(ctx, -23, -48, 46, 31, '#64748b', 5); rect(ctx, -17, -45, 34, 20, '#334155', 3);
      rect(ctx, -18, -67, 36, 23, '#8799ad', 5); rect(ctx, -12, -59, 24, 7, '#ff506b', 3);
      rect(ctx, -30, -46, 8, 24, '#455b70', 2); rect(ctx, 22, -46, 8, 24, '#455b70', 2);
      rect(ctx, -5, -39, 10, 10, '#fb7185', 2);
    }
    ctx.restore(); rect(ctx, e.x - ew / 2, e.y - eh - 13, ew, 4, '#263347'); rect(ctx, e.x - ew / 2, e.y - eh - 13, ew * Math.max(0, e.hp / e.max), 4, '#fb7185');
  }
  for (const b of w.bolts) {
    if (b.fireball) {
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(Math.atan2(b.vy,b.vx));
      const trail = ctx.createLinearGradient(-58,0,15,0);
      trail.addColorStop(0,'#ea351400'); trail.addColorStop(.45,'#ff6b1d99'); trail.addColorStop(1,'#ffbf4d');
      ctx.fillStyle=trail; ctx.beginPath(); ctx.moveTo(-62,0);
      ctx.quadraticCurveTo(-24,-23,7,-19); ctx.quadraticCurveTo(28,0,7,19);
      ctx.quadraticCurveTo(-24,23,-62,0); ctx.fill();
      ctx.shadowColor='#ff741f'; ctx.shadowBlur=25;
      ctx.fillStyle='#f97316'; ctx.beginPath(); ctx.arc(0,0,18,0,Math.PI*2); ctx.fill();
      ctx.fillStyle='#ffca53'; ctx.beginPath(); ctx.arc(3,0,12,0,Math.PI*2); ctx.fill();
      ctx.fillStyle='#fff6bc'; ctx.beginPath(); ctx.arc(6,-2,6,0,Math.PI*2); ctx.fill();
      ctx.restore(); continue;
    }
    if (!b.hostile) {
      // Round energy projectiles with bright cores and a luminous trailing streak.
      const radius = b.redLaser ? 15 : 7 + (b.tier ?? 1) * .65;
      const color = b.redLaser ? '#ff3050' : (b.tier ?? 1) >= 3 ? '#e879f9' : '#38dfff';
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(Math.atan2(b.vy, b.vx));
      const trail = ctx.createLinearGradient(-radius * 4, 0, radius, 0);
      trail.addColorStop(0, color + '00'); trail.addColorStop(1, color);
      ctx.fillStyle = trail; ctx.beginPath(); ctx.moveTo(-radius * 4, 0);
      ctx.quadraticCurveTo(-radius, -radius, 0, -radius * .75);
      ctx.lineTo(0, radius * .75); ctx.quadraticCurveTo(-radius, radius, -radius * 4, 0); ctx.fill();
      ctx.shadowBlur = radius * 2; ctx.shadowColor = color;
      const glow = ctx.createRadialGradient(-radius * .22, -radius * .25, 0, 0, 0, radius);
      glow.addColorStop(0, '#ffffff'); glow.addColorStop(.35, '#fff1fa'); glow.addColorStop(.75, color); glow.addColorStop(1, color + '88');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI * 2); ctx.fill();
      ctx.restore(); continue;
    }
    const color = '#fb7185';
    ctx.shadowBlur = 14; ctx.shadowColor = color;
    rect(ctx, b.x - 10, b.y - 3, 20 + (b.tier ?? 1) * 3, 6, color, 3);
    ctx.shadowBlur = 0;
  }
  for (const bomb of w.bombs) {
    ctx.save(); ctx.translate(bomb.x,bomb.y); ctx.rotate(w.time*12);
    ctx.shadowColor='#fbbf24'; ctx.shadowBlur=18;
    ctx.fillStyle='#fbbf24'; ctx.beginPath(); ctx.arc(0,0,12,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#172337'; ctx.beginPath(); ctx.arc(0,0,8,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle='#fff2b2'; ctx.lineWidth=2; ctx.beginPath();ctx.arc(0,0,10,0,Math.PI*.8);ctx.stroke();
    ctx.fillStyle='#fff7cf';ctx.beginPath();ctx.arc(0,0,3.5,0,Math.PI*2);ctx.fill();
    ctx.restore();
  }
  for (const blast of w.blasts) {
    const t=1-blast.life/BLAST_DURATION, r=12+BLAST_RADIUS*t;
    const gradient=ctx.createRadialGradient(blast.x,blast.y,0,blast.x,blast.y,r);
    gradient.addColorStop(0,'#fff4c790');gradient.addColorStop(.38,'#ffc45380');
    gradient.addColorStop(.73,'#fb923c55');gradient.addColorStop(1,'#fb923c00');
    ctx.save();ctx.globalAlpha=1-t*.8;ctx.fillStyle=gradient;
    ctx.beginPath();ctx.arc(blast.x,blast.y,r,0,Math.PI*2);ctx.fill();
    ctx.lineWidth=4*(1-t)+1;ctx.strokeStyle='#fcd34d';ctx.beginPath();ctx.arc(blast.x,blast.y,r,0,Math.PI*2);ctx.stroke();ctx.restore();
  }
  for (const p of w.pickups) {
    const color = p.type === 'health' ? '#4ade80' : '#ff304f';
    ctx.shadowBlur = 18; ctx.shadowColor = color;
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(p.x, p.y, 15 + Math.sin(w.time * 6) * 1.5, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(p.x - 5, p.y - 6, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(p.type === 'health' ? '+' : '↑', p.x, p.y + 7);
  }
  for (const p of w.sparks) { ctx.globalAlpha = Math.min(1, p.life * 3); rect(ctx, p.x, p.y, 4, 4, p.color, 1); } ctx.globalAlpha = 1;
  if (w.cityCleared && w.delay > 0) {
    ctx.save();
    for (let i=0;i<105;i++) {
      const y=((3.2-w.delay)*(105+i%9*20)+i*71)%560-16;
      ctx.save(); ctx.translate(i*137%W+12*Math.sin(i+w.time*4),y);
      ctx.rotate(i+w.time*6);
      ctx.fillStyle=['#ff5076','#60e7ff','#ffc442','#80ffb3'][i%4];
      ctx.fillRect(-4,-8,8,16); ctx.restore();
    }
    rect(ctx,144,62,672,204,'#06142bf5',20);
    ctx.textAlign='center'; ctx.font='900 41px sans-serif'; ctx.fillStyle='#ffdc72';
    ctx.fillText('BRAVO, HERO!',480,119);
    ctx.font='bold 30px sans-serif'; ctx.fillStyle='#ff8297';
    ctx.fillText('+20 RED LASER BALLS',480,170);
    ctx.fillStyle='#b0f9ec'; ctx.font='bold 27px sans-serif';
    ctx.fillText('Surprise gift · '+w.gift,480,222);
    ctx.restore();
  } else if (w.cityCleared || w.delay > 0) {
    rect(ctx,W/2-255,28,510,74,'#061320df',12);
    ctx.fillStyle=w.cityCleared?'#83ffc0':'#fff';ctx.font='bold 24px sans-serif';ctx.textAlign='center';
    ctx.fillText(w.cityCleared?'CITY CLEARED!':cityName(w.city),W/2,58);
    ctx.fillStyle='#d1e5fa';ctx.font='15px sans-serif';
    ctx.fillText(w.cityCleared?'Walk right to '+cityName(w.city+1)+' →':'Defend the city from incoming robots',W/2,82);
  }
}
function getBest() { try { return Number(localStorage.getItem('grk-robot-defender-best')) || 0; } catch { return 0; } }
export default function RobotDefender({ onClose }: { onClose: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const world = useRef(fresh());
  const held = useRef(new Set<Control>());
  const [mode, setMode] = useState<Mode>('ready');
  const modeRef = useRef<Mode>('ready');
  const [hud, setHud] = useState({ ...world.current });
  const [best, setBest] = useState(getBest);
  const [muted, setMuted] = useState(false);
  const muteRef = useRef(false);
  const audio = useRef<AudioContext | null>(null);
  function changeMode(next: Mode) {
    modeRef.current = next; held.current.clear(); world.current.bombRequested = false; world.current.fireRequested = false; setMode(next);
    if (audio.current) {
      if (next === 'playing' && !muteRef.current) void audio.current.resume().catch(() => {});
      else void audio.current.suspend().catch(() => {});
    }
  }
  function start() {
    world.current = { ...fresh(), redLasers: modeRef.current === "ready" ? readBalance() : world.current.redLasers }; setHud({ ...world.current }); changeMode('playing');
    if (!muteRef.current) { try { audio.current ??= new AudioContext(); void audio.current.resume().catch(() => {}); } catch { /* Audio unavailable. */ } }
  }
  function toggleSound() {
    muteRef.current = !muteRef.current; setMuted(muteRef.current);
    if (muteRef.current) void audio.current?.suspend().catch(() => {});
    if (!muteRef.current && modeRef.current === 'playing') { try { audio.current ??= new AudioContext(); void audio.current.resume().catch(() => {}); } catch { /* Audio unavailable. */ } }
  }
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d'); if (!ctx) return;
    let frame = 0, last = performance.now(), elapsed = 0;
    let noise: AudioBuffer | null = null;
    let noiseContext: AudioContext | null = null;
    const sound = (kind: 'fire' | 'hit' | 'power' | 'breath' | 'fireball' | 'bomb' | 'applause') => {
      const a = audio.current; if (!a || muteRef.current || a.state !== 'running') return;
      const now = a.currentTime;
      if (kind === 'applause') {
        // Overlapping stereo handclaps with staggered attacks and room reflections.
        const clip = a.createBuffer(2, Math.ceil(a.sampleRate * 3), a.sampleRate);
        for (let i=0; i<220; i++) {
          const onset = Math.random()*2.7;
          const pan = Math.random();
          const strength = (.04 + Math.random()*.11) * Math.min(1,(2.85-onset)*1.6);
          const left=clip.getChannelData(0), right=clip.getChannelData(1);
          let last=0;
          for(let j=0;j<a.sampleRate*.11;j++){
            const t=j/a.sampleRate, sample=Math.random()*2-1;
            const v=(sample-last*.65)*strength*(Math.exp(-t*70)+.35*Math.exp(-Math.abs(t-.024)*120));
            last=sample;
            const k=Math.floor(onset*a.sampleRate)+j;
            left[k]+=v*(1-pan*.7); right[k]+=v*(.3+pan*.7);
          }
        }
        const crowd=a.createBufferSource(), tone=a.createBiquadFilter();
        tone.frequency.value=4600; crowd.buffer=clip;
        crowd.connect(tone).connect(a.destination); crowd.start(now);
        return;
      }
      if (kind === 'fire' || kind === 'breath' || kind === 'fireball' || kind === 'bomb') {
        // Original layered sound effect: sharp report, low thump and short reverberation.
        // Generate reusable noise in-browser; no external audio asset or recording required.
        if (!noise || noiseContext !== a) {
          noise = a.createBuffer(1, Math.ceil(a.sampleRate * 1.9), a.sampleRate);
          const samples = noise.getChannelData(0);
          for (let i=0; i<samples.length; i++) samples[i] = Math.random()*2-1;
          noiseContext = a;
        }
        const breath = kind === 'breath', ball = kind === 'fireball', bomb = kind === 'bomb', duration = breath ? 1.8 : bomb ? .44 : ball ? .38 : .19;
        const source = a.createBufferSource(), filter = a.createBiquadFilter(), envelope = a.createGain();
        source.buffer = noise;
        source.playbackRate.value = breath ? .8 : .9 + Math.random()*.2;
        filter.type = 'lowpass'; filter.frequency.setValueAtTime(breath ? 950 : bomb ? 3100 : ball ? 2300 : 7500, now);
        filter.frequency.exponentialRampToValueAtTime(breath ? 380 : 550, now + duration);
        envelope.gain.setValueAtTime(breath ? .001 : .19, now);
        if (breath) envelope.gain.linearRampToValueAtTime(.16, now + .14);
        else envelope.gain.exponentialRampToValueAtTime(.037, now + .035);
        envelope.gain.exponentialRampToValueAtTime(.001, now + duration);
        source.connect(filter).connect(envelope).connect(a.destination);
        source.start(now); source.stop(now+duration);
        const thump = a.createOscillator(), body = a.createGain();
        thump.type = 'triangle';
        thump.frequency.setValueAtTime(breath ? 95 : bomb ? 85 : ball ? 115 : 165, now);
        thump.frequency.exponentialRampToValueAtTime(breath ? 52 : 42, now + duration*.8);
        body.gain.setValueAtTime(breath ? .04 : .12, now);
        body.gain.exponentialRampToValueAtTime(.001, now + duration);
        thump.connect(body).connect(a.destination); thump.start(now); thump.stop(now+duration);
        return;
      }
      const oscillator = a.createOscillator(), gain = a.createGain();
      oscillator.type = kind === 'hit' ? 'triangle' : 'sine';
      oscillator.frequency.setValueAtTime(kind === 'hit' ? 125 : 480, now);
      oscillator.frequency.exponentialRampToValueAtTime(kind === 'hit' ? 55 : 900, now + .09);
      gain.gain.setValueAtTime(.035, now); gain.gain.exponentialRampToValueAtTime(.001, now + .11);
      oscillator.connect(gain).connect(a.destination); oscillator.start(); oscillator.stop(now + .12);
    };
    const tick = (now: number) => {
      const dt = Math.min(.035, (now - last) / 1000); last = now;
      if (modeRef.current === 'playing') {
        const outcome = update(world.current, held.current, dt, sound);
        elapsed += dt;
        if (elapsed > .1 || outcome !== 'playing') { setHud({ ...world.current }); elapsed = 0; }
        if (outcome !== 'playing') {
          changeMode(outcome);
          const high = Math.max(getBest(), world.current.score);
          setBest(high); try { localStorage.setItem('grk-robot-defender-best', String(high)); } catch { /* Storage unavailable. */ }
        }
      }
      draw(ctx, world.current, held.current);
      frame = requestAnimationFrame(tick);
    };
    const down = (e: KeyboardEvent) => {
      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (!e.repeat && (modeRef.current === 'playing' || modeRef.current === 'paused')) changeMode(modeRef.current === 'playing' ? 'paused' : 'playing');
        return;
      }
      if (modeRef.current === 'playing' && keyMap[e.code]) {
        e.preventDefault(); held.current.add(keyMap[e.code]);
        if (e.code === 'KeyB' && !e.repeat) world.current.bombRequested = true;
        if (e.code === 'Space' && !e.repeat) world.current.fireRequested = true;
      }
    };
    const up = (e: KeyboardEvent) => { if (keyMap[e.code]) held.current.delete(keyMap[e.code]); };
    const pause = () => { if (modeRef.current === 'playing') changeMode('paused'); };
    const visibility = () => { if (document.hidden) pause(); };
    window.addEventListener('keydown', down); window.addEventListener('keyup', up); window.addEventListener('blur', pause); document.addEventListener('visibilitychange', visibility);
    frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); window.removeEventListener('blur', pause); document.removeEventListener('visibilitychange', visibility); void audio.current?.close().catch(() => {}); audio.current = null; };
  }, []);
  function control(e: PointerEvent<HTMLButtonElement>, name: Control) { e.preventDefault(); if (modeRef.current !== 'playing') return; e.currentTarget.setPointerCapture(e.pointerId); held.current.add(name); if (name === 'bomb') world.current.bombRequested = true; if (name === 'fire') world.current.fireRequested = true; }
  return (
    <div role="dialog" aria-modal="true" aria-label="GRK Robot Defender" className="fixed inset-0 z-[120] overflow-y-auto bg-[#050b18]/95 p-2 text-white sm:p-5">
      <div className="mx-auto max-w-[1050px] rounded-2xl border border-cyan-400/25 bg-[#0c172b] p-3 shadow-2xl sm:p-5">
        <header className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div><p className="text-xs font-bold uppercase tracking-[.24em] text-cyan-300">GRK Kids Arcade</p><h2 className="text-2xl font-black sm:text-3xl">Robot Defender</h2></div>
          <div className="flex gap-2">
            <button type="button" aria-label={muted ? 'Unmute' : 'Mute'} onClick={toggleSound} className="rounded-lg border border-white/15 p-2 hover:bg-white/10">{muted ? <VolumeX size={20}/> : <Volume2 size={20}/>}</button>
            <button type="button" aria-label={mode === 'playing' ? 'Pause' : 'Resume'} disabled={mode !== 'playing' && mode !== 'paused'} onClick={() => changeMode(mode === 'playing' ? 'paused' : 'playing')} className="rounded-lg border border-white/15 p-2 disabled:opacity-30">{mode === 'playing' ? <Pause size={20}/> : <Play size={20}/>}</button>
            <button type="button" aria-label="Back to games" onClick={onClose} className="rounded-lg border border-white/15 p-2 hover:bg-white/10"><X size={20}/></button>
          </div>
        </header>
        <div className="mb-3 grid grid-cols-3 gap-2 text-xs sm:grid-cols-6 sm:text-sm">
          <div><span className="text-slate-400">DRAGONS</span><p className="font-black text-orange-300">{hud.dragons}</p></div>
          <div><span className="text-slate-400">SCORE</span><p className="font-black">{hud.score}</p></div>
          <div><span className="text-slate-400">BEST</span><p className="font-black text-amber-300">{best}</p></div>
          <div><span className="text-slate-400">ROBOTS</span><p className="font-black">{hud.killed}</p></div>
          <div><span className="text-slate-400">HEALTH {Math.ceil(hud.health)}%</span><div className="mt-1 h-2 rounded bg-white/10"><div className="h-full rounded bg-emerald-400" style={{ width: hud.health + '%' }}/></div></div>
          <div><span className="text-slate-400">SHIELD</span><p className="font-black text-cyan-300">∞ Unlimited</p></div>
        </div>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-1 text-sm">
          <p className="font-bold text-cyan-200">{cityName(hud.city)}</p>
          <p className={hud.cityCleared ? 'font-semibold text-emerald-300' : 'text-slate-400'}>{hud.cityCleared && hud.delay > 0 ? 'City cleared!' : hud.cityCleared ? 'Exit open — walk right → ' + cityName(hud.city+1) : 'Defeat the robots and dragon to unlock the exit'}</p>
        </div>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-1 text-xs">
          <span className="rounded-lg border border-rose-400 bg-rose-950 px-3 py-2 font-bold text-rose-100">Red laser balls × {mode==='ready'?readBalance():hud.redLasers}</span>
          <span role="status" className="text-amber-200">{hud.cityCleared ? '+20 red laser balls · Gift — '+hud.gift : 'Laser automatically uses red bonus balls first · Regular laser balls and bombs are unlimited'}</span>
        </div>
        <div className="relative overflow-hidden rounded-xl border border-cyan-500/25">
          <canvas ref={canvas} width={W} height={H} className="block w-full" aria-label="Endless city adventure with human defender, robots and fire dragons"/>
          {mode !== 'playing' && <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#050d20]/85 p-3 text-center sm:gap-4">
            <p className="text-xs font-bold tracking-[.2em] text-cyan-300">{mode === 'paused' ? 'GAME PAUSED' : mode === 'lost' ? 'MISSION ENDED' : 'DEFEND THE CITY'}</p>
            <h3 className="text-2xl font-black sm:text-5xl">{mode === 'ready' ? 'Robot Defender' : mode === 'lost' ? 'Try again!' : 'Take a break'}</h3>
            <p className="max-w-md text-xs text-slate-300 sm:text-base">{mode === 'ready' ? 'Launch laser balls and throw bombs together. Defeat the robot dragon, collect red orbs and explore endless cities.' : mode === 'paused' ? 'Your progress is safe.' : 'Final score: ' + hud.score}</p>
            <button type="button" onClick={mode === 'paused' ? () => changeMode('playing') : start} className="rounded-lg bg-cyan-300 px-6 py-2 font-black text-[#071425] shadow-lg hover:bg-white">{mode === 'ready' ? 'Start mission' : mode === 'paused' ? 'Resume' : 'Play again'}</button>
          </div>}
        </div>
        <div className="mt-3 grid grid-cols-3 sm:grid-cols-6 gap-2 select-none">
          {([{ name: 'left', label: 'Left', Icon: ArrowLeft }, { name: 'right', label: 'Right', Icon: ArrowRight }, { name: 'jump', label: 'Jump', Icon: ArrowUp }, { name: 'shield', label: 'Shield', Icon: Shield }, { name: 'fire', label: 'Laser balls', Icon: Crosshair }, { name: 'bomb', label: 'Bomb', Icon: Bomb }] as const).map(({ name, label, Icon }) =>
            <button key={name} type="button" aria-label={label} onPointerDown={e => control(e, name)} onPointerUp={() => held.current.delete(name)} onPointerCancel={() => held.current.delete(name)} onLostPointerCapture={() => held.current.delete(name)} className={'flex min-h-12 touch-none flex-col items-center justify-center gap-1 rounded-lg border p-2 text-xs font-bold active:scale-95 sm:text-sm ' + (name === 'fire' ? 'border-cyan-300 bg-cyan-300 text-slate-950' : name === 'bomb' ? 'border-amber-400 bg-amber-300 text-slate-950' : 'border-white/15 bg-[#172b45] text-white')}>
              <Icon size={20}/>{name === 'bomb' ? 'Bomb ∞' : name === 'shield' ? 'Shield ∞' : label}
              {name === 'bomb' && <span className="text-[10px] font-semibold">{hud.bombCooldown > 0 ? hud.bombCooldown.toFixed(1) + 's' : 'Ready'}</span>}
            </button>)}
        </div>
        <p className="mt-3 text-center text-xs text-slate-400">A/D or ←/→ move · W / ↑ jump · Space laser balls · B throw bomb · Hold Shift for unlimited shield · P pause · Blaster: {weaponNames[hud.weapon - 1]} · Collect the dragon's red orbs to upgrade your gun</p>
      </div>
    </div>
  );
}
