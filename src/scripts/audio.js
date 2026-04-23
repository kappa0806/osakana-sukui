// Web Audioで効果音とBGMを合成
// ユーザージェスチャ後に AudioContext を起こす
// iOS Safari(iPadなど) 対応:
//   1) suspendedで始まることがあるので ctx.resume() を必ず呼ぶ
//   2) 初回は無音バッファを一度再生してWeb Audio全体をアンロック

let ctx = null;
let masterGain = null;
let bgmGain = null;
let bgmTimer = null;
let muted = false;
let unlocked = false;

export function initAudio() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  if (!ctx) {
    try {
      ctx = new AC();
    } catch {
      return;
    }
    masterGain = ctx.createGain();
    masterGain.gain.value = muted ? 0 : 0.6;
    masterGain.connect(ctx.destination);

    bgmGain = ctx.createGain();
    bgmGain.gain.value = muted ? 0 : 0.08;
    bgmGain.connect(masterGain);
  }
  // iOSは suspended で始まるので必ず起こす
  if (ctx.state === "suspended") {
    try { ctx.resume(); } catch {}
  }
  // 無音1サンプルを再生してiOSのWeb Audioを完全アンロック
  if (!unlocked) {
    try {
      const buf = ctx.createBuffer(1, 1, 22050);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(ctx.destination);
      src.start(0);
      unlocked = true;
    } catch {}
  }
}

export function setMuted(flag) {
  muted = !!flag;
  if (!ctx) return;
  masterGain.gain.value = muted ? 0 : 0.6;
  bgmGain.gain.value = muted ? 0 : 0.08;
}

export function isMuted() {
  return muted;
}

function beep({ freq, duration = 0.15, type = "sine", gain = 0.3, delay = 0 }) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(g);
  g.connect(masterGain);
  osc.start(t0);
  osc.stop(t0 + duration + 0.02);
}

export function playCapture() {
  if (!ctx || muted) return;
  const freqs = [523, 659, 784, 1047];
  freqs.forEach((f, i) => {
    beep({ freq: f, duration: 0.14, type: "sine", gain: 0.25, delay: i * 0.05 });
  });
  const t0 = ctx.currentTime;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(260, t0);
  osc.frequency.exponentialRampToValueAtTime(140, t0 + 0.3);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(0.4, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.35);
  osc.connect(g);
  g.connect(masterGain);
  osc.start(t0);
  osc.stop(t0 + 0.4);
}

export function playUiTap() {
  beep({ freq: 800, duration: 0.08, type: "sine", gain: 0.2 });
}

// 大物にタップしたが捕まらない「コンッ」系
export function playDamage() {
  if (!ctx || muted) return;
  beep({ freq: 280, duration: 0.09, type: "square", gain: 0.18 });
  beep({ freq: 420, duration: 0.07, type: "triangle", gain: 0.16, delay: 0.04 });
}

// 空タップ時のやわらかい水音「ぴちょん」
export function playRipple() {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = "sine";
  // 高音から下げて「ぴちょん」の落ちる感じ
  osc.frequency.setValueAtTime(1400, t0);
  osc.frequency.exponentialRampToValueAtTime(520, t0 + 0.18);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(0.12, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.22);
  osc.connect(g);
  g.connect(masterGain);
  osc.start(t0);
  osc.stop(t0 + 0.25);
}

// レア魚スポーン予兆: 短いキラッ
export function playRareChime() {
  if (!ctx || muted) return;
  beep({ freq: 1320, duration: 0.1, type: "sine", gain: 0.18 });
  beep({ freq: 1760, duration: 0.1, type: "sine", gain: 0.14, delay: 0.06 });
}

// 図鑑コンプファンファーレ
export function playFanfare() {
  if (!ctx || muted) return;
  const seq = [
    { f: 523, d: 0.18, t: 0 },     // ド
    { f: 659, d: 0.18, t: 0.18 },  // ミ
    { f: 784, d: 0.18, t: 0.36 },  // ソ
    { f: 1047, d: 0.45, t: 0.54 }, // ド(高)
  ];
  for (const n of seq) {
    beep({ freq: n.f, duration: n.d, type: "triangle", gain: 0.35, delay: n.t });
    beep({ freq: n.f * 2, duration: n.d, type: "sine", gain: 0.18, delay: n.t });
  }
}

// --- BGM(うみのみ) ---
const BGM_PATTERN = [523, 659, 784, 659, 523, 440, 523, 659];

function scheduleNote(freq, when, dur) {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, when);
  g.gain.exponentialRampToValueAtTime(1.0, when + 0.05);
  g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  osc.connect(g);
  g.connect(bgmGain);
  osc.start(when);
  osc.stop(when + dur + 0.02);
}

export function startBGM() {
  if (!ctx) return;
  stopBGM();
  const noteDur = 0.45;
  let idx = 0;
  const tick = () => {
    if (!ctx) return;
    const now = ctx.currentTime;
    scheduleNote(BGM_PATTERN[idx % BGM_PATTERN.length], now, noteDur);
    scheduleNote(BGM_PATTERN[(idx + 1) % BGM_PATTERN.length], now + noteDur, noteDur);
    idx += 2;
  };
  tick();
  bgmTimer = setInterval(tick, noteDur * 2 * 1000);
}

export function stopBGM() {
  if (bgmTimer) clearInterval(bgmTimer);
  bgmTimer = null;
}
