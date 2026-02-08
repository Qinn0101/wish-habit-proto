import { tx, reqToPromise } from "./idb.js";
import { makeId } from "../core/model.js";

export async function createHabit({ name }) {
  const habit = {
    id: makeId(),
    name: name.trim(),
    createdAt: Date.now()
  };
  await tx(["habits"], "readwrite", async ({ habits }) => {
    habits.add(habit);
  });
  return habit;
}

export async function listHabits() {
  return tx(["habits"], "readonly", async ({ habits }) => {
    const all = await reqToPromise(habits.getAll());
    return all.sort((a,b) => b.createdAt - a.createdAt);
  });
}

export async function getHabit(habitId) {
  if (!habitId) return null;
  return tx(["habits"], "readonly", async ({ habits }) => {
    return await reqToPromise(habits.get(habitId));
  });
}

export async function addCheckin(checkinDraft) {
  await tx(["checkins"], "readwrite", async ({ checkins }) => {
    checkins.add(checkinDraft);
  });
}

export async function listCheckinsByHabit(habitId) {
  return tx(["checkins"], "readonly", async ({ checkins }) => {
    const idx = checkins.index("habitId");
    const req = idx.getAll(IDBKeyRange.only(habitId));
    return await reqToPromise(req);
  });
}

// 首页简版统计
export async function getHabitStatsLite(habitId) {
  const list = await listCheckinsByHabit(habitId);
  const total = list.length;
  let lastText = "无";
  if (total > 0) {
    const latest = list.reduce((p,c) => (c.ts > p.ts ? c : p), list[0]);
    const d = new Date(latest.ts);
    const mm = String(d.getMonth()+1).padStart(2,"0");
    const dd = String(d.getDate()).padStart(2,"0");
    lastText = `${mm}/${dd}`;
  }
  return { total, lastText };
}

// 导入：替换某个 habit 的全部 checkins
export async function replaceAllCheckinsForHabit(habitId, newCheckins) {
  await tx(["checkins"], "readwrite", async ({ checkins }) => {
    // 删除旧的
    const old = await reqToPromise(checkins.index("habitId").getAll(IDBKeyRange.only(habitId)));
    for (const c of old) checkins.delete(c.id);

    // 写入新的
    for (const c of newCheckins) {
      checkins.add(c);
    }
  });
}
