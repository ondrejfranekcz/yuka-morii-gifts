"use strict";
const $ = selector => document.querySelector(selector);
const grid = $("#grid");
const detail = $("#detail");
const key = id => "morii-gifts:v1:" + id;
const priceFormat = new Intl.NumberFormat("cs-CZ", { style: "currency", currency: "EUR" });
const rate = 24.39;
const czkFormat = new Intl.NumberFormat("cs-CZ", {
  style: "currency", currency: "CZK", maximumFractionDigits: 0
});
const cards = catalog.cards.map(([id, name, set, product, price]) => ({
  id, name, set, product, price, number: id.split("-")[1],
  czk: Math.round(price * rate),
  condition: id.startsWith("hgss1-") ? "EX" : "GD"
}));
$("#rate").textContent = "Pevný kurz 1 € = " + rate.toLocaleString("cs-CZ") + " Kč";
$("#guideDate").dateTime = catalog.date;
$("#guideDate").textContent = new Date(catalog.date).toLocaleDateString("cs-CZ", {timeZone:"UTC"});

const bought = new Set();
let budget = "any";
let filter = "all";

function readChecks() {
  try {
    for (const {id} of cards) {
      if (localStorage.getItem(key(id)) === "yes") bought.add(id);
      else bought.delete(id);
    }
  } catch {
    $("#warning").hidden = false;
  }
}
function update() {
  $("#count").textContent = "Koupeno " + bought.size + " z " + cards.length;
  $("progress").max = cards.length;
  $("progress").value = bought.size;
  let visible = 0;
  for (const tile of grid.children) {
    const done = bought.has(tile.dataset.id);
    tile.classList.toggle("done", done);
    tile.querySelector("input").checked = done;
    tile.hidden = (filter === "open" && done) || (filter === "done" && !done) ||
      (budget !== "any" && budget !== tile.dataset.band);
    if (!tile.hidden) visible++;
  }
  $("#results").textContent = "Zobrazeno " + visible + " z " + cards.length;
  $("#empty").hidden = visible > 0;
  if (budget !== "any") {
    $("#empty").textContent = "Žádná karta neodpovídá výběru. Zkus jiné cenové rozmezí nebo stav nákupu.";
    return;
  }
  $("#empty").textContent = filter === "done" ? "Zatím tu nic není. Po nákupu zaškrtni u karty Koupeno." : "Všechny karty už jsou koupené!";
}
function makeTile(card, index) {
  const {id, name, set, number, condition, product, price} = card;
  const tile = $("#tile").content.firstElementChild.cloneNode(true);
  tile.dataset.id = id;
  tile.dataset.band = card.czk < 300 ? "low" : card.czk <= 500 ? "mid" : "high";
  const edition = set + " · #" + number;
  const label = name + ", " + edition;
  const image = tile.querySelector("img");
  image.src = "cards/" + id + ".webp";
  if (index >= 8) image.loading = "lazy";
  tile.querySelector("h2").textContent = name;
  tile.querySelector(".edition").textContent = edition;
  const badge = tile.querySelector(".badge");
  badge.textContent = "EN · " + condition + "+";
  badge.title = "Anglicky, stav " + (condition === "EX" ? "Excellent" : "Good") + " nebo lepší";
  tile.querySelector(".czk").textContent = "≈ " + czkFormat.format(card.czk);
  tile.querySelector(".eur").textContent = priceFormat.format(price);
  const sellers = tile.querySelector(".sellers");
  const url = new URL("https://www.cardmarket.com/en/Pokemon/Products");
  url.search = new URLSearchParams({
    idProduct: product, language: 1, minCondition: condition === "EX" ? 3 : 4,
    isSigned: "N", isAltered: "N"
  });
  const all = sellers.querySelector(".worldwide");
  all.href = url.href;
  all.setAttribute("aria-label", "Všichni prodejci na Cardmarketu – " + label);
  url.searchParams.set("sellerCountry", "6"); // Czech Republic
  const local = sellers.querySelector(".local");
  local.href = url.href;
  local.setAttribute("aria-label", "Prodejci z Česka na Cardmarketu – " + label);
  const preview = tile.querySelector(".preview");
  preview.setAttribute("aria-label", "Zvětšit kartu " + label);
  preview.onclick = () => {
    $("#title").textContent = name;
    $("#detail .edition").textContent = edition;
    $("#detail img").src = image.src;
    $("#detail img").alt = label;
    $("#detailPrice").replaceChildren(tile.querySelector(".price").cloneNode(true));
    $("#spec").textContent = "Anglicky · " + condition + " nebo lepší · bez podpisu a úprav";
    $("#detailLinks").replaceChildren(sellers.cloneNode(true));
    detail.showModal();
  };
  const box = tile.querySelector("input");
  box.setAttribute("aria-label", "Koupeno – " + label);
  box.onchange = () => {
    const checked = box.checked;
    if (checked) bought.add(id);
    else bought.delete(id);
    try {
      if (checked) localStorage.setItem(key(id), "yes");
      else localStorage.removeItem(key(id));
    } catch {
      $("#warning").hidden = false;
    }
    update();
    if (tile.hidden) $('.filters [aria-pressed="true"]').focus({preventScroll:true});
  };
  return tile;
}
const orders = {
  price: (a,b) => a.price - b.price,
  name: (a,b) => a.name.localeCompare(b.name, "cs") || a.number - b.number,
  set: (a,b) => a.set.localeCompare(b.set, "cs") || a.number - b.number
};
function render() {
  const list = [...cards];
  const compare = orders[$("#sort").value];
  if (compare) list.sort(compare);
  grid.replaceChildren(...list.map(makeTile));
  update();
}
function bindFilter(group, select) {
  for (const button of group.querySelectorAll("button")) {
    button.onclick = () => {
      group.querySelector('[aria-pressed="true"]').setAttribute("aria-pressed", "false");
      button.setAttribute("aria-pressed", "true");
      select(button.dataset);
      update();
    };
  }
}
bindFilter($(".filters"), data => { filter = data.filter; });
bindFilter($(".budget"), data => { budget = data.budget; });
$("#sort").onchange = render;
$("#guideButton").onclick = () => $("#guide").showModal();
for (const dialog of document.querySelectorAll("dialog")) {
  dialog.querySelector(".close").onclick = () => dialog.close();
  dialog.onclick = event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  };
}
window.addEventListener("storage", () => { readChecks(); update(); });
window.addEventListener("pageshow", () => { if ($("#warning").hidden) readChecks(); update(); });
readChecks();
render();
