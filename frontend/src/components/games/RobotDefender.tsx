import { useEffect, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Bomb, Crosshair, Maximize, Minimize, Pause, Play, Rocket, Shield, Volume2, VolumeX, X } from 'lucide-react';

const W = 960, H = 540, GROUND = 430;
type Control = 'left' | 'right' | 'jump' | 'descend' | 'fire' | 'shield' | 'bomb' | 'flight';
type Mode = 'ready' | 'playing' | 'paused' | 'lost';
type Enemy = { x: number; y: number; hp: number; max: number; kind: 'walker' | 'drone' | 'dragon'; fire: number; phase: number; breath: number; aim: number; facing: number; charging: boolean; orbTimer: number; fireballTimer: number };
type Bolt = { x: number; y: number; vx: number; vy: number; hostile: boolean; power: number; tier?: number; fireball?: boolean; redLaser?: boolean; originX?: number };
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
// Original encouragement for young players. Shuffle without repeats until the deck is exhausted.
const HERO_QUOTES = [
  "Learn something new every day; small discoveries build a bright future.",
  "Study with patience, and let your understanding grow one step at a time.",
  "A little practice today makes tomorrow's challenges easier.",
  "Ask questions when you are curious; questions open doors to learning.",
  "Read a few pages every day and watch your imagination grow.",
  "Try to understand the lesson, not just remember the answer.",
  "A mistake is a clue that can help you learn.",
  "Give your schoolwork your best effort, even when nobody is watching.",
  "Celebrate the progress you make, not just the marks you receive.",
  "Practice the things you find difficult until they feel familiar.",
  "Good study habits give your dreams a strong foundation.",
  "Success grows from curiosity, steady effort and patience.",
  "A focused fifteen minutes of learning can make a real difference.",
  "Be proud when you solve a problem you once thought was too hard.",
  "Use what you learn to help someone else understand.",
  "Reading can take you to places you have never visited.",
  "Take a break when you need one, then return ready to learn.",
  "Start with one small goal instead of worrying about the whole journey.",
  "Your brain gets stronger when you challenge it kindly.",
  "Today is a wonderful day to practice something new.",
  "Listen carefully to your parents and thank them for their care.",
  "A kind word at home can brighten everyone's day.",
  "Show your family your love through small helpful actions.",
  "Remember to say thank you when someone helps you.",
  "Help at home when you can; small contributions matter.",
  "Your parents' efforts deserve appreciation, and so do your own.",
  "Make time for family conversations and listen with an open heart.",
  "Be honest with your loved ones, even when telling the truth feels difficult.",
  "Respect your parents and also share your thoughts with them kindly.",
  "A warm smile can make someone you love feel appreciated.",
  "Ask your family about their day and really listen to their answer.",
  "Do your part to make home a peaceful and welcoming place.",
  "Treat your siblings with the same kindness you hope to receive.",
  "Share your joys and worries with people who care about you.",
  "Say sorry sincerely when you hurt someone's feelings.",
  "Family love grows when we listen, forgive and help each other.",
  "Notice the little things your caregivers do to support you.",
  "Spend time with the people you love; those moments are precious.",
  "Your value is not measured by achievements; you deserve love as you are.",
  "Make a loved one smile by doing something thoughtful.",
  "Be truthful even when nobody would know if you told a lie.",
  "Keep your promises, and admit it when you cannot.",
  "Choose what is right rather than what is easy.",
  "Honesty builds trust one choice at a time.",
  "Be fair when you play, whether you win or lose.",
  "A real hero uses strength to protect and help others.",
  "Treat everyone with respect, regardless of their differences.",
  "Stand up for someone who is being treated unfairly.",
  "Listen before deciding that someone else is wrong.",
  "Kindness is something you can practice every day.",
  "Share when you can, and ask politely when you need something.",
  "Be gentle with yourself when you make a mistake.",
  "Speak in a way that makes others feel safe and respected.",
  "Doing the right thing matters more than getting praise.",
  "Be a friend who listens, encourages and keeps their word.",
  "Your actions can show more kindness than your words alone.",
  "Apologize when you make a mistake, then try to do better.",
  "Make room for people who feel left out.",
  "Give credit to the people who helped you succeed.",
  "Use your courage to make good choices, not to show off.",
  "Keep trying, even if the first attempt does not work.",
  "Every difficult task can begin with one manageable step.",
  "Do not compare your beginning with someone else's progress.",
  "Be patient with yourself while you learn a new skill.",
  "Some days are difficult; your best effort still counts.",
  "Failure does not define you; it gives you information for next time.",
  "Practice builds confidence more reliably than wishing does.",
  "It is brave to ask for help when you need it.",
  "Let your curiosity be stronger than your fear of mistakes.",
  "Rest is part of growing stronger, not a reason to feel guilty.",
  "Celebrate a small victory today and keep moving forward.",
  "Take a deep breath before responding when you feel frustrated.",
  "Big goals are easier when you break them into small steps.",
  "Try a different approach when your first plan does not work.",
  "Keep your dreams flexible as you discover new interests.",
  "Your progress can be slow and still be meaningful.",
  "Be proud of your persistence, even when you do not win.",
  "Learning takes time, so give yourself the time you need.",
  "An honest effort is something worth celebrating.",
  "You can begin again after a disappointing day.",
  "Read widely and let new ideas inspire you.",
  "Explore how things work instead of taking them for granted.",
  "Create something with your imagination, even if it is simple.",
  "Listen to different ideas and see what you can learn.",
  "Use technology to discover, create and solve problems.",
  "Look for the interesting question behind an ordinary problem.",
  "Try drawing, reading, building or writing something new.",
  "Different people have different strengths; learn from one another.",
  "A curious mind finds opportunities to learn everywhere.",
  "Ask why, ask how, and enjoy discovering the answers.",
  "Science begins with noticing something and wondering about it.",
  "Use mathematics to explore patterns in the world around you.",
  "Share a story that made you think in a new way.",
  "Creativity grows when you allow yourself to experiment.",
  "Your next great idea might begin with a simple question.",
  "Take care of your books and learning materials.",
  "Find something useful to learn from a difficult experience.",
  "Respect the knowledge of others while forming your own ideas.",
  "Enjoy the process of learning, not only the final result.",
  "Make time for activities that let you discover new strengths.",
  "Be kind to animals and care for the world around you.",
  "Leave a place a little better than you found it.",
  "Help a friend celebrate their success without comparing yourself.",
  "Include others in games and give everyone a fair chance.",
  "Save some time each day for fresh air, movement and rest.",
  "Be thankful for the people who teach and encourage you.",
  "Use your words to encourage, never to put someone down.",
  "Practice patience when a younger child is learning.",
  "A thoughtful question can make a conversation more meaningful.",
  "Offer help when you notice someone having a difficult day.",
  "Take responsibility for your actions and learn from them.",
  "Choose friends who encourage kindness and honesty.",
  "Let your confidence grow from your effort, not from being better than others.",
  "Be respectful when you disagree; different opinions can teach us.",
  "Make a habit of noticing one good thing each day.",
  "Spend your time on things that help you learn, play and grow.",
  "Your talents become more useful when you share them generously.",
  "Be a hero in everyday life by choosing courage, kindness and truth.",
  "Dream big, work steadily and enjoy the person you are becoming.",
  "Tomorrow is another chance to learn, help and try again.",
] as const;
const QUOTE_INTERVAL = 24;
function shuffledQuoteDeck() {
  const deck = HERO_QUOTES.map((_, i) => i);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}
type World = {
  width: number; height: number; ground: number;
  flying: boolean; flightTarget: number; quote: string; quoteDeck: number[]; quoteTimer: number;
  redLasers: number; fireRequested: boolean; gift: string;
  x: number; y: number; vy: number; face: number; health: number; city: number; cityCleared: boolean;
  inv: number; cooldown: number; muzzleFlash: number; lastRedShot: boolean; score: number; killed: number; spawned: number; dragons: number;
  spawn: number; delay: number; time: number; weapon: number; bombCooldown: number; bombRequested: boolean; bombs: EnergyBomb[]; blasts: Blast[]; enemies: Enemy[]; bolts: Bolt[]; sparks: Particle[]; pickups: Pickup[];
};
const fresh = (): World => {
  const quoteDeck = shuffledQuoteDeck();
  return ({
  width: W, height: H, ground: GROUND,
  flying: false, flightTarget: GROUND, quote: HERO_QUOTES[quoteDeck.pop()!], quoteDeck, quoteTimer: QUOTE_INTERVAL,
  redLasers: 0, fireRequested: false, gift: "",
  x: 175, y: GROUND, vy: 0, face: 1, health: 100, city: 0, cityCleared: false,
  inv: 0, cooldown: 0, muzzleFlash: 0, lastRedShot: false, score: 0, killed: 0, spawned: 0, dragons: 0, spawn: 1, delay: 0, time: 0,
  weapon: 1, bombCooldown: 0, bombRequested: false, bombs: [], blasts: [], enemies: [], bolts: [], sparks: [], pickups: [],
  });
};
function nextQuote(w: World) {
  if (!w.quoteDeck.length) {
    w.quoteDeck = shuffledQuoteDeck();
    // Avoid repeating the last message at the boundary between shuffled decks.
    const last = w.quoteDeck.length - 1;
    if (HERO_QUOTES[w.quoteDeck[last]] === w.quote) [w.quoteDeck[0], w.quoteDeck[last]] = [w.quoteDeck[last], w.quoteDeck[0]];
  }
  w.quote = HERO_QUOTES[w.quoteDeck.pop()!];
  w.quoteTimer = QUOTE_INTERVAL;
}
function flightCeiling(w: World) { return Math.min(w.ground, Math.max(220, w.ground - 320)); }
function toggleFlight(w: World) {
  w.flying = !w.flying;
  w.vy = 0;
  if (w.flying) w.flightTarget = clamp(Math.min(w.y, w.ground - 132), flightCeiling(w), w.ground);
}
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
// Use the actual viewport aspect ratio: expand the logical arena, not the sprites.
function arenaGeometry(cssWidth: number, cssHeight: number, footerHeight: number) {
  const scale = Math.min(cssHeight / H, cssWidth / 760);
  const width = cssWidth / scale, height = cssHeight / scale;
  const ground = height - Math.max(110, (footerHeight + 16) / scale);
  return { width, height, ground };
}
function resizeArena(w: World, width: number, height: number, ground: number) {
  const ratio = width / w.width, dy = ground - w.ground;
  if (ratio === 1 && dy === 0 && height === w.height) return;
  const move = (item: { x: number; y: number }) => { item.x *= ratio; item.y += dy; };
  move(w);
  w.x = clamp(w.x, 32, width - 32);
  for (const item of [...w.enemies, ...w.bolts, ...w.bombs, ...w.blasts, ...w.pickups, ...w.sparks]) move(item);
  for (const bolt of w.bolts) if (bolt.originX !== undefined) bolt.originX *= ratio;
  w.width = width; w.height = height; w.ground = ground;
  w.flightTarget = clamp(w.flightTarget + dy, flightCeiling(w), w.ground);
  if (w.flying) w.y = clamp(w.y, flightCeiling(w), w.ground);
}
function enterNextCity(w: World) {
  w.city++; w.gift = ''; w.muzzleFlash = 0;
  w.cityCleared=false;
  w.x=54; w.y=w.ground; w.vy=0; w.face=1; w.flying=false; w.flightTarget=w.ground;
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
const CANNON_Y = -54;
const cannonMuzzle = (tier: number) => 80 + (tier - 1) * 4;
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
// Return the first point where a projectile segment enters an expanded target box.
function segmentHit(x0: number, y0: number, x1: number, y1: number, left: number, top: number, right: number, bottom: number) {
  let enter = 0, exit = 1;
  for (const [start, delta, min, max] of [[x0, x1 - x0, left, right], [y0, y1 - y0, top, bottom]]) {
    if (Math.abs(delta) < 1e-8) { if (start < min || start > max) return null; continue; }
    const a = (min - start) / delta, b = (max - start) / delta;
    enter = Math.max(enter, Math.min(a, b)); exit = Math.min(exit, Math.max(a, b));
    if (enter > exit) return null;
  }
  return enter;
}
const keyMap: Record<string, Control> = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'jump', KeyW: 'jump', ArrowDown: 'descend', KeyS: 'descend', Space: 'fire', KeyB: 'bomb', ShiftLeft: 'shield', ShiftRight: 'shield' };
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
  w.enemies.push({ x: w.x > w.width * .62 ? -100 : w.width + 100, y: kind === 'drone' ? w.ground - 145 : w.ground, hp, max: hp, kind, phase: Math.random() * 6, fire: dragon ? 3.8 : 1.3 + Math.random() * 1.2, breath: 0, aim: 0, facing: w.x > w.width * .62 ? 1 : -1, charging: false, orbTimer: 2.5, fireballTimer: 1.2 });
  if (!dragon) w.spawned++;
}
function update(w: World, controls: Set<Control>, dt: number, sound: (kind: 'fire' | 'hit' | 'power' | 'breath' | 'fireball' | 'bomb' | 'applause') => void): Mode {
  w.quoteTimer -= dt; if (w.quoteTimer <= 0) nextQuote(w);
  w.time += dt; w.inv = Math.max(0, w.inv - dt); w.cooldown -= dt; w.muzzleFlash = Math.max(0, w.muzzleFlash - dt); w.bombCooldown = Math.max(0, w.bombCooldown - dt);
  const movement = Number(controls.has('right')) - Number(controls.has('left'));
  if (movement) w.face = movement;
  w.x = clamp(w.x + movement * (w.flying ? 345 : 300) * dt, 32, w.width - 32);
  if (w.flying) {
    // Hover at the chosen altitude; W/Up and S/Down move the flight target.
    const climb = Number(controls.has('descend')) - Number(controls.has('jump'));
    w.flightTarget = clamp(w.flightTarget + climb * 235 * dt, flightCeiling(w), w.ground);
    const change = clamp(w.flightTarget - w.y, -315 * dt, 315 * dt);
    w.y = clamp(w.y + change, flightCeiling(w), w.ground);
    w.vy = 0;
  } else {
    if (controls.has('jump') && w.y >= w.ground) w.vy = -625;
    w.vy += 1480 * dt; w.y = Math.min(w.ground, w.y + w.vy * dt);
    if (w.y === w.ground) w.vy = 0;
  }
  // Unlimited protection whenever the player holds Shield. No charge meter.
  const shielding = controls.has('shield');
  // Space / Laser fires continuously, automatically using earned red balls first.
  // Bombs are an independent action, so both attacks can be used together.
  if ((controls.has('fire') || w.fireRequested) && w.cooldown <= 0 && !w.cityCleared && w.delay <= 0) {
    w.cooldown = shotInterval(w.weapon);
    const redLaser = w.redLasers > 0;
    w.muzzleFlash = .075; w.lastRedShot = redLaser;
    const shot: Bolt = { x: w.x + w.face * cannonMuzzle(w.weapon), y: w.y + CANNON_Y, originX: w.x + w.face * 22, vx: w.face * 820, vy: 0, hostile: false, power: redLaser ? w.weapon * 4 : w.weapon, tier: w.weapon, redLaser };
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
      if (!e.charging && e.breath <= 0) {
        const altitude = w.flying ? clamp(w.y + 43, w.ground - 200, w.ground) : w.ground;
        e.y += clamp(altitude - e.y, -60 * dt, 60 * dt);
      }
      // The glowing reactor ejects collectible red energy cores during combat.
      // Only the dragon provides weapon upgrades; these are not damaging projectiles.
      if (e.x > 65 && e.x < w.width - 65) {
        e.orbTimer -= dt;
        if (e.orbTimer <= 0) {
          const direction = w.x < e.x ? -1 : 1;
          const x = e.x + direction * 18, y = e.y - 62;
          const target = clamp(w.x, 35, w.width - 35);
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
      if (e.kind === 'drone') e.y = w.ground - 156 + Math.sin(w.time * 2.4 + e.phase) * 35;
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
    const startX = b.originX ?? b.x, startY = b.y;
    b.originX = undefined;
    b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.hostile) {
      const radius = b.fireball ? 17 : 0;
      if (Math.abs(b.x - w.x) < (shielding ? 48 : 23) + radius && b.y < w.y + 2 + radius && b.y > w.y - (shielding ? 100 : 83) - radius) {
        hurt(b.power, b.x, b.y); b.power = 0;
        if (b.fireball) burst(w, b.x, b.y, '#ff9a32', 20);
      } else if (b.fireball && b.y >= w.ground) {
        burst(w, b.x, w.ground, '#ff9a32', 16);
        b.power = 0;
      }
    } else {
      // Trace from the cannon grip on the first frame so enemies inside the long
      // barrel's reach cannot be skipped. Subsequent frames trace normal flight.
      const radius = b.redLaser ? 15 : 8;
      let target: Enemy | undefined, first = Infinity;
      for (const e of w.enemies) {
        if (e.hp <= 0) continue;
        const [ew, eh] = size(e);
        const hit = segmentHit(startX, startY, b.x, b.y, e.x - ew / 2 - radius, e.y - eh - radius, e.x + ew / 2 + radius, e.y + radius);
        if (hit !== null && hit < first) { target = e; first = hit; }
      }
      if (target) {
        target.hp -= b.power; b.power = 0;
        burst(w, startX + (b.x - startX) * first, startY + (b.y - startY) * first, b.redLaser ? '#ff3050' : '#38bdf8', b.redLaser ? 16 : 6);
      }
    }
  }
  for (const bomb of w.bombs) {
    bomb.x += bomb.vx * dt; bomb.y += bomb.vy * dt;
    bomb.vy += 560 * dt; bomb.fuse -= dt;
    if (bomb.x < 12 || bomb.x > w.width - 12) { bomb.x = clamp(bomb.x,12,w.width-12); bomb.fuse = 0; }
    const impact = w.enemies.some(e => {
      const [ew,eh] = size(e);
      return e.hp > 0 && Math.abs(e.x-bomb.x)<ew/2+12 && bomb.y>e.y-eh-12 && bomb.y<e.y+12;
    });
    if (bomb.fuse <= 0 || bomb.y >= w.ground - 8 || impact) {
      bomb.fuse = 0; bomb.y = Math.min(bomb.y,w.ground-8);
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
  w.bolts = w.bolts.filter(b => b.power > 0 && b.x > -70 && b.x < w.width + 70 && b.y > 0 && b.y < w.height);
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
      w.gift = awardCity(w); nextQuote(w);
      sound('applause');
      w.bolts = w.bolts.filter(b => !b.hostile);
    } else {
      w.killed++;
      w.score += 100;
    }
    burst(w, e.x, e.y - 30, dragon ? '#fb923c' : '#fbbf24', dragon ? 60 : 18); sound('hit');
    const drop = (type: Pickup['type'], offset = 0) => {
      w.pickups.push({ x: clamp(e.x + offset, 30, w.width - 30), y: Math.min(w.ground - 18, e.y - 25), type, life: 20 });
    };
    if (dragon) drop('power', -18);
    if (dragon || w.killed % 4 === 0) drop('health', 26);

    return false;
  });
  w.pickups = w.pickups.filter(p => {
    p.life -= dt;
    if (p.life <= 0) return false;
    if (p.vx !== undefined && p.vy !== undefined) {
      p.x = clamp(p.x + p.vx * dt, 30, w.width - 30);
      p.vy += 530 * dt;
      p.y = Math.min(w.ground - 19, p.y + p.vy * dt);
      if (p.y >= w.ground - 19) {
        p.vy = 0;
        p.vx *= Math.pow(.035, dt);
      }
    } else p.y = Math.min(w.ground - 19, p.y + 140 * dt);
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
  if (w.cityCleared && w.delay <= 0 && movement > 0 && w.x >= w.width - 33) {
    enterNextCity(w);
    sound('power');
  }
  return 'playing';
}
function rect(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, color: string, radius = 0) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x, y, width, height, radius); ctx.fill();
}
// Aegis Ranger: an original crimson-and-graphite powered armor design, rendered
// directly on the game canvas with articulated metal plates and a heavy cannon.
function drawHero(ctx: CanvasRenderingContext2D, w: World, controls: Set<Control>) {
  ctx.save(); ctx.translate(w.x, w.y); ctx.scale(w.face, 1);
  if (w.inv > 0 && Math.floor(w.time * 18) % 2) ctx.globalAlpha = .45;
  const walk = !w.flying && (controls.has('left') || controls.has('right')) ? Math.sin(w.time * 18) : 0;
  const metal = ctx.createLinearGradient(-28, -100, 31, 0);
  metal.addColorStop(0, '#e4f4fc'); metal.addColorStop(.25, '#93b4c7'); metal.addColorStop(.52, '#33485b'); metal.addColorStop(.8, '#7696a9'); metal.addColorStop(1, '#263648');
  const crimson = ctx.createLinearGradient(-26, -108, 29, -20);
  crimson.addColorStop(0, '#ffe0d9'); crimson.addColorStop(.16, '#ff5364'); crimson.addColorStop(.44, '#cd1837'); crimson.addColorStop(.7, '#89142b'); crimson.addColorStop(1, '#4e1021');
  const plate = (color: string | CanvasGradient, points: number[][]) => {
    ctx.beginPath(); points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath();
    ctx.fillStyle = color; ctx.fill(); ctx.strokeStyle = '#091725'; ctx.lineWidth = 1.3; ctx.lineJoin = 'round'; ctx.stroke();
  };
  const light = (x: number, y: number, width: number, height: number, color = '#86f9ed') => {
    ctx.save(); ctx.shadowColor = color; ctx.shadowBlur = 10;
    rect(ctx, x, y, width, height, color, 1); ctx.restore();
  };
  // Skywing hover drone: armored lift platform, wings, energy cells and twin jets.
  if (w.flying) {
    ctx.save();
    for (const x of [-29, 29]) {
      const length = 20 + Math.sin(w.time * 28 + x) * 5;
      const jet = ctx.createLinearGradient(0, 11, 0, 11 + length);
      jet.addColorStop(0, '#f3ffff'); jet.addColorStop(.28, '#6dfaff'); jet.addColorStop(1, '#36aaff00');
      ctx.fillStyle = jet; ctx.shadowBlur = 15; ctx.shadowColor = '#50dbff';
      ctx.beginPath(); ctx.moveTo(x - 9, 10); ctx.quadraticCurveTo(x - 7, 22, x, 11 + length); ctx.quadraticCurveTo(x + 7, 22, x + 9, 10); ctx.fill();
    }
    ctx.restore();
    plate('#122d43', [[-52,1],[-44,-6],[-23,-5],[-17,0],[17,0],[23,-5],[44,-6],[52,1],[41,12],[-41,12]]);
    plate(metal, [[-50,0],[-37,-4],[-24,-3],[-18,3],[18,3],[24,-3],[37,-4],[50,0],[38,7],[-38,7]]);
    plate(crimson, [[-18,-1],[-8,-4],[8,-4],[18,-1],[14,8],[-14,8]]);
    for (const x of [-29, 29]) {
      rect(ctx,x-10,8,20,6,'#162738',2); light(x-7,10,14,3,'#59eafa');
    }
    light(-7,2,14,3,'#befff4');
  }
  // Footwork: separate articulated greaves and reinforced boots.
  for (const [x, phase] of [[-12, walk], [11, -walk]]) {
    ctx.save(); ctx.translate(x, 0); ctx.translate(phase * 5, -Math.max(0, phase) * 5);
    plate('#172c40', [[-8,-39],[8,-39],[9,-19],[-9,-19]]);
    plate(metal, [[-9,-19],[-5,-29],[8,-28],[10,-15],[7,-6],[-10,-6]]);
    plate(crimson, [[-7,-16],[7,-18],[6,-7],[-7,-7]]);
    light(-4,-14,7,2);
    plate('#142235', [[-10,-8],[8,-8],[15,-3],[15,0],[-12,0]]);
    ctx.restore();
  }
  // Armored backpack, waist, tapered chest and a distinctive three-stripe badge.
  plate('#14283a', [[-31,-75],[-19,-82],[-12,-40],[-29,-35],[-34,-48]]);
  light(-31,-68,3,16,'#63d9ff');
  plate(metal, [[-20,-40],[17,-40],[22,-31],[10,-26],[-12,-26],[-22,-31]]);
  plate(crimson, [[-22,-76],[-11,-82],[13,-82],[26,-68],[20,-45],[12,-38],[-12,-38],[-20,-47]]);
  plate(crimson, [[-19,-74],[-8,-78],[0,-64],[14,-78],[23,-69],[15,-56],[-10,-56]]);
  plate(metal, [[-15,-74],[-8,-76],[-3,-67],[-9,-68]]);
  plate(metal, [[14,-76],[19,-71],[11,-67],[8,-67]]);
  plate('#182d41', [[-13,-55],[17,-55],[12,-42],[-10,-42]]);
  for (let i = 0; i < 3; i++) light(-9 + i * 7,-51,4,7);
  // Helmet: angular silver shell, single luminous blue visor, no exposed face.
  plate('#1e364c', [[-13,-78],[-20,-88],[-20,-100],[-12,-108],[10,-108],[22,-97],[19,-83],[11,-76],[-8,-76]]);
  plate(crimson, [[-18,-98],[-11,-106],[10,-106],[19,-97],[13,-92],[-12,-92]]);
  plate(crimson, [[-18,-94],[-13,-96],[15,-96],[20,-91],[17,-83],[7,-78],[-9,-79],[-15,-85]]);
  plate('#071725', [[-15,-94],[17,-94],[17,-87],[-11,-86]]);
  light(-12,-92,28,4,'#8efcff');
  light(-18,-100,4,7,'#b1fff1');
  // Rear arm / armored shoulder and the forward arm supporting the cannon.
  plate(crimson, [[-29,-72],[-22,-78],[-11,-72],[-14,-52],[-26,-48],[-33,-58]]);
  plate(crimson, [[-28,-53],[-18,-56],[-12,-41],[-19,-34],[-28,-40]]);
  plate(crimson, [[12,-74],[24,-77],[35,-68],[32,-58],[20,-56],[10,-63]]);
  plate(metal, [[16,-59],[33,-60],[42,-49],[31,-41],[17,-47]]);
  // Oversized energy cannon: reinforced receiver, heat vents, power cells,
  // rails and a heavy muzzle. Its barrel grows as weapon upgrades are collected.
  const muzzle = cannonMuzzle(w.weapon);
  const energy = w.muzzleFlash > 0 && w.lastRedShot ? '#ff3050' : w.weapon >= 3 ? '#dd8cff' : '#66efff';
  const gun = ctx.createLinearGradient(0,-75,0,-34);
  gun.addColorStop(0,'#b6cad7'); gun.addColorStop(.25,'#52697e'); gun.addColorStop(.5,'#263b51'); gun.addColorStop(.8,'#18283b'); gun.addColorStop(1,'#678398');
  plate('#102033', [[19,-62],[14,-53],[19,-41],[35,-41],[38,-62]]);
  plate(gun, [[23,-73],[47,-73],[56,-67],[muzzle-14,-67],[muzzle-7,-62],[muzzle-7,-46],[muzzle-15,-40],[40,-40],[32,-45],[23,-46]]);
  plate('#152b40', [[30,-68],[47,-68],[54,-62],[54,-48],[33,-48],[28,-54]]);
  light(34,-63,14,7,energy); light(34,-53,14,2,energy);
  for (let x = 57; x < muzzle - 17; x += 6) rect(ctx,x,-63,3,18,'#0a1d30',1);
  rect(ctx,49,-73,muzzle-55,4,'#a3bdcc',1);
  rect(ctx,53,-43,muzzle-59,3,'#456277',1);
  plate(gun, [[muzzle-15,-68],[muzzle,-64],[muzzle,-44],[muzzle-15,-40],[muzzle-19,-48],[muzzle-19,-61]]);
  rect(ctx,muzzle-5,CANNON_Y-8,5,16,'#081827',1);
  light(muzzle-4,CANNON_Y-6,4,12,energy);
  if (w.weapon >= 4) light(muzzle-7,CANNON_Y-17,6,5,energy);
  if (w.weapon >= 5) light(muzzle-7,CANNON_Y+12,6,5,energy);
  if (w.muzzleFlash > 0) {
    ctx.save(); ctx.globalAlpha *= Math.min(1, w.muzzleFlash / .035); ctx.shadowColor = energy; ctx.shadowBlur = 21;
    ctx.fillStyle = energy; ctx.beginPath(); ctx.moveTo(muzzle-3,CANNON_Y-7); ctx.lineTo(muzzle+12,CANNON_Y-13);
    ctx.lineTo(muzzle+25,CANNON_Y); ctx.lineTo(muzzle+12,CANNON_Y+13); ctx.lineTo(muzzle-3,CANNON_Y+7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(muzzle+6,CANNON_Y,8,4,0,0,Math.PI*2); ctx.fill(); ctx.restore();
  }
  ctx.restore();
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
  const sky=ctx.createLinearGradient(0,0,0,w.height);
  sky.addColorStop(0,theme.sky);sky.addColorStop(.77,theme.horizon);sky.addColorStop(1,'#081121');
  ctx.fillStyle=sky;ctx.fillRect(0,0,w.width,w.height);
  // Ambient stars, sun/moon, and themed distant landscapes.
  ctx.fillStyle='#dceeff';
  for(let i=0;i<Math.ceil(65*w.width/960);i++){
    const x=seeded(i)*w.width,y=seeded(i+90)*245;
    ctx.globalAlpha=.13+seeded(i+200)*.4;ctx.fillRect(x,y,1+(i%3===0?1:0),2);
  }
  ctx.globalAlpha=1;
  ctx.shadowColor=theme.light;ctx.shadowBlur=22;ctx.fillStyle=theme.light;
  ctx.beginPath();ctx.arc(w.width*(.76+seeded(220)*.115),80+seeded(222)*45,37+seeded(224)*20,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
  if(theme.style==='mountain' || theme.style==='desert'){
    for(let i=0;i<Math.ceil(w.width/200)+2;i++){
      const x=i*200-50,h=110+seeded(i+300)*160;
      ctx.fillStyle=theme.tower;ctx.globalAlpha=.55;ctx.beginPath();ctx.moveTo(x-100,w.ground);ctx.lineTo(x+65,w.ground-h);ctx.lineTo(x+200,w.ground);ctx.closePath();ctx.fill();
      if(theme.style==='mountain'){ctx.fillStyle='#d0e8f4';ctx.beginPath();ctx.moveTo(x+20,w.ground-h*.72);ctx.lineTo(x+65,w.ground-h);ctx.lineTo(x+110,w.ground-h*.65);ctx.closePath();ctx.fill();}
    }
    ctx.globalAlpha=1;
  }
  if(theme.style==='harbor'){
    ctx.fillStyle='#103649';ctx.fillRect(0,w.ground-55,w.width,55);
    ctx.strokeStyle=theme.light;ctx.globalAlpha=.32;
    for(let i=0;i<8;i++){ctx.beginPath();ctx.moveTo(0,w.ground-50+i*6);ctx.lineTo(w.width,w.ground-50+i*6);ctx.stroke();}
    ctx.globalAlpha=1;
  }
  // Distant silhouettes, mildly parallax-shifted as the hero walks.
  for(let i=0;i<Math.ceil(w.width/65)+3;i++){
    const x=i*65-22-w.x*.018, h=52+seeded(i+430)*135;
    ctx.globalAlpha=.48;rect(ctx,x,w.ground-h,49,h,theme.tower,2);
  }
  ctx.globalAlpha=1;
  const shift=w.x*.035;
  for(let i=0;i<Math.ceil(w.width/74)+3;i++){
    const x=i*74-18-shift, bw=49+seeded(i+500)*20;
    const h=(theme.style==='desert'?50:82)+seeded(i+650)*(theme.style==='spires'?242:155);
    rect(ctx,x,w.ground-h,bw,h,theme.tower,theme.style==='domes'?8:2);
    if(theme.style==='spires' || (theme.style==='towers' && i%3===0)){
      ctx.fillStyle=theme.tower;ctx.beginPath();ctx.moveTo(x,w.ground-h);ctx.lineTo(x+bw*.5,w.ground-h-30);ctx.lineTo(x+bw,w.ground-h);ctx.closePath();ctx.fill();
      rect(ctx,x+bw*.5-2,w.ground-h-44,4,20,theme.light);
    } else if(theme.style==='domes'){
      ctx.fillStyle=theme.tower;ctx.beginPath();ctx.arc(x+bw/2,w.ground-h+1,bw/2,Math.PI,Math.PI*2);ctx.fill();
      ctx.strokeStyle=theme.light;ctx.lineWidth=2;ctx.beginPath();ctx.arc(x+bw/2,w.ground-h+1,bw/2,Math.PI,Math.PI*2);ctx.stroke();
    } else if(theme.style==='factory' && i%2===0){
      rect(ctx,x+8,w.ground-h-48,12,48,theme.tower,2);rect(ctx,x+6,w.ground-h-49,16,7,'#394a5c',1);
    } else if(theme.style==='bridges' && i>0 && i%2===1){
      rect(ctx,x-27,w.ground-75,31,9,theme.tower,2);rect(ctx,x-27,w.ground-75,31,2,theme.light);
    }
    for(let j=0;j<Math.floor(h/22)-1;j++)for(let k=0;k<3;k++){
      if(seeded(i*70+j*3+k+900)>.35){
        ctx.globalAlpha=.22+seeded(i*80+j*4+k+1400)*.62;
        rect(ctx,x+8+k*(bw-16)/3,w.ground-h+13+j*22,5,8,theme.light,1);
      }
    }
    ctx.globalAlpha=1;
  }
  rect(ctx,0,w.ground,w.width,w.height-w.ground,'#0b1628');
  rect(ctx,0,w.ground,w.width,5,theme.light);
  for(let i=0;i<w.width;i+=96){rect(ctx,i,w.ground+23,65,5,'#25415e');rect(ctx,i+20,w.ground+72,52,3,'#182e48');}
  // Right-hand exit gate stays locked until the dragon has been defeated.
  const gateColor=w.cityCleared?'#67f5ab':'#e87872';
  rect(ctx,w.width-70,w.ground-105,10,105,'#263d52',2);rect(ctx,w.width-15,w.ground-105,10,105,'#263d52',2);
  rect(ctx,w.width-70,w.ground-110,65,8,gateColor,3);
  ctx.strokeStyle=gateColor;ctx.lineWidth=3;
  if(w.cityCleared){ctx.beginPath();ctx.moveTo(w.width-56,w.ground-53);ctx.lineTo(w.width-28,w.ground-53);ctx.lineTo(w.width-39,w.ground-65);ctx.moveTo(w.width-28,w.ground-53);ctx.lineTo(w.width-39,w.ground-41);ctx.stroke();}
  else { for(let i=1;i<5;i++)rect(ctx,w.width-69+i*11,w.ground-95,3,95,'#6f3e49',1); }
  ctx.fillStyle=gateColor;ctx.font='bold 11px sans-serif';ctx.textAlign='center';ctx.fillText(w.cityCleared?'EXIT OPEN':'LOCKED',w.width-37,w.ground-120);
  drawHero(ctx, w, controls);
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
      const y=((3.2-w.delay)*(105+i%9*20)+i*71)%(w.height+20)-16;
      ctx.save(); ctx.translate(i*137%w.width+12*Math.sin(i+w.time*4),y);
      ctx.rotate(i+w.time*6);
      ctx.fillStyle=['#ff5076','#60e7ff','#ffc442','#80ffb3'][i%4];
      ctx.fillRect(-4,-8,8,16); ctx.restore();
    }
    const top = Math.max(130, w.height * .28 - 55);
    rect(ctx,w.width/2-336,top,672,204,'#06142bf5',20);
    ctx.textAlign='center'; ctx.font='900 41px sans-serif'; ctx.fillStyle='#ffdc72';
    ctx.fillText('BRAVO, HERO!',w.width/2,top+57);
    ctx.font='bold 30px sans-serif'; ctx.fillStyle='#ff8297';
    ctx.fillText('+20 RED LASER BALLS',w.width/2,top+108);
    ctx.fillStyle='#b0f9ec'; ctx.font='bold 27px sans-serif';
    ctx.fillText('Surprise gift · '+w.gift,w.width/2,top+160);
    ctx.restore();
  } else if (w.cityCleared || w.delay > 0) {
    const top = Math.max(130, w.height * .22);
    rect(ctx,w.width/2-255,top,510,74,'#061320df',12);
    ctx.fillStyle=w.cityCleared?'#83ffc0':'#fff';ctx.font='bold 24px sans-serif';ctx.textAlign='center';
    ctx.fillText(w.cityCleared?'CITY CLEARED!':cityName(w.city),w.width/2,top+30);
    ctx.fillStyle='#d1e5fa';ctx.font='15px sans-serif';
    ctx.fillText(w.cityCleared?'Walk right to '+cityName(w.city+1)+' →':'Defend the city from incoming robots',w.width/2,top+54);
  }
}
function getBest() { try { return Number(localStorage.getItem('grk-robot-defender-best')) || 0; } catch { return 0; } }
export default function RobotDefender({ onClose }: { onClose: () => void }) {
  const gameWindow = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const footer = useRef<HTMLDivElement>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [fullscreenNotice, setFullscreenNotice] = useState('');
  useEffect(() => {
    const sync = () => { setFullscreen(document.fullscreenElement === gameWindow.current); setFullscreenNotice(''); };
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.addEventListener('fullscreenchange', sync);
    return () => { document.documentElement.style.overflow = previous; document.removeEventListener('fullscreenchange', sync); };
  }, []);
  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement === gameWindow.current) await document.exitFullscreen();
      else if (gameWindow.current?.requestFullscreen) await gameWindow.current.requestFullscreen();
      else setFullscreenNotice('Browser fullscreen unavailable — the game already fills this window.');
    } catch {
      setFullscreenNotice('Browser fullscreen unavailable — the game already fills this window.');
    }
  }
  function closeGame() {
    if (document.fullscreenElement === gameWindow.current) void document.exitFullscreen().catch(() => {});
    onClose();
  }
  const [initialWorld] = useState(fresh);
  const world = useRef(initialWorld);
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
    const previous = world.current;
    const next = { ...fresh(), redLasers: modeRef.current === "ready" ? readBalance() : previous.redLasers };
    // Continue the shuffled message sequence when restarting a mission.
    next.quote = previous.quote; next.quoteDeck = [...previous.quoteDeck]; next.quoteTimer = previous.quoteTimer;
    resizeArena(next, previous.width, previous.height, previous.ground);
    world.current = next; setHud({ ...next }); changeMode('playing');
    if (!muteRef.current) { try { audio.current ??= new AudioContext(); void audio.current.resume().catch(() => {}); } catch { /* Audio unavailable. */ } }
  }
  function toggleSound() {
    muteRef.current = !muteRef.current; setMuted(muteRef.current);
    if (muteRef.current) void audio.current?.suspend().catch(() => {});
    if (!muteRef.current && modeRef.current === 'playing') { try { audio.current ??= new AudioContext(); void audio.current.resume().catch(() => {}); } catch { /* Audio unavailable. */ } }
  }
  useEffect(() => {
    const surface = canvas.current;
    const ctx = surface?.getContext('2d'); if (!surface || !ctx) return;
    // The canvas occupies the entire viewport; each axis of the world expands
    // as needed so the hero, enemies and projectiles are never stretched.
    const resize = () => {
      const bounds = surface.getBoundingClientRect();
      if (bounds.width <= 0 || bounds.height <= 0) return;
      const geometry = arenaGeometry(bounds.width, bounds.height, footer.current?.getBoundingClientRect().height ?? 0);
      resizeArena(world.current, geometry.width, geometry.height, geometry.ground);
      const dpr = Math.min(window.devicePixelRatio || 1, 2, 3840 / bounds.width, 2160 / bounds.height);
      const width = Math.max(1, Math.round(bounds.width * dpr)), height = Math.max(1, Math.round(bounds.height * dpr));
      if (surface.width !== width || surface.height !== height) { surface.width = width; surface.height = height; }
      ctx.setTransform(surface.width / geometry.width, 0, 0, surface.height / geometry.height, 0, 0);
    };
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    observer?.observe(surface);
    if (footer.current) observer?.observe(footer.current);
    window.addEventListener('resize', resize);
    resize();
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
      if (modeRef.current === 'playing' && e.code === 'KeyF') {
        e.preventDefault();
        if (!e.repeat) { toggleFlight(world.current); setHud({ ...world.current }); }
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
    return () => { observer?.disconnect(); window.removeEventListener('resize', resize); cancelAnimationFrame(frame); window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); window.removeEventListener('blur', pause); document.removeEventListener('visibilitychange', visibility); void audio.current?.close().catch(() => {}); audio.current = null; };
  }, []);
  function control(e: PointerEvent<HTMLButtonElement>, name: Control) { if (name === 'flight') return; e.preventDefault(); if (modeRef.current !== 'playing') return; e.currentTarget.setPointerCapture(e.pointerId); held.current.add(name); if (name === 'bomb') world.current.bombRequested = true; if (name === 'fire') world.current.fireRequested = true; }
  return createPortal(
    <div ref={gameWindow} role="dialog" aria-modal="true" aria-label="GRK Robot Defender" className="fixed inset-0 z-[10000] h-dvh w-screen overflow-hidden bg-[#050b18] text-white">
      <canvas ref={canvas} width={W} height={H} className="absolute inset-0 block h-full w-full" aria-label="Endless city adventure with armored Aegis Ranger, robots and fire dragons"/>
      <div className="absolute inset-x-0 top-0 z-20 flex flex-col gap-1 bg-gradient-to-b from-[#050b18]/95 via-[#050b18]/75 to-transparent p-2 sm:gap-2 sm:p-3">
        <header className="flex shrink-0 items-center justify-between gap-2">
          <div className="min-w-0"><h2 className="truncate text-base font-black sm:text-xl">Robot Defender</h2><p className="truncate text-xs font-bold text-cyan-200">{cityName(hud.city)}</p></div>
          <div className="flex shrink-0 gap-1 sm:gap-2">
            <button type="button" aria-label={fullscreen ? 'Exit full screen' : 'Enter full screen'} title={fullscreen ? 'Exit full screen' : 'Full screen'} aria-pressed={fullscreen} onClick={() => void toggleFullscreen()} className="rounded-lg border border-cyan-400/40 bg-cyan-400/10 p-2 text-cyan-200 hover:bg-cyan-400/20">{fullscreen ? <Minimize size={20}/> : <Maximize size={20}/>}</button>
            <button type="button" aria-label={muted ? 'Unmute' : 'Mute'} onClick={toggleSound} className="rounded-lg border border-white/15 p-2 hover:bg-white/10">{muted ? <VolumeX size={20}/> : <Volume2 size={20}/>}</button>
            <button type="button" aria-label={mode === 'playing' ? 'Pause' : 'Resume'} disabled={mode !== 'playing' && mode !== 'paused'} onClick={() => changeMode(mode === 'playing' ? 'paused' : 'playing')} className="rounded-lg border border-white/15 p-2 disabled:opacity-30">{mode === 'playing' ? <Pause size={20}/> : <Play size={20}/>}</button>
            <button type="button" aria-label="Back to games" onClick={closeGame} className="rounded-lg border border-white/15 p-2 hover:bg-white/10"><X size={20}/></button>
          </div>
        </header>
        <div className="grid shrink-0 grid-cols-3 gap-x-2 gap-y-1 rounded-md bg-[#071225]/80 px-2 py-1 text-[10px] sm:grid-cols-7 sm:text-xs">
          <div><span className="text-slate-400">DRAGONS</span><p className="font-black text-orange-300">{hud.dragons}</p></div>
          <div><span className="text-slate-400">SCORE</span><p className="font-black">{hud.score}</p></div>
          <div><span className="text-slate-400">BEST</span><p className="font-black text-amber-300">{best}</p></div>
          <div><span className="text-slate-400">ROBOTS</span><p className="font-black">{hud.killed}</p></div>
          <div><span className="text-slate-400">HEALTH {Math.ceil(hud.health)}%</span><div className="mt-1 h-2 rounded bg-white/10"><div className="h-full rounded bg-emerald-400" style={{ width: hud.health + '%' }}/></div></div>
          <div><span className="text-slate-400">SHIELD</span><p className="font-black text-cyan-300">∞ Unlimited</p></div>
          <div className="col-span-3 sm:col-span-1"><span className="text-rose-300">RED LASER BALLS</span><p className="font-black text-rose-100">× {mode==='ready'?readBalance():hud.redLasers}</p></div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-x-2 text-[10px] sm:text-xs">
          <p className={hud.cityCleared ? 'font-semibold text-emerald-300' : 'text-slate-400'}>{hud.cityCleared && hud.delay > 0 ? 'City cleared!' : hud.cityCleared ? 'Exit open — walk right → ' + cityName(hud.city+1) : 'Defeat the robots and dragon to unlock the exit'}</p>
          <span role="status" className="text-amber-200">{fullscreenNotice || (hud.cityCleared ? '+20 red laser balls · Gift — '+hud.gift : 'Red bonus balls fire automatically · F: fly / land')}</span>
        </div>
      </div>
          {mode !== 'playing' && <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-[#050d20]/65 px-3 text-center sm:gap-3">
            <p className="text-xs font-bold tracking-[.2em] text-cyan-300">{mode === 'paused' ? 'GAME PAUSED' : mode === 'lost' ? 'MISSION ENDED' : 'DEFEND THE CITY'}</p>
            <h3 className="text-xl font-black sm:text-4xl [@media(max-height:450px)]:text-xl">{mode === 'ready' ? 'Robot Defender' : mode === 'lost' ? 'Try again!' : 'Take a break'}</h3>
            <p className="max-w-md text-xs text-slate-300 sm:text-base">{mode === 'ready' ? 'Pilot Aegis Ranger’s powered armor, heavy cannon and Skywing hover drone. Press F to take flight and fight airborne enemies.' : mode === 'paused' ? 'Your progress is safe.' : 'Final score: ' + hud.score}</p>
            <button type="button" onClick={mode === 'paused' ? () => changeMode('playing') : start} className="rounded-lg bg-cyan-300 px-6 py-2 font-black text-[#071425] shadow-lg hover:bg-white">{mode === 'ready' ? 'Start mission' : mode === 'paused' ? 'Resume' : 'Play again'}</button>
          </div>}
      <div ref={footer} className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#050b18]/95 to-transparent p-2 sm:p-3">
        <div className="mx-auto mb-1 flex min-h-[44px] max-w-3xl items-center justify-center rounded-lg border border-amber-300/30 bg-[#071225]/90 px-3 py-1 text-center text-xs font-semibold text-amber-100 sm:min-h-9 sm:text-sm">
          “{hud.quote}”
        </div>
        <div className="grid shrink-0 grid-cols-4 gap-1 select-none sm:grid-cols-8 sm:gap-2">
          {([{ name: 'left', label: 'Left', Icon: ArrowLeft }, { name: 'right', label: 'Right', Icon: ArrowRight }, { name: 'jump', label: hud.flying ? 'Ascend' : 'Jump', Icon: ArrowUp }, { name: 'descend', label: 'Descend', Icon: ArrowDown }, { name: 'flight', label: hud.flying ? 'Land' : 'Fly', Icon: Rocket }, { name: 'shield', label: 'Shield', Icon: Shield }, { name: 'fire', label: 'Laser balls', Icon: Crosshair }, { name: 'bomb', label: 'Bomb', Icon: Bomb }] as const).map(({ name, label, Icon }) =>
            <button key={name} type="button" aria-label={label} aria-pressed={name === 'flight' ? hud.flying : undefined} disabled={name === 'descend' && !hud.flying} onClick={name === 'flight' ? () => { if (modeRef.current === 'playing') { toggleFlight(world.current); setHud({ ...world.current }); } } : undefined} onPointerDown={e => control(e, name)} onPointerUp={() => held.current.delete(name)} onPointerCancel={() => held.current.delete(name)} onLostPointerCapture={() => held.current.delete(name)} className={'flex min-h-10 touch-none flex-wrap items-center justify-center gap-1 rounded-lg border p-1 text-xs font-bold active:scale-95 disabled:opacity-40 sm:min-h-11 sm:p-2 sm:text-sm ' + (name === 'fire' ? 'border-cyan-300 bg-cyan-300 text-slate-950' : name === 'bomb' ? 'border-amber-400 bg-amber-300 text-slate-950' : name === 'flight' ? (hud.flying ? 'border-violet-300 bg-violet-300 text-slate-950' : 'border-violet-400 bg-[#30264e] text-violet-200') : 'border-white/15 bg-[#172b45] text-white')}>
              <Icon size={20}/>{name === 'bomb' ? 'Bomb ∞' : name === 'shield' ? 'Shield ∞' : label}
              {name === 'bomb' && <span className="text-[10px] font-semibold">{hud.bombCooldown > 0 ? hud.bombCooldown.toFixed(1) + 's' : 'Ready'}</span>}
            </button>)}
        </div>
        <p className="shrink-0 text-center text-[10px] text-slate-400 sm:text-xs [@media(max-height:500px)]:hidden">A/D or ←/→ move · F fly/land · W/↑ jump or ascend · S/↓ descend · Space laser balls · B bomb · Shift shield · P pause · Blaster: {weaponNames[hud.weapon - 1]} · Collect the dragon's red orbs to upgrade your gun</p>
      </div>
    </div>,
    document.body
  );
}
