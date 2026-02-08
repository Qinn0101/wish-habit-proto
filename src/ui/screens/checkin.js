import { MOODS } from "../../config.js";
import { getHabit, addCheckin } from "../../data/storage.js";
import { createCheckinDraft, validateCheckinDraft } from "../../core/checkinEngine.js";
import { navigate } from "../router.js";
import { showToast } from "../components/Toast.js";

export async function renderCheckin(rootEl, { habitId }) {
  const habit = await getHabit(habitId);
  if (!habit) {
    rootEl.innerHTML = `<div class="card">找不到该习惯</div>`;
    return;
  }

  const header = document.createElement("header");
  header.innerHTML = `
    <div>
      <div class="title">打卡</div>
      <div class="sub">习惯：${escapeHtml(habit.name)}</div>
    </div>
    <a class="pill" href="#/">返回</a>
  `;

  const card = document.createElement("div");
  card.className = "card";

  const title = document.createElement("div");
  title.className = "screenTitle";
  title.textContent = "打卡界面";

  const moodField = document.createElement("div");
  moodField.className = "field";
  moodField.innerHTML = `<label>现在的心情是</label>`;
  const sel = document.createElement("select");
  for (const m of MOODS) {
    const opt = document.createElement("option");
    opt.value = m.key;
    opt.textContent = m.label;
    sel.appendChild(opt);
  }
  moodField.appendChild(sel);

  const noteField = document.createElement("div");
  noteField.className = "field";
  noteField.innerHTML = `<label>留下心得和记录</label>`;
  const ta = document.createElement("textarea");
  ta.placeholder = "例如：开始锻炼了，很开心";
  noteField.appendChild(ta);

  const btnRow = document.createElement("div");
  btnRow.style.display = "flex";
  btnRow.style.gap = "10px";
  btnRow.style.justifyContent = "flex-end";
  btnRow.style.marginTop = "10px";

  const cancel = document.createElement("button");
  cancel.textContent = "取消";
  cancel.onclick = () => navigate("#/");

  const save = document.createElement("button");
  save.className = "primary";
  save.textContent = "保存打卡";

  save.onclick = async () => {
    const draft = createCheckinDraft({
      habitId,
      mood: sel.value,
      note: ta.value
    });
    const v = validateCheckinDraft(draft);
    if (!v.ok) {
      showToast(v.message);
      return;
    }
    await addCheckin(draft);
    showToast("已打卡 ✅");
    navigate(`#/stats?habitId=${encodeURIComponent(habitId)}`);
  };

  btnRow.appendChild(cancel);
  btnRow.appendChild(save);

  card.appendChild(title);
  card.appendChild(moodField);
  card.appendChild(noteField);
  card.appendChild(btnRow);

  rootEl.appendChild(header);
  rootEl.appendChild(card);
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}