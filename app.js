"use strict";
const $ = selector => document.querySelector(selector);
const grid = $("#grid");
const detail = $("#detail");
const key = id => "morii-gifts:v1:" + id;
const priceFormat = new Intl.NumberFormat("cs-CZ", { style: "currency", currency: "EUR" });
const bought = new Set();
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
    tile.hidden = (filter === "open" && done) || (filter === "done" && !done);
    if (!tile.hidden) visible++;
  }
  $("#empty").hidden = visible > 0;
  $("#empty").textContent = filter === "done" ? "Zatím tu nic není. Po nákupu zaškrtni u karty Koupeno." : "Všechny karty už jsou koupené!";
}
function makeTile(card, index) {
  const {id, name, set, number, condition, product, price} = card;
  const tile = $("#tile").content.firstElementChild.cloneNode(true);
  tile.dataset.id = id;
  const edition = set + " · #" + number;
  const label = name + ", " + edition;
  const image = tile.querySelector("img");
  image.src = "cards/" + id + ".webp";
  if (index >= 8) image.loading = "lazy";
  tile.querySelector("h2").textContent = name;
  tile.querySelector(".edition").textContent = edition;
  tile.querySelector(".price").textContent = "≈ " + priceFormat.format(price);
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
    if (tile.hidden) $('[aria-pressed="true"]').focus({preventScroll:true});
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
for (const button of document.querySelectorAll("[data-filter]")) {
  button.onclick = () => {
    $('[aria-pressed="true"]').setAttribute("aria-pressed", "false");
    button.setAttribute("aria-pressed", "true");
    filter = button.dataset.filter;
    update();
  };
}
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
