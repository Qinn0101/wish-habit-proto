import { MOODS, getTimePeriodLabel } from "../config.js";

const moodLabelMap = Object.fromEntries(MOODS.map(m => [m.key, m.label]));

export function buildHabitReport({ habitName, checkins }) {
  const total = checkins.length;

  const moodCount = { angry: 0, neutral: 0, happy: 0 };
  for (const c of checkins) {
    if (moodCount[c.mood] !== undefined) moodCount[c.mood] += 1;
  }

  const mood = {
    angry: total ? moodCount.angry / total : 0,
    neutral: total ? moodCount.neutral / total : 0,
    happy: total ? moodCount.happy / total : 0,
  };

  // 最新在前
  const sorted = [...checkins].sort((a,b) => b.ts - a.ts);

  const logs = sorted.map(c => {
    const d = new Date(c.ts);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth()+1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    const hh = String(d.getHours()).padStart(2, "0");
    const mi = String(d.getMinutes()).padStart(2, "0");
    return {
      ts: c.ts,
      dateText: `${yyyy}/${mm}/${dd} ${hh}:${mi}`,
      period: getTimePeriodLabel(d),
      mood: c.mood,
      moodLabel: moodLabelMap[c.mood] || c.mood,
      note: c.note || ""
    };
  });

  return { habitName, total, mood, logs };
}
