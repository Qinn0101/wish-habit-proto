let toastTimer = null;

export function showToast(text) {
  clearTimeout(toastTimer);

  let el = document.getElementById("toast");
  if (!el) {
    el = document.createElement("div");
    el.id = "toast";
    el.style.position = "fixed";
    el.style.left = "50%";
    el.style.bottom = "90px";
    el.style.transform = "translateX(-50%)";
    el.style.background = "rgba(255,255,255,.9)";
    el.style.border = "1px solid rgba(0,0,0,.08)";
    el.style.padding = "10px 14px";
    el.style.borderRadius = "999px";
    el.style.boxShadow = "0 10px 30px rgba(0,0,0,.08)";
    el.style.fontSize = "13px";
    el.style.zIndex = "9999";
    document.body.appendChild(el);
  }
  el.textContent = text;
  el.style.opacity = "1";

  toastTimer = setTimeout(() => {
    el.style.opacity = "0";
  }, 1400);
}
