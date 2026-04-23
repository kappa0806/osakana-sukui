// エントリポイント(水ステージのみ)

import { loadState, capture, getState, setMutedState } from "./state.js";
import {
  initAudio,
  playCapture,
  playUiTap,
  playRipple,
  startBGM,
  stopBGM,
  setMuted,
  isMuted,
} from "./audio.js";
import { playCaptureFx, bumpScore, playRippleFx } from "./feedback.js";
import { startCritters, detachCritter } from "./critter.js";
import { setupDecor } from "./decor.js";
import { startBubbles } from "./bubbles.js";
import { openBook, closeBook, closeDetail, updateBookButton, checkAndCelebrateClear, closeClearModal } from "./book.js";

function onCapture(critter, px, py) {
  const { score, isFirst } = capture(critter.creature.id);
  detachCritter(critter);
  playCapture();
  playCaptureFx({
    x: px,
    y: py,
    praise: critter.creature.praise,
    isFirst,
    critterEl: critter.el,
  });
  const scoreEl = document.getElementById("score");
  if (scoreEl) scoreEl.textContent = String(score);
  bumpScore();
  updateBookButton();
  // 初回コンプ時にお祝い(少し遅らせて捕獲演出の上に重ねる)
  if (isFirst) setTimeout(() => checkAndCelebrateClear(), 700);
}

function refreshSoundIcon() {
  const el = document.getElementById("sound-icon");
  if (!el) return;
  el.textContent = isMuted() ? "🔇" : "🔊";
}

function startGame() {
  const startScreen = document.getElementById("start-screen");
  const gameScreen = document.getElementById("game-screen");
  if (startScreen) startScreen.classList.add("hidden");
  if (gameScreen) gameScreen.classList.remove("hidden");

  const playArea = document.getElementById("play-area");
  setupDecor(playArea);
  startBubbles(playArea);
  startBGM();
  startCritters(playArea, onCapture);

  // 空タップ: 生き物以外の場所をタップしたら波紋 + 水音
  // 装飾・泡もスルーして play-area 自体/子要素(.critter以外)のタップで発火
  playArea.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".critter")) return;
    playRipple();
    playRippleFx(e.clientX, e.clientY);
  });

  const state = getState();
  const scoreEl = document.getElementById("score");
  if (scoreEl) scoreEl.textContent = String(state.score);
  updateBookButton();
  refreshSoundIcon();
}

function bindUi() {
  const startBtn = document.getElementById("start-btn");
  startBtn?.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    initAudio();
    setMuted(getState().muted);
    playUiTap();
    startGame();
  });

  const bookBtn = document.getElementById("book-btn");
  bookBtn?.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    playUiTap();
    openBook();
  });

  const bookCloseBtn = document.getElementById("book-close");
  bookCloseBtn?.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    playUiTap();
    closeBook();
  });

  const bookBackdrop = document.getElementById("book-backdrop");
  bookBackdrop?.addEventListener("pointerdown", (e) => {
    if (e.target === bookBackdrop) {
      playUiTap();
      closeBook();
    }
  });

  const detailCloseBtn = document.getElementById("detail-close");
  detailCloseBtn?.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    playUiTap();
    closeDetail();
  });

  const detailBackdrop = document.getElementById("detail-backdrop");
  detailBackdrop?.addEventListener("pointerdown", (e) => {
    if (e.target === detailBackdrop) {
      playUiTap();
      closeDetail();
    }
  });

  const clearCloseBtn = document.getElementById("clear-close");
  clearCloseBtn?.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    playUiTap();
    closeClearModal();
  });
  const clearBackdrop = document.getElementById("clear-backdrop");
  clearBackdrop?.addEventListener("pointerdown", (e) => {
    if (e.target === clearBackdrop) {
      playUiTap();
      closeClearModal();
    }
  });

  const soundBtn = document.getElementById("sound-btn");
  soundBtn?.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    const next = !isMuted();
    setMuted(next);
    setMutedState(next);
    if (next) {
      stopBGM();
    } else {
      startBGM();
      playUiTap();
    }
    refreshSoundIcon();
  });

  // ダブルタップズーム防止
  let lastTouchEnd = 0;
  document.addEventListener(
    "touchend",
    (e) => {
      const now = Date.now();
      if (now - lastTouchEnd < 300) e.preventDefault();
      lastTouchEnd = now;
    },
    { passive: false }
  );

  // iOS Safari対策: 画面のどこをタップしてもAudioContextを起こす保険。
  // はじめるボタン経由でも起きるが、モーダル閉じ/裏ボタン等で失敗した場合のため。
  const audioUnlock = () => { initAudio(); };
  ["touchstart", "pointerdown", "click"].forEach((ev) => {
    document.addEventListener(ev, audioUnlock, { capture: true, passive: true });
  });
}

function registerSW() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }
}

function init() {
  loadState();
  bindUi();
  registerSW();
  refreshSoundIcon();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
