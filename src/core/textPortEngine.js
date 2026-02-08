import { MOODS } from "../config.js";

const moodToLabel = Object.fromEntries(MOODS.map(m => [m.key, m.label]));
const labelToMood = Object.fromEntries(MOODS.map(m => [m.label, m.key]));

// 导出文本格式（人可读、外包可迁移）
export function exportHabitToText({ habitName, checkins }) {
  const sorted = [...checkins].sort((a,b) => a.ts - b.ts);

  let out = "";
  out += `习惯：${habitName}\n\n`;

  for (const c of sorted) {
    const d = new Date(c.ts);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth()+1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    out += `${yyyy}/${mm}/${dd}\n`;
    out += `心情：${moodToLabel[c.mood] || c.mood}\n`;
    out += `记录：${(c.note || "").replace(/\n/g, " ")}\n\n`;
  }
  return out.trim() + "\n";
}

/**
 * 导入：解析上述格式
 * 返回：{ ok, message?, checkins? }
 */
export function importHabitFromText(text) {
  try {
    const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);

    // 找“习惯：xxx”
    const first = lines[0] || "";
    if (!first.startsWith("习惯：")) {
      return { ok:false, message:"格式不对：第一行应为「习惯：xxx」" };
    }

    const checkins = [];
    let i = 1;

    while (i < lines.length) {
      const dateLine = lines[i];
      if (!/^\d{4}\/\d{2}\/\d{2}$/.test(dateLine)) {
        // 容错：跳过非日期行
        i += 1;
        continue;
      }
      const moodLine = lines[i+1] || "";
      const noteLine = lines[i+2] || "";

      if (!moodLine.startsWith("心情：") || !noteLine.startsWith("记录：")) {
        return { ok:false, message:`格式不对：${dateLine} 下应有「心情：」「记录：」` };
      }

      const moodLabel = moodLine.replace("心情：", "").trim();
      const mood = labelToMood[moodLabel] || moodLabel; // 允许英文 key

      const note = noteLine.replace("记录：", "").trim();

      // 日期默认设为当日 09:00（避免全是 00:00 影响时段判断）
      const [yyyy, mm, dd] = dateLine.split("/").map(x => parseInt(x,10));
      const ts = new Date(yyyy, mm-1, dd, 9, 0, 0, 0).getTime();

      checkins.push({
        id: cryptoRandomId(),
        habitId: "__WILL_SET__",
        ts,
        mood,
        note
      });

      i += 3;
    }

    return { ok:true, checkins };
  } catch (e) {
    return { ok:false, message:"解析失败：请确认文本未损坏" };
  }
}

function cryptoRandomId() {
  // 浏览器端更稳一点
  if (crypto?.randomUUID) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
