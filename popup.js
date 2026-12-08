const ocultar = document.getElementById("ocultar");
const color = document.getElementById("color");

chrome.storage.local.get({ ocultar: false, color: "#ff0000" }).then((o) => {
  ocultar.checked = o.ocultar;
  color.value = o.color;
});

ocultar.addEventListener("change", () => chrome.storage.local.set({ ocultar: ocultar.checked }));
color.addEventListener("input", () => chrome.storage.local.set({ color: color.value }));
