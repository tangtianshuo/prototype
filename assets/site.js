const root = document.body.dataset.root;
const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#main-nav");

const expanders = [...navigation.querySelectorAll(".nav-expander")];
let activeExpander;

function closeDropdown() {
  if (!activeExpander) return;
  activeExpander.setAttribute("aria-expanded", "false");
  document.getElementById(activeExpander.getAttribute("aria-controls")).hidden = true;
  activeExpander = undefined;
}

function closeMenu() {
  closeDropdown();
  navigation.removeAttribute("data-open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation");
}

menuToggle.addEventListener("click", () => {
  if (navigation.hasAttribute("data-open")) {
    closeMenu();
    return;
  }
  navigation.setAttribute("data-open", "");
  menuToggle.setAttribute("aria-expanded", "true");
  menuToggle.setAttribute("aria-label", "Close navigation");
});

for (const expander of expanders) {
  expander.addEventListener("click", () => {
    const willOpen = activeExpander !== expander;
    closeDropdown();
    if (!willOpen) return;
    activeExpander = expander;
    expander.setAttribute("aria-expanded", "true");
    document.getElementById(expander.getAttribute("aria-controls")).hidden = false;
  });
}

navigation.addEventListener("focusout", (event) => {
  if (event.relatedTarget && !navigation.contains(event.relatedTarget)) closeDropdown();
});
document.addEventListener("click", (event) => {
  if (event.target.closest(".header")) return;
  closeMenu();
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (activeExpander) {
    const expander = activeExpander;
    closeDropdown();
    expander.focus();
  } else if (navigation.hasAttribute("data-open")) {
    closeMenu();
    menuToggle.focus();
  }
});

const search = document.querySelector(".search-dialog");
const searchInput = document.querySelector("#site-search");
const searchStatus = document.querySelector("#search-status");
const searchResults = document.querySelector("#search-results");

function normalized(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

function renderSearch() {
  const query = normalized(searchInput.value);
  searchResults.replaceChildren();
  if (!query) {
    searchStatus.textContent = "Search by model, aircraft family, application or resource.";
    return;
  }
  const records = window.uavivoSearch || [];
  const matches = records
    .filter(({ title, text }) => normalized(title + " " + text).includes(query))
    .sort((first, second) => Number(normalized(second.title).startsWith(query)) - Number(normalized(first.title).startsWith(query)));
  searchStatus.textContent = matches.length > 12
    ? `Showing 12 of ${matches.length} results. Narrow your search to see a specific aircraft or page.`
    : matches.length ? `${matches.length} result${matches.length === 1 ? "" : "s"}` : "No results. Try a different search.";
  for (const item of matches.slice(0, 12)) {
    const row = document.createElement("li");
    const link = document.createElement("a");
    const name = document.createElement("strong");
    const type = document.createElement("small");
    link.href = root + item.url;
    name.textContent = item.title;
    type.textContent = item.type;
    link.append(name, type);
    row.append(link);
    searchResults.append(row);
  }
}

document.querySelector("[data-search-open]").addEventListener("click", () => {
  closeMenu();
  renderSearch();
  search.showModal();
  searchInput.focus();
});
searchInput.addEventListener("input", renderSearch);
search.addEventListener("click", (event) => {
  if (event.target !== search) return;
  const bounds = search.getBoundingClientRect();
  const inside = event.clientX >= bounds.left && event.clientX <= bounds.right
    && event.clientY >= bounds.top && event.clientY <= bounds.bottom;
  if (!inside) search.close();
});

const catalog = document.querySelector(".catalog");
const params = new URLSearchParams(location.search);
if (catalog) {
  const cards = [...catalog.querySelectorAll("[data-product]")];
  const filters = [...catalog.querySelectorAll("[data-filter]")];
  const modelInput = catalog.querySelector("#filter-products");
  const count = catalog.querySelector("#catalog-count");
  const empty = catalog.querySelector("#catalog-empty");
  const initialFamily = params.get("family");
  let family = filters.some((button) => button.dataset.filter === initialFamily) ? initialFamily : "all";

  function filterCatalog() {
    const query = normalized(modelInput.value);
    let visible = 0;
    for (const card of cards) {
      const matchesFamily = family === "all" || card.dataset.family === family;
      card.hidden = !matchesFamily || !normalized(card.dataset.product).includes(query);
      visible += Number(!card.hidden);
    }
    for (const button of filters) button.setAttribute("aria-pressed", String(button.dataset.filter === family));
    count.textContent = `${visible} aircraft`;
    empty.hidden = visible !== 0;
  }

  function selectFamily(value) {
    family = value;
    if (value === "all") params.delete("family");
    else params.set("family", value);
    if (location.protocol !== "file:") {
      const url = new URL(location.href);
      url.search = params.toString();
      history.replaceState(null, "", url);
    }
    filterCatalog();
  }

  for (const button of filters) button.addEventListener("click", () => selectFamily(button.dataset.filter));
  modelInput.addEventListener("input", filterCatalog);
  catalog.querySelector("[data-filter-reset]").addEventListener("click", () => {
    modelInput.value = "";
    selectFamily("all");
    modelInput.focus();
  });
  filterCatalog();
}

const inquiry = document.querySelector("#inquiry-form");
if (inquiry) {
  const model = inquiry.elements.namedItem("model");
  const requestedModel = params.get("model");
  const product = window.uavivoSearch.find(item => item.type === "Aircraft" && normalized(item.title) === normalized(requestedModel || ""));
  if (product) model.value = product.title;
  else if (params.get("topic") === "support") model.value = "Technical support";

  const draft = document.querySelector("#inquiry-draft");
  const draftText = document.querySelector("#draft-text");
  const mailLink = document.querySelector("#mail-draft");
  const draftStatus = document.querySelector("#draft-status");
  let prepared = "";

  inquiry.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(inquiry);
    const value = (key) => String(data.get(key) || "").trim();
    if (!value("name") || !value("message")) {
      const target = inquiry.elements.namedItem(!value("name") ? "name" : "message");
      target.setCustomValidity("Please enter a value.");
      target.reportValidity();
      return;
    }
    const subject = value("model") ? `UAVIVO inquiry – ${value("model")}` : "UAVIVO inquiry";
    const details = [`Name: ${value("name")}`, `Email: ${value("email")}`];
    if (value("company")) details.push(`Company: ${value("company")}`);
    if (value("phone")) details.push(`Phone: ${value("phone")}`);
    if (value("model")) details.push(`Aircraft or subject: ${value("model")}`);
    prepared = details.join("\n") + "\n\n" + value("message");
    draftText.textContent = prepared;
    mailLink.href = `mailto:sales@uavivo.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(prepared)}`;
    draftStatus.textContent = "";
    draft.hidden = false;
    mailLink.focus();
  });

  inquiry.addEventListener("input", (event) => {
    event.target.setCustomValidity?.("");
    draft.hidden = true;
  });
  document.querySelector("#copy-draft").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(prepared);
      draftStatus.textContent = "Message copied.";
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(draftText);
      selection.removeAllRanges();
      selection.addRange(range);
      draftStatus.textContent = "The message is selected. Use your device’s copy command.";
    }
  });
}
