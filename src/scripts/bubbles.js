// 環境演出: 底から泡がふわふわ昇る
// CSSアニメーション任せ。JSは生成と削除のみ。

let playArea = null;
let timer = null;

function spawnBubble() {
  if (!playArea) return;
  const rect = playArea.getBoundingClientRect();
  const el = document.createElement("div");
  el.className = "bubble";
  const size = 8 + Math.random() * 20; // 8–28px
  const leftPct = Math.random() * 100;
  const drift = (Math.random() * 2 - 1) * 40; // -40〜40px 左右揺れ
  const dur = 5 + Math.random() * 4; // 5〜9秒で上昇
  el.style.width = `${size}px`;
  el.style.height = `${size}px`;
  el.style.left = `${leftPct}%`;
  el.style.setProperty("--drift", `${drift}px`);
  el.style.setProperty("--dur", `${dur}s`);
  el.addEventListener("animationend", () => el.remove(), { once: true });
  playArea.appendChild(el);
}

export function startBubbles(el) {
  playArea = el;
  // 初期化時に数個撒いて画面内にすでに泡がある状態に
  for (let i = 0; i < 4; i++) {
    setTimeout(spawnBubble, i * 800);
  }
  timer = setInterval(() => {
    // 出現頻度を揺らす: 50%の確率で出す
    if (Math.random() < 0.5) spawnBubble();
  }, 700);
}

export function stopBubbles() {
  if (timer) clearInterval(timer);
  timer = null;
  if (playArea) {
    for (const b of playArea.querySelectorAll(".bubble")) b.remove();
  }
  playArea = null;
}
