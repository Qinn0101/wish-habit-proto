import { initRouter, navigate } from "./ui/router.js";
import { showToast } from "./ui/components/Toast.js";
import { createHabit } from "./data/storage.js";

const appEl = document.getElementById("app");
const fab = document.getElementById("fab");

initRouter(appEl);

fab.addEventListener("click", async () => {
  const name = prompt("输入一个新的习惯名称：\n例如：锻炼");
  if (!name) return;
  const trimmed = name.trim();
  if (!trimmed) return;

  await createHabit({ name: trimmed });
  showToast("已添加习惯 ✅");
  // 回到首页刷新
  navigate("#/");
});
