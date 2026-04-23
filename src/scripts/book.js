// 図鑑モーダル
// 生き物数はdynamicに CREATURES.length を使う

import { CREATURES } from "../data/creatures.js";
import { getState, markBookCleared, isBookCleared } from "./state.js";
import { playUiTap, playFanfare } from "./audio.js";

function artHtml(c) {
  return c.svgUrl
    ? `<img src="${c.svgUrl}" alt="${c.name}" draggable="false">`
    : c.svg;
}

// タップとスクロールを区別する。指が一定距離動いたらキャンセル。
// 指が動かず(指の太さぶんは許容)、短時間で離した時だけ onTap を呼ぶ。
const TAP_MOVE_TOLERANCE = 12; // px
const TAP_TIME_LIMIT = 700; // ms

function attachTapHandler(el, onTap) {
  let startX = 0;
  let startY = 0;
  let startT = 0;
  let activeId = null;
  let cancelled = false;

  el.addEventListener("pointerdown", (e) => {
    activeId = e.pointerId;
    startX = e.clientX;
    startY = e.clientY;
    startT = performance.now();
    cancelled = false;
  });

  el.addEventListener("pointermove", (e) => {
    if (e.pointerId !== activeId || cancelled) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (Math.hypot(dx, dy) > TAP_MOVE_TOLERANCE) {
      cancelled = true;
    }
  });

  el.addEventListener("pointerup", (e) => {
    if (e.pointerId !== activeId) return;
    const wasCancelled = cancelled;
    const dt = performance.now() - startT;
    activeId = null;
    cancelled = false;
    if (wasCancelled) return;
    if (dt > TAP_TIME_LIMIT) return;
    onTap(e);
  });

  el.addEventListener("pointercancel", () => {
    activeId = null;
    cancelled = false;
  });
}

function render() {
  const grid = document.getElementById("book-grid");
  const progress = document.getElementById("book-progress");
  if (!grid) return;
  const state = getState();

  grid.innerHTML = "";
  let captured = 0;

  for (const c of CREATURES) {
    const count = state.collected[c.id] || 0;
    const cell = document.createElement("div");
    cell.className = count > 0 ? "book-cell captured" : "book-cell locked";
    cell.innerHTML = `
      <div class="book-svg">${artHtml(c)}</div>
      <div class="book-name">${count > 0 ? c.name : "?????"}</div>
      ${count > 1 ? `<div class="book-count">×${count}</div>` : ""}
    `;
    if (count > 0) {
      captured++;
      attachTapHandler(cell, () => {
        playUiTap();
        openDetail(c);
      });
    }
    grid.appendChild(cell);
  }

  if (progress) progress.textContent = `${captured} / ${CREATURES.length}`;
}

export function openBook() {
  render();
  const modal = document.getElementById("book-modal");
  if (modal) modal.classList.add("open");
}

export function closeBook() {
  const modal = document.getElementById("book-modal");
  if (modal) modal.classList.remove("open");
}

export function openDetail(c) {
  const modal = document.getElementById("detail-modal");
  if (!modal) return;
  const svgEl = document.getElementById("detail-svg");
  const nameEl = document.getElementById("detail-name");
  const triviaEl = document.getElementById("detail-trivia");
  if (svgEl) svgEl.innerHTML = artHtml(c);
  if (nameEl) nameEl.textContent = c.name;
  if (triviaEl) triviaEl.textContent = c.trivia || "";
  modal.classList.add("open");
}

export function closeDetail() {
  const modal = document.getElementById("detail-modal");
  if (modal) modal.classList.remove("open");
}

export function updateBookButton() {
  const state = getState();
  const captured = Object.keys(state.collected).length;
  const el = document.getElementById("book-progress-btn");
  if (el) el.textContent = `${captured}/${CREATURES.length}`;
  const btn = document.getElementById("book-btn");
  if (btn) btn.classList.toggle("cleared", captured >= CREATURES.length);
}

// 図鑑クリア判定: 初回のみ true を返す
export function checkAndCelebrateClear() {
  const state = getState();
  const captured = Object.keys(state.collected).length;
  if (captured < CREATURES.length) return false;
  if (isBookCleared()) return false;
  markBookCleared();
  openClearModal();
  return true;
}

export function openClearModal() {
  playFanfare();
  spawnConfetti();
  const modal = document.getElementById("clear-modal");
  if (modal) modal.classList.add("open");
}

export function closeClearModal() {
  const modal = document.getElementById("clear-modal");
  if (modal) modal.classList.remove("open");
}

// 画面上部から紙吹雪を降らせる
function spawnConfetti() {
  const layer = document.getElementById("fx-layer");
  if (!layer) return;
  const colors = ["#ff5b5b", "#ffd23f", "#4ecdc4", "#c06cff", "#4ea9ff", "#ff9a3f"];
  const w = window.innerWidth;
  for (let i = 0; i < 60; i++) {
    const piece = document.createElement("div");
    piece.className = "confetti";
    piece.style.left = `${Math.random() * w}px`;
    piece.style.top = `-20px`;
    piece.style.background = colors[i % colors.length];
    piece.style.setProperty("--spin", `${(Math.random() - 0.5) * 720}deg`);
    piece.style.setProperty("--drift", `${(Math.random() - 0.5) * 240}px`);
    piece.style.setProperty("--dur", `${2.2 + Math.random() * 1.8}s`);
    piece.style.animationDelay = `${Math.random() * 0.4}s`;
    layer.appendChild(piece);
    piece.addEventListener("animationend", () => piece.remove(), { once: true });
  }
}
