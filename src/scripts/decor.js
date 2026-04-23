// 背景装飾と隠れ家(hideout)
// play-area の最下層に砂地・岩・サンゴ・海藻・イソギンチャクを配置する。
// hideout は peek挙動の生き物(うつぼ・ちんあなご)が出てくる固定スポット。
// レスポンシブ: rect.height に応じてスケーリング(狭い=小、広い=大)

let hideouts = [];

// 装飾SVG(色多めでフラット)
const ROCK_SVG = (cx, cy) => `
<svg viewBox="0 0 160 120" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
  <g stroke="#3a2418" stroke-width="2" stroke-linejoin="round" fill-rule="evenodd">
    <path d="M10 118 Q5 90 20 70 Q28 54 46 50 Q60 30 82 32 Q105 28 120 50 Q140 56 150 80 Q158 100 152 118 Z"
      fill="#6a5a4a"/>
    <path d="M30 80 Q45 60 65 58 Q50 70 38 86 Z" fill="#8a7a68" stroke="none"/>
    <ellipse cx="${cx}" cy="${cy}" rx="18" ry="12" fill="#1a0f08" stroke="none"/>
    <ellipse cx="${cx}" cy="${cy + 2}" rx="15" ry="9" fill="#000" stroke="none"/>
    <circle cx="130" cy="70" r="4" fill="#f08060" stroke="#3a2418" stroke-width="1.2"/>
    <circle cx="140" cy="78" r="3" fill="#f08060" stroke="#3a2418" stroke-width="1.2"/>
    <circle cx="25" cy="95" r="3.5" fill="#f0c060" stroke="#3a2418" stroke-width="1.2"/>
  </g>
</svg>`;

const CORAL_SVG = (color) => `
<svg viewBox="0 0 80 120" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
  <g stroke="#3a2418" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" fill="${color}">
    <path d="M40 118 Q30 100 22 80 Q30 70 38 78 Q34 60 28 48 Q38 40 44 54 Q44 36 50 24 Q58 28 54 46 Q62 36 70 42 Q68 54 58 58 Q70 64 66 76 Q56 72 50 82 Q58 88 54 98 Q46 94 44 104 Q48 112 40 118 Z"/>
    <circle cx="36" cy="78" r="2" fill="#fff" opacity="0.6" stroke="none"/>
    <circle cx="50" cy="48" r="2" fill="#fff" opacity="0.6" stroke="none"/>
  </g>
</svg>`;

const SEAWEED_SVG = () => `
<svg viewBox="0 0 40 140" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
  <g stroke="#1a3a18" stroke-width="1.5" stroke-linejoin="round" fill="#2a7a2a">
    <path d="M20 140 Q14 120 18 100 Q24 82 16 64 Q22 46 20 28 Q28 12 22 0 L20 0 Q12 14 18 28 Q12 46 16 64 Q8 82 14 100 Q10 120 14 140 Z"/>
    <path d="M22 30 Q32 22 26 10" fill="none"/>
    <path d="M16 62 Q6 56 10 42" fill="none"/>
    <path d="M20 98 Q30 90 26 80" fill="none"/>
  </g>
</svg>`;

const ANEMONE_SVG = (color) => `
<svg viewBox="0 0 80 120" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
  <g stroke="#3a2418" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">
    <path d="M20 120 Q14 100 22 84 Q36 78 58 84 Q66 100 60 120 Z" fill="#ffa8c4"/>
    <path d="M28 86 Q22 60 18 42 Q24 44 26 66 Z" fill="${color}"/>
    <path d="M36 84 Q32 56 30 30 Q38 34 38 60 Z" fill="${color}"/>
    <path d="M44 84 Q46 56 48 28 Q52 32 48 60 Z" fill="${color}"/>
    <path d="M52 86 Q58 60 62 38 Q64 42 60 66 Z" fill="${color}"/>
    <path d="M40 82 Q42 52 44 24 Q48 28 44 56 Z" fill="${color}"/>
  </g>
</svg>`;

// 砂地(下部帯)
function buildSand() {
  const el = document.createElement("div");
  el.className = "decor-sand";
  el.innerHTML = `
    <svg viewBox="0 0 400 80" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 80 L0 40 Q40 20 80 30 Q120 14 160 28 Q200 16 240 32 Q280 18 320 28 Q360 20 400 34 L400 80 Z"
        fill="#f0d28a" stroke="#c9a45e" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="50" cy="50" r="1.5" fill="#b88a42"/>
      <circle cx="120" cy="56" r="1.5" fill="#b88a42"/>
      <circle cx="200" cy="48" r="1.5" fill="#b88a42"/>
      <circle cx="280" cy="58" r="1.5" fill="#b88a42"/>
      <circle cx="340" cy="50" r="1.5" fill="#b88a42"/>
    </svg>`;
  return el;
}

function buildRock({ leftPercent, scale, holeX, holeY }) {
  const el = document.createElement("div");
  el.className = "decor-rock";
  el.style.left = `${leftPercent}%`;
  el.style.width = `${Math.round(160 * scale)}px`;
  el.style.height = `${Math.round(120 * scale)}px`;
  el.innerHTML = ROCK_SVG(holeX, holeY);
  return el;
}

function buildCoral({ leftPercent, bottom, color, scale = 1 }) {
  const el = document.createElement("div");
  el.className = "decor-coral";
  el.style.left = `${leftPercent}%`;
  el.style.bottom = `${bottom}px`;
  el.style.width = `${Math.round(70 * scale)}px`;
  el.style.height = `${Math.round(110 * scale)}px`;
  el.innerHTML = CORAL_SVG(color);
  return el;
}

function buildSeaweed({ leftPercent, bottom, scale = 1, delay = 0 }) {
  const el = document.createElement("div");
  el.className = "decor-seaweed";
  el.style.left = `${leftPercent}%`;
  el.style.bottom = `${bottom}px`;
  el.style.width = `${Math.round(36 * scale)}px`;
  el.style.height = `${Math.round(130 * scale)}px`;
  el.style.setProperty("--sway-delay", `${delay}s`);
  el.innerHTML = SEAWEED_SVG();
  return el;
}

function buildAnemone({ leftPercent, bottom, color, scale = 1, delay = 0 }) {
  const el = document.createElement("div");
  el.className = "decor-anemone";
  el.style.left = `${leftPercent}%`;
  el.style.bottom = `${bottom}px`;
  el.style.width = `${Math.round(70 * scale)}px`;
  el.style.height = `${Math.round(100 * scale)}px`;
  el.style.setProperty("--sway-delay", `${delay}s`);
  el.innerHTML = ANEMONE_SVG(color);
  return el;
}

export function setupDecor(playArea) {
  clearDecor(playArea);

  const layer = document.createElement("div");
  layer.className = "decor-layer";
  layer.setAttribute("aria-hidden", "true");
  playArea.appendChild(layer);

  // 砂地(奥)
  layer.appendChild(buildSand());
  // 砂地(手前)- チンアナゴなど peek 生き物の下半身を覆う
  const sandFront = buildSand();
  sandFront.classList.add("decor-sand-front");
  playArea.appendChild(sandFront);

  // 画面サイズに応じてスケールを算出
  // - 縦が狭い(スマホ横持ちや小型)でも、広い(大型PC)でも程よいサイズに
  const areaRect0 = playArea.getBoundingClientRect();
  const viewport = Math.min(areaRect0.height, areaRect0.width * 1.2);
  const decorScale = Math.min(1.5, Math.max(0.55, viewport / 720));
  // 砂地上の配置基準 bottom(砂の厚み分から)
  const sandBottom = Math.max(24, Math.round(areaRect0.height * 0.06));

  // 海藻・イソギンチャク・サンゴ(装飾)
  layer.appendChild(buildSeaweed({ leftPercent: 5, bottom: sandBottom, scale: 1.1 * decorScale, delay: 0 }));
  layer.appendChild(buildAnemone({ leftPercent: 78, bottom: sandBottom, color: "#ff7aa8", scale: 1.0 * decorScale, delay: 0.4 }));
  layer.appendChild(buildCoral({ leftPercent: 62, bottom: sandBottom + 4, color: "#ff6a4a", scale: 1.0 * decorScale }));
  layer.appendChild(buildCoral({ leftPercent: 40, bottom: sandBottom + 2, color: "#c86fd0", scale: 0.85 * decorScale }));
  layer.appendChild(buildSeaweed({ leftPercent: 92, bottom: sandBottom + 4, scale: 0.9 * decorScale, delay: 1.2 }));
  layer.appendChild(buildAnemone({ leftPercent: 22, bottom: sandBottom + 2, color: "#ffb040", scale: 0.85 * decorScale, delay: 0.9 }));

  // 岩(穴付き)を2個。hideoutとしても使う。
  // sand-front(z:9)より前に置く必要があるので play-area 直下に配置。
  const rockA = buildRock({ leftPercent: 15, scale: 1.15 * decorScale, holeX: 80, holeY: 66 });
  playArea.appendChild(rockA);
  const rockB = buildRock({ leftPercent: 70, scale: 1.0 * decorScale, holeX: 84, holeY: 64 });
  playArea.appendChild(rockB);

  // hideout 座標をplayArea相対で算出
  const areaRect = playArea.getBoundingClientRect();

  hideouts = [];

  // 岩穴2箇所 — 岩の穴中心
  const rockSpots = [rockA, rockB];
  for (const rock of rockSpots) {
    const rRect = rock.getBoundingClientRect();
    // 岩穴(ellipse)のSVG内相対位置は holeX/holeY。viewBox=160x120 に対してスケール換算。
    const svg = rock.querySelector("svg");
    const hole = svg.querySelectorAll("ellipse")[0];
    const vbx = parseFloat(hole.getAttribute("cx"));
    const vby = parseFloat(hole.getAttribute("cy"));
    const vbw = 160;
    const vbh = 120;
    const scaleX = rRect.width / vbw;
    const scaleY = rRect.height / vbh;
    const x = rRect.left - areaRect.left + vbx * scaleX;
    const y = rRect.top - areaRect.top + vby * scaleY;
    hideouts.push({ id: `rock-${hideouts.length}`, type: "rock", x, y, busy: false });
  }

  // 砂地 hideout 3箇所 — 砂地の上面(砂厚に応じて上辺を推定)
  const sandTopY = areaRect.height - Math.max(44, Math.round(areaRect.height * 0.09));
  const sandXs = [areaRect.width * 0.32, areaRect.width * 0.5, areaRect.width * 0.58];
  for (const sx of sandXs) {
    hideouts.push({
      id: `sand-${hideouts.length}`,
      type: "sand",
      x: sx,
      y: sandTopY,
      busy: false,
    });
  }
}

export function clearDecor(playArea) {
  if (!playArea) { hideouts = []; return; }
  const prev = playArea.querySelector(".decor-layer");
  if (prev) prev.remove();
  const sandFront = playArea.querySelector(".decor-sand-front");
  if (sandFront) sandFront.remove();
  for (const rock of playArea.querySelectorAll(".decor-rock")) rock.remove();
  hideouts = [];
}

export function getHideouts(type) {
  return type ? hideouts.filter((h) => h.type === type) : hideouts;
}

export function claimHideout(hideout) {
  hideout.busy = true;
}

export function releaseHideout(hideout) {
  hideout.busy = false;
}
