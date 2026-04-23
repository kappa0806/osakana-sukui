// 永続化: localStorage のみ
// キー: osakana_sukui_v1
// 形: { score: number, collected: { [id]: count }, muted: boolean, bookCleared: boolean }

const KEY = "osakana_sukui_v1";

const defaultState = () => ({
  score: 0,
  collected: {},
  muted: false,
  bookCleared: false,
});

let state = defaultState();

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      state = defaultState();
      return state;
    }
    const parsed = JSON.parse(raw);
    state = {
      score: Number.isFinite(parsed.score) ? parsed.score : 0,
      collected:
        parsed.collected && typeof parsed.collected === "object"
          ? parsed.collected
          : {},
      muted: !!parsed.muted,
      bookCleared: !!parsed.bookCleared,
    };
  } catch {
    state = defaultState();
  }
  return state;
}

export function saveState() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {}
}

export function getState() {
  return state;
}

export function capture(creatureId) {
  state.score += 1;
  state.collected[creatureId] = (state.collected[creatureId] || 0) + 1;
  saveState();
  return {
    score: state.score,
    count: state.collected[creatureId],
    isFirst: state.collected[creatureId] === 1,
  };
}

export function setMutedState(flag) {
  state.muted = !!flag;
  saveState();
}

export function collectedCount() {
  return Object.keys(state.collected).length;
}

// 図鑑クリア済みフラグを立てる(初回のみ祝う用)
export function markBookCleared() {
  state.bookCleared = true;
  saveState();
}

export function isBookCleared() {
  return !!state.bookCleared;
}
