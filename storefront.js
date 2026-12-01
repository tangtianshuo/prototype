"use strict";

const { capacities, models } = window.MossformCatalog;
const find = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => [...root.querySelectorAll(selector)];
const modelIndex = new Map(models.map(model => [model.id, model]));
const variantIndex = new Map(models.flatMap(model => model.variants.map(variant => [variant.id, { model, variant }])));
const formatNumber = new Intl.NumberFormat("en-US").format;
const familyOf = model => model.family || capacities[model.capacity];
const nameOf = model => model.name || model.character + " " + familyOf(model);
const sizeOf = model => model.capacity ? model.capacity + " mL" : "";
const codeOf = model => model.sku || "Photo ref. " + model.ref;
const descriptorOf = model => sizeOf(model) || familyOf(model);
function productUrl(model) {
  return "product.html?" + new URLSearchParams({ id: model.id }).toString();
}

const header = find(".site-header");
const nav = find("#primary-nav");
const menu = find(".menu-toggle");
const menuBreakpoint = matchMedia("(max-width: 45rem)");

function setMenu(open) {
  nav.classList.toggle("is-open", open);
  menu.setAttribute("aria-expanded", String(open));
  menu.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  find("use", menu).setAttribute("href", open ? "#icon-close" : "#icon-menu");
}

menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") !== "true"));
menuBreakpoint.addEventListener("change", () => setMenu(false));
nav.addEventListener("click", event => {
  const link = event.target.closest("a");
  if (!link || !menuBreakpoint.matches) return;
  setMenu(false);
  menu.focus({ preventScroll: true });
});
document.addEventListener("click", event => {
  if (!header.contains(event.target)) setMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menu.focus();
  }
});

function makeCard(model) {
  const card = find("#product-card-template").content.firstElementChild.cloneNode(true);
  const link = find("a", card);
  const photo = find("img", card);
  const add = find(".card-add", card);
  const title = nameOf(model);
  card.dataset.model = model.id;
  card.dataset.family = model.category || model.capacity;
  link.href = productUrl(model);
  link.setAttribute("aria-label", title + ", " + descriptorOf(model) + ", " + codeOf(model));
  photo.src = model.variants[0].pictures[0];
  find(".product-kicker", card).textContent = descriptorOf(model);
  find("h3", card).textContent = title;
  find(".product-code", card).textContent = codeOf(model) +
    (model.variants.length > 1 ? " · " + model.variants.length + " options" : "");
  add.setAttribute("aria-label", (model.variants.length > 1 ? "Choose options for " : "Add to inquiry: ") + title + ", " + codeOf(model));
  if (model.variants.length > 1) {
    const optionLink = document.createElement("a");
    optionLink.className = add.className;
    optionLink.href = link.href;
    optionLink.setAttribute("aria-label", add.getAttribute("aria-label"));
    optionLink.append(...add.children);
    find("span", optionLink).textContent = "Choose options";
    find("use", optionLink).setAttribute("href", "#icon-next");
    add.replaceWith(optionLink);
  } else {
    add.dataset.quickAdd = model.variants[0].id;
  }
  return card;
}

function enableQuickAdd(grid) {
  grid.addEventListener("click", event => {
    const button = event.target.closest("[data-quick-add]");
    if (!button) return;
    const { model, variant } = variantIndex.get(button.dataset.quickAdd);
    const increment = addToCart(variant.id, 1);
    showToast(increment ? nameOf(model) + " added to inquiry." : "This option is at the quantity limit.");
  });
}

const maxQuantity = 999999;
const storageKey = "mossform-inquiry-v1";
const cart = new Map();
const bag = find("#inquiry-cart");
const bagToggle = find(".bag-toggle");
const bagCount = find(".bag-count");
const cartItems = find("#cart-items");
const cartItemTemplate = find("#cart-item-template");
const empty = find("#empty-bag");
const summary = find("#bag-summary");
const total = find("#bag-total");
const prepare = find("#prepare-inquiry");
const form = find("#inquiry-form");
const result = find("#inquiry-text");
const exportStatus = find("#export-status");
const stages = { cart: find("#cart-stage"), form: find("#form-stage"), result: find("#result-stage") };
const toast = find("#toast");
let toastTimer;
let cartTrigger;

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
    cart.clear();
    if (!Array.isArray(saved)) return;
    for (const entry of saved) {
      if (!Array.isArray(entry)) continue;
      const [id, quantity] = entry;
      if (variantIndex.has(id) && Number.isInteger(quantity) && quantity >= 1 && quantity <= maxQuantity) cart.set(id, quantity);
    }
  } catch {
    // The prototype can use a temporary cart when browser storage is unavailable.
  }
}

function saveCart() {
  try {
    localStorage.setItem(storageKey, JSON.stringify([...cart]));
  } catch {
    // Retain the active cart in memory when storage is unavailable.
  }
}

function showToast(message) {
  toast.hidden = false;
  toast.textContent = message;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 3200);
}

function syncCartTotals() {
  const units = [...cart.values()].reduce((sum, quantity) => sum + quantity, 0);
  const lines = cart.size + (cart.size === 1 ? " selection" : " selections");
  bagCount.textContent = cart.size;
  bagToggle.setAttribute("aria-label", "Open inquiry cart, " + cart.size + (cart.size === 1 ? " item" : " items"));
  empty.hidden = cart.size > 0;
  summary.hidden = cart.size === 0;
  total.textContent = lines + " · " + formatNumber(units) + (units === 1 ? " unit" : " units");
}

function setCartQuantity(id, requested) {
  const previous = cart.get(id) || 0;
  const next = Math.max(1, Math.min(maxQuantity, requested));
  cart.set(id, next);
  syncCartTotals();
  saveCart();
  return next - previous;
}

function addToCart(id, quantity) {
  return setCartQuantity(id, (cart.get(id) || 0) + quantity);
}

function refreshCartLine(row, quantity) {
  find("input", row).value = quantity;
  const down = find('[data-adjust="-1"]', row);
  const up = find('[data-adjust="1"]', row);
  if (document.activeElement === down && quantity === 1) find("input", row).focus();
  if (document.activeElement === up && quantity === maxQuantity) find("input", row).focus();
  down.disabled = quantity === 1;
  up.disabled = quantity === maxQuantity;
}

function renderCartLines() {
  const fragment = document.createDocumentFragment();
  for (const [id, quantity] of cart) {
    const { model, variant } = variantIndex.get(id);
    const row = cartItemTemplate.content.firstElementChild.cloneNode(true);
    const label = nameOf(model);
    row.dataset.variant = id;
    find("img", row).src = variant.pictures[0];
    find("h3", row).textContent = label;
    find(".bag-variant", row).textContent = codeOf(model) + " · " + descriptorOf(model) + " · " + variant.label;
    find(".quantity", row).setAttribute("aria-label", label + " quantity");
    find("input", row).setAttribute("aria-label", "Quantity for " + label);
    find('[data-adjust="-1"]', row).setAttribute("aria-label", "Decrease quantity for " + label);
    find('[data-adjust="1"]', row).setAttribute("aria-label", "Increase quantity for " + label);
    find("[data-remove]", row).setAttribute("aria-label", "Remove " + label);
    refreshCartLine(row, quantity);
    fragment.append(row);
  }
  cartItems.replaceChildren(fragment);
}

function setStage(stage) {
  for (const [name, section] of Object.entries(stages)) section.hidden = name !== stage;
  bag.scrollTop = 0;
}

function openCart(event) {
  if (bag.open) return;
  cartTrigger = event.currentTarget;
  setMenu(false);
  setStage("cart");
  renderCartLines();
  bag.showModal();
}

bag.addEventListener("close", () => {
  if (cartTrigger?.isConnected && document.activeElement === document.body) {
    cartTrigger.focus({ preventScroll: true });
  }
  cartTrigger = null;
});

for (const button of all("[data-open-cart]")) button.addEventListener("click", openCart);
for (const button of all("[data-close-dialog]")) button.addEventListener("click", () => button.closest("dialog").close());
bag.addEventListener("click", event => {
  if (event.target === bag) bag.close();
});
const continueShopping = find("#continue-shopping");
if (find("#collection")) continueShopping.setAttribute("href", "#collection");
continueShopping.addEventListener("click", () => bag.close());

cartItems.addEventListener("change", event => {
  if (!event.target.matches("input")) return;
  const row = event.target.closest(".bag-line");
  const requested = event.target.valueAsNumber;
  if (Number.isInteger(requested)) setCartQuantity(row.dataset.variant, requested);
  refreshCartLine(row, cart.get(row.dataset.variant));
});
cartItems.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  const row = button.closest(".bag-line");
  const id = row.dataset.variant;
  if (button.hasAttribute("data-remove")) {
    const focus = find("[data-remove]", row.nextElementSibling || row.previousElementSibling || empty) || find("#continue-shopping");
    cart.delete(id);
    row.remove();
    syncCartTotals();
    saveCart();
    focus.focus();
    return;
  }
  setCartQuantity(id, cart.get(id) + Number(button.dataset.adjust));
  refreshCartLine(row, cart.get(id));
});

prepare.addEventListener("click", () => {
  setStage("form");
  find("#quote-name").focus();
});
for (const button of all("[data-cart-back]")) {
  button.addEventListener("click", () => {
    const next = button.dataset.cartBack;
    setStage(next);
    (next === "cart" ? prepare : find("#quote-name")).focus();
  });
}

form.addEventListener("submit", event => {
  event.preventDefault();
  if (!cart.size) return;
  const data = new FormData(form);
  const name = data.get("name").trim();
  const email = data.get("email").trim();
  const company = data.get("company").trim();
  const notes = data.get("message").trim();
  if (!name) {
    const input = find("#quote-name");
    input.setCustomValidity("Enter your name.");
    input.reportValidity();
    return;
  }
  const lines = [
    "poenyhome quote request",
    "",
    "Name: " + name,
    "Email: " + email
  ];
  if (company) lines.push("Company: " + company);
  lines.push("", "Requested products");
  for (const [id, quantity] of cart) {
    const { model, variant } = variantIndex.get(id);
    lines.push("- " + nameOf(model) + " | " + codeOf(model) + " | " + descriptorOf(model) +
      " | " + variant.label + " | " + formatNumber(quantity) + (quantity === 1 ? " unit" : " units"));
  }
  if (notes) lines.push("", "Notes", notes);
  result.value = lines.join("\n");
  exportStatus.textContent = "";
  setStage("result");
  find("#copy-inquiry").focus();
});
find("#quote-name").addEventListener("input", event => event.target.setCustomValidity(""));
find("#copy-inquiry").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(result.value);
    exportStatus.textContent = "Inquiry copied.";
  } catch {
    result.focus();
    result.select();
    exportStatus.textContent = "Text selected. Use your device’s copy command.";
  }
});
find("#download-inquiry").addEventListener("click", () => {
  const link = document.createElement("a");
  const url = URL.createObjectURL(new Blob([result.value], { type: "text/plain;charset=utf-8" }));
  link.href = url;
  link.download = "poenyhome-quote-request.txt";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  exportStatus.textContent = "Inquiry file prepared.";
});

function refreshStoredCart() {
  loadCart();
  syncCartTotals();
  if (bag.open) renderCartLines();
}

window.addEventListener("pageshow", event => {
  if (event.persisted) refreshStoredCart();
});
window.addEventListener("storage", event => {
  if (event.key === storageKey || event.key === null) refreshStoredCart();
});
refreshStoredCart();
