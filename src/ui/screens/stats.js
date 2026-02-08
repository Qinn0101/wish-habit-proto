import { getHabit, listCheckinsByHabit, replaceAllCheckinsForHabit } from "../../data/storage.js";
import { buildHabitReport } from "../../core/analyticsEngine.js";
import { exportHabitToText, importHabitFromText } from "../../core/textPortEngine.js";
import { navigate } from "../router.js";
import { createModal } from "../components/Modal.js";
import { showToast } from "../components/Toast.js";

export async function renderStats(rootEl, { habitId }) {
  const habit = await getHabit(habitId);
  if (!habit) {
    rootEl.innerHTML = `<div class="card">找不到该习惯</div>`;
    return;
  }

  const checkins = await listCheckinsByHabit(habitId);
  const report = buildHabitReport({ habitName: habit.name, checkins });

  const header = document.createElement("header");
  header.innerHTML = `
    <div>
      <div class="title">数据概览</div>
      <div class="sub">习惯：${escapeHtml(habit.name)}</div>
    </div>
    <a class="pill" href="#/">返回</a>
  `;

  const card = document.createElement("div");
  card.className = "card";

  const title = document.createElement("div");
  title.className = "screenTitle";
  title.textContent = "数据概览";

  const statGrid = document.createElement("div");
  statGrid.className = "statGrid";

  const s1 = statBox("共打卡", `${report.total} 次`);
  const s2 = statBox("心情占比", `有情绪 ${pct(report.mood.angry)} / 平常 ${pct(report.mood.neutral)} / 开心 ${pct(report.mood.happy)}`);

  statGrid.appendChild(s1);
  statGrid.appendChild(s2);

  const toolRow = document.createElement("div");
  toolRow.style.display = "flex";
  toolRow.style.gap = "10px";
  toolRow.style.flexWrap = "wrap";
  toolRow.style.marginTop = "10px";

  const bCheckin = document.createElement("button");
  bCheckin.className = "primary";
  bCheckin.textContent = "去打卡";
  bCheckin.onclick = () => navigate(`#/checkin?habitId=${encodeURIComponent(habitId)}`);

  const bExport = document.createElement("button");
  bExport.textContent = "导出为文本";
  bExport.onclick = () => openExportModal(habit.name, checkins);

  const bImport = document.createElement("button");
  bImport.textContent = "导入文本";
  bImport.onclick = () => openImportModal(habitId);

  toolRow.appendChild(bCheckin);
  toolRow.appendChild(bExport);
  toolRow.appendChild(bImport);

  const logCard = document.createElement("div");
  logCard.style.marginTop = "14px";
  logCard.innerHTML = `<div class="screenTitle">记录 log 流</div>`;

  const logWrap = document.createElement("div");
  logWrap.className = "card";
  logWrap.style.background = "#fff8";
  logWrap.style.boxShadow = "none";

  if (report.logs.length === 0) {
    logWrap.innerHTML = `<div style="color:var(--muted);font-size:13px;">暂无记录。去打一次卡吧。</div>`;
  } else {
    for (const item of report.logs) {
      const div = document.createElement("div");
      div.className = "logItem";
      div.innerHTML = `
        <div class="logHead">
          <div class="logTime">${item.dateText} · ${item.period}</div>
          <div class="tag ${moodTagClass(item.mood)}">${item.moodLabel}</div>
        </div>
        <div class="logText">${escapeHtml(item.note || "")}</div>
      `;
      logWrap.appendChild(div);
    }
  }

  card.appendChild(title);
  card.appendChild(statGrid);
  card.appendChild(toolRow);

  logCard.appendChild(logWrap);

  rootEl.appendChild(header);
  rootEl.appendChild(card);
  rootEl.appendChild(logCard);

  function openExportModal(habitName, checkins) {
    const text = exportHabitToText({ habitName, checkins });
    const content = document.createElement("div");
    content.innerHTML = `
      <div style="color:var(--muted);font-size:13px;line-height:1.4;margin-bottom:8px;">
        复制下面文本即可备份/发给外包/迁移。建议自己也存一份。
      </div>
    `;
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.width = "100%";
    ta.style.minHeight = "240px";
    content.appendChild(ta);

    const modal = createModal({
      title: "导出文本",
      contentNode: content,
      actions: [
        { label: "复制", variant: "primary", onClick: async () => {
          try {
            await navigator.clipboard.writeText(ta.value);
            showToast("已复制 ✅");
          } catch {
            ta.select();
            showToast("请手动复制（已选中）");
          }
        }},
        { label: "关闭", onClick: () => modal.remove() }
      ]
    });
    document.body.appendChild(modal);
  }

  function openImportModal(habitId) {
    const content = document.createElement("div");
    content.innerHTML = `
      <div style="color:var(--muted);font-size:13px;line-height:1.4;margin-bottom:8px;">
        粘贴你之前导出的文本。导入后会把该习惯的记录用导入内容替换（避免重复）。
      </div>
    `;
    const ta = document.createElement("textarea");
    ta.placeholder = "把导出文本粘贴到这里…";
    ta.style.width = "100%";
    ta.style.minHeight = "260px";
    content.appendChild(ta);

    const modal = createModal({
      title: "导入文本",
      contentNode: content,
      actions: [
        { label: "导入并替换", variant: "danger", onClick: async () => {
          const raw = ta.value.trim();
          if (!raw) { showToast("没有内容"); return; }

          const parsed = importHabitFromText(raw);
          if (!parsed.ok) { showToast(parsed.message); return; }

          // 只导入 checkins，habit 名称不覆盖（你可能改过名字）
          await replaceAllCheckinsForHabit(habitId, parsed.checkins.map(c => ({...c, habitId})));
          showToast("导入完成 ✅");
          modal.remove();
          navigate(`#/stats?habitId=${encodeURIComponent(habitId)}`);
        }},
        { label: "取消", onClick: () => modal.remove() }
      ]
    });
    document.body.appendChild(modal);
  }
}

function statBox(label, value) {
  const box = document.createElement("div");
  box.className = "statBox";
  box.innerHTML = `
    <div class="statLabel">${label}</div>
    <div class="statValue">${value}</div>
  `;
  return box;
}

function pct(x) {
  const v = Math.round((x || 0) * 100);
  return `${v}%`;
}

function moodTagClass(moodKey) {
  if (moodKey === "happy") return "m2";
  if (moodKey === "neutral") return "m1";
  return "m0";
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

