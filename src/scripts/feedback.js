// 捕獲時の演出(最重要)
// pointerdownで即発火。CSSアニメーションで実現し、JSは生成と削除のみ。

const PRAISE_WORDS = ["すごい!", "やったね!", "じょうず!", "ぴかぴか!", "すてき!"];

function overlay() {
  return document.getElementById("fx-layer");
}

// 1. キラキラ: 8方向に飛び散る
function spawnSparkles(x, y) {
  const layer = overlay();
  if (!layer) return;
  const colors = ["#ffea4d", "#ff88cc", "#8fe0ff", "#fff", "#ffbb44"];
  for (let i = 0; i < 10; i++) {
    const el = document.createElement("div");
    el.className = "sparkle";
    const angle = (Math.PI * 2 * i) / 10;
    const dist = 80 + Math.random() * 40;
    el.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
    el.style.setProperty("--dy", `${Math.sin(angle) * dist}px`);
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.background = colors[i % colors.length];
    layer.appendChild(el);
    el.addEventListener("animationend", () => el.remove(), { once: true });
  }
}

// 2. 褒めポップ: 文字が拡大回転上昇
function spawnPraisePop(x, y, praise) {
  const layer = overlay();
  if (!layer) return;
  const word = praise || PRAISE_WORDS[Math.floor(Math.random() * PRAISE_WORDS.length)];
  const el = document.createElement("div");
  el.className = "praise-pop";
  el.textContent = word;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  layer.appendChild(el);
  el.addEventListener("animationend", () => el.remove(), { once: true });
}

// 3. 初回ポップ
function spawnFirstPop(x, y) {
  const layer = overlay();
  if (!layer) return;
  const el = document.createElement("div");
  el.className = "first-pop";
  el.textContent = "✨あたらしい!";
  el.style.left = `${x}px`;
  el.style.top = `${y + 50}px`;
  layer.appendChild(el);
  el.addEventListener("animationend", () => el.remove(), { once: true });
}

// 4. 生き物の消え方: 跳ね上がり拡大フェード
function vanishCritter(critterEl) {
  if (!critterEl) return;
  critterEl.classList.add("captured");
  critterEl.addEventListener(
    "animationend",
    () => {
      critterEl.remove();
    },
    { once: true }
  );
}

// 図鑑ボタンに使う小さい演出
export function flashBook() {
  const btn = document.getElementById("book-btn");
  if (!btn) return;
  btn.classList.add("flash");
  setTimeout(() => btn.classList.remove("flash"), 600);
}

// スコア更新の小さい演出
export function bumpScore() {
  const el = document.getElementById("score");
  if (!el) return;
  el.classList.remove("bump");
  // reflow
  void el.offsetWidth;
  el.classList.add("bump");
}

// 捕獲時の全演出をまとめて発火(音は呼び出し側)
export function playCaptureFx({ x, y, praise, isFirst, critterEl }) {
  spawnSparkles(x, y);
  spawnPraisePop(x, y, praise);
  vanishCritter(critterEl);
  if (isFirst) spawnFirstPop(x, y);
}

// ダメージ演出: タップしてもまだ捕まらない大物用
// 小さめのキラキラ+本体を揺らす
export function playDamageFx({ x, y, critterEl, hpLeft }) {
  const layer = overlay();
  if (layer) {
    const colors = ["#ffea4d", "#fff", "#ffbb44"];
    for (let i = 0; i < 5; i++) {
      const el = document.createElement("div");
      el.className = "sparkle small";
      const angle = (Math.PI * 2 * i) / 5 + Math.random() * 0.4;
      const dist = 36 + Math.random() * 18;
      el.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
      el.style.setProperty("--dy", `${Math.sin(angle) * dist}px`);
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      el.style.background = colors[i % colors.length];
      layer.appendChild(el);
      el.addEventListener("animationend", () => el.remove(), { once: true });
    }
    // 残HP吹き出し(3歳児向けに数字より「もういっかい!」)
    const hint = document.createElement("div");
    hint.className = "damage-hint";
    hint.textContent = hpLeft === 1 ? "もういっかい!" : "もっと!";
    hint.style.left = `${x}px`;
    hint.style.top = `${y - 40}px`;
    layer.appendChild(hint);
    hint.addEventListener("animationend", () => hint.remove(), { once: true });
  }
  if (critterEl) {
    critterEl.classList.remove("hit");
    void critterEl.offsetWidth;
    critterEl.classList.add("hit");
    setTimeout(() => critterEl.classList.remove("hit"), 380);
  }
}

// 空タップ波紋: 魚のいない場所をタップしたときのやさしい反応
export function playRippleFx(x, y) {
  const layer = overlay();
  if (!layer) return;
  const el = document.createElement("div");
  el.className = "ripple";
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  layer.appendChild(el);
  el.addEventListener("animationend", () => el.remove(), { once: true });
}

// レア魚出現予兆: 画面端のスポーン地点に一回だけキラキラ光らせる
export function playRareOmen(x, y) {
  const layer = overlay();
  if (!layer) return;
  const colors = ["#ffea4d", "#fff", "#ffd080"];
  for (let i = 0; i < 8; i++) {
    const el = document.createElement("div");
    el.className = "sparkle small";
    const angle = (Math.PI * 2 * i) / 8;
    const dist = 28 + Math.random() * 20;
    el.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
    el.style.setProperty("--dy", `${Math.sin(angle) * dist}px`);
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.background = colors[i % colors.length];
    layer.appendChild(el);
    el.addEventListener("animationend", () => el.remove(), { once: true });
  }
  // 中央に一瞬だけ丸い光
  const glow = document.createElement("div");
  glow.className = "rare-omen-glow";
  glow.style.left = `${x}px`;
  glow.style.top = `${y}px`;
  layer.appendChild(glow);
  glow.addEventListener("animationend", () => glow.remove(), { once: true });
}

// 名前ポップ(図鑑から)
export function namePop(x, y, text) {
  const layer = overlay();
  if (!layer) return;
  const el = document.createElement("div");
  el.className = "name-pop";
  el.textContent = text;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  layer.appendChild(el);
  el.addEventListener("animationend", () => el.remove(), { once: true });
}
