// 生き物の出現・移動・タップ判定
// - normal: 水平移動 (swimPattern:"burst" の場合は ためて 一気に泳ぐ)
// - peek:   隠れ家(岩穴/砂地)から頭を出し入れ、帰るときは巣穴に吸い込まれる
// - slide:  画面端から入ってきて ひっくり返って 来た側へ帰る
// 当たり判定は div 全体(3歳児の指に合わせ見た目より大きめ)

import { CREATURES_BY_BEHAVIOR } from "../data/creatures.js";
import { getHideouts, claimHideout, releaseHideout } from "./decor.js";
import { playDamageFx, playRareOmen } from "./feedback.js";
import { playDamage, playRareChime } from "./audio.js";

// レア個体の出現予兆を一回だけ鳴らす(スポーン地点の画面内寄り)
function announceRare(creature, playAreaEl, x, y) {
  if (creature.rarity !== "rare") return;
  const rect = playAreaEl.getBoundingClientRect();
  const px = Math.max(20, Math.min(rect.width - 20, x)) + rect.left;
  const py = Math.max(20, Math.min(rect.height - 20, y)) + rect.top;
  playRareOmen(px, py);
  playRareChime();
}

const MAX_NORMAL = 5;
const NORMAL_SPAWN_INTERVAL = 1500;
const PEEK_GAP_MIN = 2200;
const PEEK_GAP_MAX = 5500;
const SLIDE_GAP_MIN = 4200;
const SLIDE_GAP_MAX = 8000;

let playArea = null;
let critters = [];
let spawnTimer = null;
let rafId = null;
let lastTime = 0;
let onCapture = null;
let peekTimers = [];
let slideTimers = [];

function rand(min, max) {
  return Math.random() * (max - min) + min;
}

// 出現重み: rarity "rare" は 1、"common" は 3(デフォルト)。
// creature.weight が明示されていればそれを優先(タコ/イカ等の人気者を多めに出すのに使う)。
function creatureWeight(c) {
  if (typeof c.weight === "number") return c.weight;
  return c.rarity === "rare" ? 1 : 3;
}
function weightedPick(pool) {
  if (pool.length === 0) return null;
  let total = 0;
  for (const c of pool) total += creatureWeight(c);
  let r = Math.random() * total;
  for (const c of pool) {
    r -= creatureWeight(c);
    if (r < 0) return c;
  }
  return pool[pool.length - 1];
}

function pickNormalCreature() {
  return weightedPick(CREATURES_BY_BEHAVIOR.normal);
}

// ---- 生き物 DOM ----

function createCritterEl(creature, baseSize, dir) {
  const el = document.createElement("div");
  el.className = "critter" + (creature.rarity === "rare" ? " rare" : "");
  const ar = creature.aspectRatio ?? 1;
  const h = baseSize;
  const w = baseSize * ar;
  el.style.width = `${w}px`;
  el.style.height = `${h}px`;
  el.style.touchAction = "none";

  const inner = document.createElement("div");
  inner.className = "critter-inner";
  // 体全体に「しっぽ/触手/口パク」の動きを載せるためのラッパー。
  // CSSアニメーションで微細な回転+拡縮を同時にかける。
  const wiggle = document.createElement("div");
  wiggle.className = "body-wiggle";
  // 各個体ごとにアニメ位相を散らす(全部が同期しないように)
  wiggle.style.animationDelay = `${(Math.random() * -1.4).toFixed(2)}s`;
  if (creature.svgUrl) {
    const img = document.createElement("img");
    img.src = creature.svgUrl;
    img.alt = creature.name;
    img.draggable = false;
    wiggle.appendChild(img);
  } else {
    wiggle.innerHTML = creature.svg;
  }
  // SVGが縦長で横向きにしたい場合、コンテンツ自体を回転(サイズは w/h を入れ替えて中央配置)
  if (creature.rotateSvg) {
    const content = wiggle.querySelector("img") || wiggle.querySelector("svg");
    if (content) {
      content.style.position = "absolute";
      content.style.width = `${h}px`;
      content.style.height = `${w}px`;
      content.style.left = `${(w - h) / 2}px`;
      content.style.top = `${(h - w) / 2}px`;
      content.style.transform = `rotate(${creature.rotateSvg}deg)`;
      content.style.transformOrigin = "center center";
    }
    wiggle.classList.add("rotated");
  }
  inner.appendChild(wiggle);
  // SVGは自然な左向き(頭が低いx)で描く。右へ動くときに反転。
  inner.style.transform = dir > 0 ? "scaleX(-1)" : "";
  el.appendChild(inner);

  el.dataset.w = String(w);
  el.dataset.h = String(h);
  el.dataset.dir = String(dir);
  return el;
}

function attachCaptureHandler(el, c) {
  c.hpMax = c.creature.hp ?? 1;
  c.hpRemaining = c.hpMax;
  const handler = (e) => {
    e.preventDefault();
    e.stopPropagation();
    c.hpRemaining -= 1;
    if (c.hpRemaining > 0) {
      // ダメージ: 捕まらない。揺らして光らせる。
      playDamage();
      playDamageFx({ x: e.clientX, y: e.clientY, critterEl: el, hpLeft: c.hpRemaining });
      return;
    }
    el.removeEventListener("pointerdown", handler);
    c.captured = true;
    if (c.hideout) releaseHideout(c.hideout);
    if (onCapture) onCapture(c, e.clientX, e.clientY);
  };
  el.addEventListener("pointerdown", handler);
}

// ---- normal: 左右を泳ぐ ----

function spawnNormal() {
  if (!playArea) return;
  const normalCount = critters.filter((c) => !c.peek && !c.slide).length;
  if (normalCount >= MAX_NORMAL) return;

  const creature = pickNormalCreature();
  const rect = playArea.getBoundingClientRect();
  const areaScale = Math.min(1.8, Math.max(0.65, rect.height / 720));
  const sizeScale = creature.sizeScale ?? 1;
  const baseH = Math.round(rand(92, 128) * areaScale * sizeScale);
  const dir = Math.random() < 0.5 ? 1 : -1;
  const el = createCritterEl(creature, baseH, dir);
  const w = parseFloat(el.dataset.w);
  const h = parseFloat(el.dataset.h);

  let baseY;
  if (creature.floorHugger) {
    // 砂の上を歩く: sand-front CSS(clamp(44px,8vh,72px))に合わせた砂面のYを推定。
    // 砂のやや奥(上に少し持ち上げた位置)に着地させると、足だけ砂にかかる見た目になる。
    const sandFrontH = Math.min(72, Math.max(44, rect.height * 0.08));
    const sandTop = rect.height - sandFrontH;
    baseY = sandTop - h * 0.92;
  } else {
    const yMin = 40;
    const yMax = rect.height - h - 70;
    baseY = rand(yMin, Math.max(yMin + 1, yMax));
  }
  const x = dir > 0 ? -w : rect.width + w;
  const speed = (creature.speed ?? 80) * rand(0.85, 1.15);
  const vx = speed * dir;

  el.style.left = `${x}px`;
  el.style.top = `${baseY}px`;
  playArea.appendChild(el);

  const c = {
    el,
    creature,
    peek: false,
    slide: false,
    x,
    y: baseY,
    baseY,
    baseX: null,
    vx,
    dir,
    w,
    h,
    bobPhase: Math.random() * Math.PI * 2,
    bobAmp: creature.bobAmp ?? 10,
    bobSpeed: creature.bobSpeed ?? 2,
    hopping: creature.hopping ?? false,
    swimPattern: creature.swimPattern ?? "steady",
    burstCycleMs: creature.burstCycleMs ?? 2000,
    // burst は「ためる相」でスポーンすると画面端から動かず見えないので、
    // ダッシュ開始点(0.25)から少し進んだあたりで始める。
    burstPhaseMs: creature.swimPattern === "burst"
      ? 0.28 * (creature.burstCycleMs ?? 2000)
      : Math.random() * (creature.burstCycleMs ?? 2000),
  };

  attachCaptureHandler(el, c);
  critters.push(c);

  // レア出現予兆: 画面に入ってくる側の端でキラッ
  if (creature.rarity === "rare") {
    const entryX = dir > 0 ? 16 : rect.width - 16;
    announceRare(creature, playArea, entryX, baseY + h / 2);
  }
}

// ためて泳ぐ: 停止→ダッシュ→グライドを繰り返す速度倍率
function burstSpeedMult(p) {
  // p: 0..1 のサイクル進行度
  if (p < 0.25) return 0.08;              // ためる
  if (p < 0.4) {                           // 加速
    const k = (p - 0.25) / 0.15;
    return 0.08 + k * 2.9;                 // 0.08 → 3.0
  }
  const k = (p - 0.4) / 0.6;               // グライド
  return 3.0 * (1 - k) + 0.3 * k;          // 3.0 → 0.3
}

// ---- peek: 隠れ家から頭出し ----

function spawnPeekAt(hideout) {
  if (!playArea) return;
  const pool = CREATURES_BY_BEHAVIOR.peek.filter((c) => c.hideoutType === hideout.type);
  if (pool.length === 0) return;
  const creature = pool[Math.floor(Math.random() * pool.length)];

  claimHideout(hideout);

  const rect = playArea.getBoundingClientRect();
  const areaScale = Math.min(1.6, Math.max(0.7, rect.height / 720));
  const sizeScale = creature.sizeScale ?? 1;
  const baseH = Math.round((hideout.type === "rock" ? 110 : 150) * areaScale * sizeScale);
  // 画面中央を見る向きに。左半分にいる子は右(dir=1,反転)、右半分の子は左(dir=-1,自然)
  const facingDir = hideout.x < rect.width / 2 ? 1 : -1;
  const el = createCritterEl(creature, baseH, facingDir);
  const w = parseFloat(el.dataset.w);
  const h = parseFloat(el.dataset.h);

  const baseX = hideout.x - w / 2;
  const hiddenY = hideout.y;
  const baseY = hiddenY - creature.popDistance;

  el.style.left = `${baseX}px`;
  el.style.top = `${hiddenY}px`;
  el.style.zIndex = hideout.type === "sand" ? "8" : "11";
  // 変形原点を巣穴中心に: 帰る時に吸い込まれるように見せる
  el.style.transformOrigin = `50% 100%`;
  playArea.appendChild(el);

  const now = performance.now();
  const c = {
    el,
    creature,
    peek: true,
    slide: false,
    hideout,
    x: baseX,
    y: hiddenY,
    baseX,
    baseY,
    w,
    h,
    t0: now,
    emergeMs: creature.emergeMs ?? 500,
    stayMs: creature.stayMs ?? 1800,
    hideMs: creature.hideMs ?? 500,
    popDistance: creature.popDistance ?? 60,
    hiddenY,
    wigglePhase: Math.random() * Math.PI * 2,
    captured: false,
  };

  attachCaptureHandler(el, c);
  critters.push(c);

  if (creature.rarity === "rare") {
    announceRare(creature, playArea, hideout.x, hiddenY - 10);
  }
}

function schedulePeek(hideout) {
  const delay = rand(PEEK_GAP_MIN, PEEK_GAP_MAX);
  const id = setTimeout(() => {
    if (!playArea) return;
    if (!hideout.busy) spawnPeekAt(hideout);
    schedulePeek(hideout);
  }, delay);
  peekTimers.push(id);
}

// ---- slide: 画面端から入ってきて くるん と 回転して 帰る ----

function spawnSlide() {
  if (!playArea) return;
  const pool = CREATURES_BY_BEHAVIOR.slide;
  if (pool.length === 0) return;
  const creature = pool[Math.floor(Math.random() * pool.length)];

  const rect = playArea.getBoundingClientRect();
  const areaScale = Math.min(1.6, Math.max(0.7, rect.height / 720));
  const sizeScale = creature.sizeScale ?? 1;
  const baseH = Math.round(170 * areaScale * sizeScale);
  // enterDir=1: 左から入る(右向き motion), enterDir=-1: 右から入る
  const enterDir = Math.random() < 0.5 ? 1 : -1;
  const el = createCritterEl(creature, baseH, enterDir);
  const w = parseFloat(el.dataset.w);
  const h = parseFloat(el.dataset.h);

  const yMin = 80;
  const yMax = rect.height - h - 140;
  const y = rand(yMin, Math.max(yMin + 1, yMax));

  // 画面中央より少し手前で止まる
  const targetX = enterDir > 0
    ? rect.width * 0.35 - w / 2
    : rect.width * 0.65 - w / 2;
  const startX = enterDir > 0 ? -w - 10 : rect.width + 10;

  el.style.left = `${startX}px`;
  el.style.top = `${y}px`;
  el.style.zIndex = "9";
  playArea.appendChild(el);

  const c = {
    el,
    creature,
    peek: false,
    slide: true,
    enterDir,
    startX,
    targetX,
    y,
    w,
    h,
    t0: performance.now(),
    slideInMs: creature.slideInMs ?? 1000,
    flipMs: creature.flipMs ?? 900,
    slideOutMs: creature.slideOutMs ?? 1000,
    captured: false,
  };

  attachCaptureHandler(el, c);
  critters.push(c);

  if (creature.rarity === "rare") {
    const entryX = enterDir > 0 ? 16 : rect.width - 16;
    announceRare(creature, playArea, entryX, y + h / 2);
  }
}

function scheduleSlide() {
  if (CREATURES_BY_BEHAVIOR.slide.length === 0) return;
  const delay = rand(SLIDE_GAP_MIN, SLIDE_GAP_MAX);
  const id = setTimeout(() => {
    if (!playArea) return;
    spawnSlide();
    scheduleSlide();
  }, delay);
  slideTimers.push(id);
}

// ---- メインループ ----

function loop(t) {
  rafId = requestAnimationFrame(loop);
  if (!lastTime) lastTime = t;
  const dt = (t - lastTime) / 1000;
  lastTime = t;

  if (!playArea) return;
  const rect = playArea.getBoundingClientRect();

  for (let i = critters.length - 1; i >= 0; i--) {
    const c = critters[i];

    if (c.slide) {
      // slide: 画面端→中央付近→くるん→同じ側へ帰る
      const age = t - c.t0;
      const total = c.slideInMs + c.flipMs + c.slideOutMs;
      let x, rot = 0;
      if (age < c.slideInMs) {
        const k = age / c.slideInMs;
        const ek = 1 - (1 - k) * (1 - k);
        x = c.startX + (c.targetX - c.startX) * ek;
      } else if (age < c.slideInMs + c.flipMs) {
        const k = (age - c.slideInMs) / c.flipMs;
        x = c.targetX;
        rot = k * 360;
      } else if (age < total) {
        const k = (age - c.slideInMs - c.flipMs) / c.slideOutMs;
        const ek = k * k;
        x = c.targetX + (c.startX - c.targetX) * ek;
      } else {
        c.el.remove();
        critters.splice(i, 1);
        continue;
      }
      c.el.style.left = `${x}px`;
      c.el.style.top = `${c.y}px`;
      const inner = c.el.firstElementChild;
      if (inner) {
        const facing = c.enterDir > 0 ? "scaleX(-1)" : "";
        inner.style.transform = `${facing} rotate(${rot}deg)`;
      }
      continue;
    }

    if (c.peek) {
      // 出現→滞在→帰る(巣穴に吸い込まれる)
      const age = t - c.t0;
      const total = c.emergeMs + c.stayMs + c.hideMs;
      let shown = 0;
      let scale = 1;
      if (age < c.emergeMs) {
        const k = age / c.emergeMs;
        shown = k;
        scale = 0.85 + 0.15 * k;
      } else if (age < c.emergeMs + c.stayMs) {
        shown = 1;
        scale = 1;
        c.wigglePhase += dt * 2.5;
      } else if (age < total) {
        const k = (age - c.emergeMs - c.stayMs) / c.hideMs;
        shown = 1 - k;
        scale = 1 - 0.25 * k; // 帰るときに少し縮んで穴に吸い込まれる
      } else {
        if (!c.captured && c.hideout) releaseHideout(c.hideout);
        c.el.remove();
        critters.splice(i, 1);
        continue;
      }
      const wiggle = shown === 1 ? Math.sin(c.wigglePhase) * 4 : 0;
      const y = c.hiddenY - shown * c.popDistance + wiggle;
      c.el.style.top = `${y}px`;
      c.el.style.left = `${c.baseX}px`;
      c.el.style.transform = `scale(${scale})`;
      continue;
    }

    // 通常移動
    let speedMult = 1;
    if (c.swimPattern === "burst") {
      c.burstPhaseMs = (c.burstPhaseMs + dt * 1000) % c.burstCycleMs;
      speedMult = burstSpeedMult(c.burstPhaseMs / c.burstCycleMs);
    }
    c.x += c.vx * dt * speedMult;
    c.bobPhase += c.bobSpeed * dt;
    const bob = Math.sin(c.bobPhase) * c.bobAmp;
    c.y = c.baseY + (c.hopping ? Math.abs(bob) : bob);

    c.el.style.left = `${c.x}px`;
    c.el.style.top = `${c.y}px`;

    // burst中は少しだけ縦に縮めて推進感
    if (c.swimPattern === "burst") {
      const inner = c.el.firstElementChild;
      if (inner) {
        const facing = c.dir > 0 ? "scaleX(-1)" : "";
        const squish = speedMult > 1.5 ? 0.92 : 1;
        const elong = speedMult > 1.5 ? 1.08 : 1;
        inner.style.transform = `${facing} scale(${elong}, ${squish})`;
      }
    }

    const outLeft = c.vx < 0 && c.x + c.w < -20;
    const outRight = c.vx > 0 && c.x > rect.width + 20;
    if (outLeft || outRight) {
      c.el.remove();
      critters.splice(i, 1);
    }
  }
}

// ---- API ----

export function startCritters(el, captureCallback) {
  playArea = el;
  onCapture = captureCallback;
  critters = [];
  lastTime = 0;

  for (let i = 0; i < 3; i++) setTimeout(spawnNormal, i * 250);
  spawnTimer = setInterval(spawnNormal, NORMAL_SPAWN_INTERVAL);

  for (const h of getHideouts()) {
    schedulePeek(h);
  }

  scheduleSlide();

  rafId = requestAnimationFrame(loop);
}

export function stopCritters() {
  if (spawnTimer) clearInterval(spawnTimer);
  spawnTimer = null;
  for (const id of peekTimers) clearTimeout(id);
  peekTimers = [];
  for (const id of slideTimers) clearTimeout(id);
  slideTimers = [];
  if (rafId) cancelAnimationFrame(rafId);
  rafId = null;
  for (const c of critters) c.el.remove();
  critters = [];
  playArea = null;
}

export function detachCritter(critter) {
  const idx = critters.indexOf(critter);
  if (idx >= 0) critters.splice(idx, 1);
}
