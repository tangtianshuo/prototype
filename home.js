"use strict";

const grid = find("#product-grid");
const filters = find("#capacity-filters");
const mobileFilter = find("#catalog-filter");
const query = find("#catalog-query");
const sort = find("#catalog-sort");
const catalogCount = find("#catalog-count");
const noProducts = find("#no-products");
const catalogActions = find("#catalog-actions");
const more = find("#show-more");
const showAll = find("#show-all");
const firstPage = 8;
const pageIncrement = 12;
let selectedFilter = "";
let displayed = 0;
let matching = [];

const searchText = new Map(models.map(model => {
  const variants = model.variants.map(entry => entry.label);
  const synonym = { Dino: "dinosaur", Rabbit: "bunny", "Little Bunny": "rabbit" }[model.character] || "";
  return [model.id, [
    nameOf(model), codeOf(model), descriptorOf(model), familyOf(model),
    model.capacity ? model.capacity + "ml" : "", synonym, ...model.sourceNames, ...variants
  ].join(" ").toLowerCase()];
}));

const filterLabels = [
  ["", "All products"],
  ...Object.keys(capacities).map(capacity => [capacity, capacity + " mL"]),
  ["coffee", "Coffee cups"],
  ["plastic", "Plastic bottles"]
];
for (const [filter, label] of filterLabels) {
  const button = document.createElement("button");
  button.className = "filter-chip";
  button.type = "button";
  button.dataset.filter = filter;
  button.textContent = label;
  filters.append(button);
  mobileFilter.add(new Option(label, filter));
}

function displayProducts(limit, moveFocus = false) {
  const from = displayed;
  const to = Math.min(limit, matching.length);
  const fragment = document.createDocumentFragment();
  for (const model of matching.slice(from, to)) fragment.append(makeCard(model));
  const focusLink = moveFocus ? find("a", fragment) : null;
  grid.append(fragment);
  displayed = to;
  const remaining = matching.length - displayed;
  const label = matching.length === 1 ? "product" : "products";
  catalogCount.textContent = matching.length
    ? "Showing " + displayed + " of " + matching.length + " " + label
    : "0 products";
  catalogActions.hidden = remaining === 0;
  showAll.hidden = remaining <= pageIncrement;
  more.textContent = "Show " + Math.min(pageIncrement, remaining) + " more";
  showAll.textContent = "Show all " + matching.length;
  noProducts.hidden = matching.length !== 0;
  const catalog = { filter: selectedFilter, query: query.value, sort: sort.value, count: displayed };
  history.replaceState({ ...history.state, catalog }, "");
  if (focusLink) focusLink.focus();
}

function applyFilters(limit = firstPage) {
  const terms = query.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  matching = models.filter(model =>
    (!selectedFilter || (model.category || String(model.capacity)) === selectedFilter) &&
    terms.every(term => searchText.get(model.id).includes(term))
  );
  if (sort.value === "smallest") matching.sort((a, b) => (a.capacity ?? Infinity) - (b.capacity ?? Infinity));
  if (sort.value === "largest") matching.sort((a, b) => (b.capacity ?? 0) - (a.capacity ?? 0));
  if (sort.value === "name") matching.sort((a, b) => nameOf(a).localeCompare(nameOf(b)));
  all(".filter-chip", filters).forEach(button =>
    button.setAttribute("aria-pressed", String(button.dataset.filter === selectedFilter))
  );
  mobileFilter.value = selectedFilter;
  grid.replaceChildren();
  displayed = 0;
  displayProducts(limit);
}

filters.addEventListener("click", event => {
  const filter = event.target.closest("button[data-filter]");
  if (!filter) return;
  selectedFilter = filter.dataset.filter;
  applyFilters();
});
mobileFilter.addEventListener("change", () => {
  selectedFilter = mobileFilter.value;
  applyFilters();
});
query.addEventListener("input", () => applyFilters());
sort.addEventListener("change", () => applyFilters());
more.addEventListener("click", () => displayProducts(displayed + pageIncrement, true));
showAll.addEventListener("click", () => displayProducts(matching.length, true));
find("#reset-catalog").addEventListener("click", () => {
  selectedFilter = "";
  query.value = "";
  sort.value = "featured";
  applyFilters();
  query.focus();
});
const carousel = find(".review-carousel");
const slides = all(".review-slide", carousel);
const dots = all(".review-dot", carousel);
let review = 0;
let swipe;

function selectReview(index) {
  review = (index + slides.length) % slides.length;
  for (const [i, slide] of slides.entries()) {
    slide.hidden = i !== review;
    if (i === review) dots[i].setAttribute("aria-current", "true");
    else dots[i].removeAttribute("aria-current");
  }
}

find("#review-prev").addEventListener("click", () => selectReview(review - 1));
find("#review-next").addEventListener("click", () => selectReview(review + 1));
dots.forEach((dot, index) => dot.addEventListener("click", () => selectReview(index)));
carousel.addEventListener("keydown", event => {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  selectReview(review + (event.key === "ArrowLeft" ? -1 : 1));
});
carousel.addEventListener("pointerdown", event => {
  if (event.pointerType === "touch" && !event.target.closest("button")) swipe = { x: event.clientX, y: event.clientY };
});
carousel.addEventListener("pointerup", event => {
  if (!swipe) return;
  const dx = event.clientX - swipe.x;
  const dy = event.clientY - swipe.y;
  if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.35) selectReview(review + (dx > 0 ? -1 : 1));
  swipe = null;
});
carousel.addEventListener("pointercancel", () => { swipe = null; });

const savedCatalog = history.state?.catalog;
query.value = new URLSearchParams(location.search).get("q") || "";
if (savedCatalog) {
  selectedFilter = savedCatalog.filter;
  query.value = savedCatalog.query;
  sort.value = savedCatalog.sort;
}
applyFilters(Math.max(firstPage, savedCatalog?.count || 0));
enableQuickAdd(grid);

function followLegacyProductLink() {
  const legacyModel = location.hash.startsWith("#product/") && modelIndex.get(location.hash.slice(9));
  if (legacyModel) location.replace(productUrl(legacyModel));
}

window.addEventListener("hashchange", followLegacyProductLink);
followLegacyProductLink();
