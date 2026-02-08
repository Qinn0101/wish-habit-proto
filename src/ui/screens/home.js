import { listHabits, getHabitStatsLite } from "../../data/storage.js";
import { navigate } from "../router.js";

export async function renderHome(rootEl) {
  const habits = await listHabits();

  const header = document.createElement("header");
  header.innerHTML = `
    <div>
      <div class="title">原型 · Habit</div>
      <div class="sub">首页：点右下角 + 新增习惯</div>
    </div>
    <div class="pill">本地数据 · 可导出文本</div>
  `;

  const list = document.createElement("div");
  list.className = "list";

  if (habits.length === 0) {
    const empty = document.createElement("div");
    empty.className = "card";
    empty.innerHTML = `
      <div style="font-weight:800;">还没有习惯</div>
      <div style="margin-top:6px;color:var(--muted);font-size:13px;line-height:1.4;">
        点击右下角 <b>+</b> 添加一个习惯，例如：锻炼
      </div>
    `;
    list.appendChild(empty);
  } else {
    for (const h of habits) {
      const stats = await getHabitStatsLite(h.id);

      const card = document.createElement("div");
      card.className = "card";

      const row = document.createElement("div");
      row.className = "habitRow";

      const left = document.createElement("div");
      left.innerHTML = `
        <div class="habitName">${escapeHtml(h.name)}</div>
        <div class="habitMeta">共打卡 ${stats.total} 次 · 最近：${stats.lastText}</div>
      `;

      const btnRow = document.createElement("div");
      btnRow.className = "btnRow";

      const b1 = document.createElement("button");
      b1.className = "primary";
      b1.textContent = "打卡";
      b1.onclick = () => navigate(`#/checkin?habitId=${encodeURIComponent(h.id)}`);

      const b2 = document.createElement("button");
      b2.className = "soft";
      b2.textContent = "数据";
      b2.onclick = () => navigate(`#/stats?habitId=${encodeURIComponent(h.id)}`);

      btnRow.appendChild(b1);
      btnRow.appendChild(b2);

      row.appendChild(left);
      row.appendChild(btnRow);

      card.appendChild(row);
      list.appendChild(card);
    }
  }

  rootEl.appendChild(header);
  rootEl.appendChild(list);
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}
