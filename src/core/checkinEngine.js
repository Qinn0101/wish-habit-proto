import { makeId } from "./model.js";

export function createCheckinDraft({ habitId, mood, note }) {
  return {
    id: makeId(),
    habitId,
    ts: Date.now(),
    mood,
    note: (note || "").trim()
  };
}

export function validateCheckinDraft(draft) {
  if (!draft.habitId) return { ok: false, message: "缺少 habitId" };
  if (!draft.mood) return { ok: false, message: "请选择心情" };
  // 允许空记录，但你也可以强制必填
  return { ok: true };
}

