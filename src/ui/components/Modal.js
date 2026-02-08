export function createModal({ title, contentNode, actions }) {
  const overlay = document.createElement("div");
  overlay.style.position = "fixed";
  overlay.style.inset = "0";
  overlay.style.background = "rgba(0,0,0,.25)";
  overlay.style.display = "flex";
  overlay.style.alignItems = "flex-end";
  overlay.style.justifyContent = "center";
  overlay.style.zIndex = "9998";

  const sheet = document.createElement("div");
  sheet.style.width = "min(520px, 100%)";
  sheet.style.background = "rgba(244,241,238,.98)";
  sheet.style.borderTopLeftRadius = "18px";
  sheet.style.borderTopRightRadius = "18px";
  sheet.style.border = "1px solid rgba(0,0,0,.08)";
  sheet.style.boxShadow = "0 -10px 30px rgba(0,0,0,.10)";
  sheet.style.padding = "14px";
  sheet.style.maxHeight = "85vh";
  sheet.style.overflow = "auto";

  const h = document.createElement("div");
  h.style.fontWeight = "800";
  h.style.margin = "4px 0 10px";
  h.textContent = title;

  const actionRow = document.createElement("div");
  actionRow.style.display = "flex";
  actionRow.style.gap = "10px";
  actionRow.style.justifyContent = "flex-end";
  actionRow.style.marginTop = "12px";

  for (const a of actions) {
    const b = document.createElement("button");
    b.textContent = a.label;
    if (a.variant === "primary") b.className = "primary";
    if (a.variant === "danger") b.className = "danger";
    b.addEventListener("click", a.onClick);
    actionRow.appendChild(b);
  }

  sheet.appendChild(h);
  sheet.appendChild(contentNode);
  sheet.appendChild(actionRow);
  overlay.appendChild(sheet);

  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) overlay.remove();
  });

  return overlay;
}
