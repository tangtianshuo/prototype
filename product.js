"use strict";

const detail = find("#product-detail");
const params = new URLSearchParams(location.search);
const model = modelIndex.get(params.get("id") ?? "450-zdbd-1004");

if (model) {
  renderProduct(model);
  renderRelatedProducts(model);
} else {
  document.title = "Product not found — poenyhome";
  find("#product-crumb").textContent = "Product not found";
  find("#product-missing").hidden = false;
}

function renderProduct(model) {
  const title = nameOf(model);
  document.title = title + " — poenyhome";
  find('meta[name="description"]').content = "View photos and options for the " + title + " and add it to your poenyhome inquiry.";
  find("#product-crumb").textContent = title;
  find("#detail-title").textContent = title;
  find("#detail-family").textContent = familyOf(model);
  find("#detail-code").textContent = model.sku ? "Model " + model.sku : codeOf(model);
  const note = find("#detail-note");
  note.textContent = model.note || "";
  note.hidden = !model.note;

  const variantSelect = find("#detail-variant");
  const quantityInput = find("#detail-quantity");
  const photo = find("#detail-photo");
  const galleryControls = find("#gallery-controls");
  const thumbnails = find("#photo-thumbnails");
  const photoCount = find("#photo-count");
  const detailSpecs = find("#detail-specs");
  const addedMessage = find("#detail-added");
  const dimensions = { 200: "8 × 8 × 12 cm", 450: "7.5 × 7.5 × 22 cm", 560: "8 × 8 × 23 cm", 650: "8 × 12.5 × 21 cm" };
  let photoIndex = 0;

  variantSelect.replaceChildren(...model.variants.map(option => new Option(option.label, option.id)));
  const optionId = new URLSearchParams(location.hash.slice(1)).get("variant") || params.get("variant");
  const initialOption = model.variants.find(option => option.id === optionId);
  if (initialOption) variantSelect.value = initialOption.id;

  function currentVariant() {
    return variantIndex.get(variantSelect.value).variant;
  }

  function showPhoto(index) {
    const variant = currentVariant();
    const { pictures } = variant;
    photoIndex = (index + pictures.length) % pictures.length;
    photo.src = pictures[photoIndex];
    photo.alt = title + ", " + variant.label + ", photo " + (photoIndex + 1);
    photoCount.textContent = (photoIndex + 1) + " / " + pictures.length;
    all("button", thumbnails).forEach((button, i) => {
      button.setAttribute("aria-pressed", String(i === photoIndex));
    });
  }

  function setOption() {
    const variant = currentVariant();
    const multiplePhotos = variant.pictures.length > 1;
    galleryControls.hidden = !multiplePhotos;
    thumbnails.hidden = !multiplePhotos;
    thumbnails.replaceChildren();
    if (multiplePhotos) {
      variant.pictures.forEach((source, i) => {
        const thumb = document.createElement("button");
        thumb.type = "button";
        thumb.setAttribute("aria-label", "Show product photo " + (i + 1));
        const image = new Image();
        image.src = source;
        image.alt = "";
        thumb.append(image);
        thumb.addEventListener("click", () => showPhoto(i));
        thumbnails.append(thumb);
      });
    }
    showPhoto(0);
    addedMessage.hidden = true;

    const specs = model.capacity
      ? [["Capacity", sizeOf(model)], ["Construction", "Double-wall stainless steel"]]
      : [["Capacity", "Confirm in inquiry"], ["Catalog listing", "Photo reference"]];
    if (dimensions[model.capacity]) specs.push(["Family dimensions", dimensions[model.capacity]]);
    if (variant.head) specs.push(["Character cap", variant.head]);
    if (variant.color) specs.push(["Listed color", variant.color]);
    detailSpecs.replaceChildren(...specs.map(([term, value]) => {
      const row = document.createElement("div");
      const dt = document.createElement("dt");
      const dd = document.createElement("dd");
      dt.textContent = term;
      dd.textContent = value;
      row.append(dt, dd);
      return row;
    }));
  }

  variantSelect.addEventListener("change", () => {
    setOption();
    const url = new URL(location.href);
    if (url.protocol === "file:") url.hash = new URLSearchParams({ variant: variantSelect.value });
    else if (variantSelect.value === model.variants[0].id) url.searchParams.delete("variant");
    else url.searchParams.set("variant", variantSelect.value);
    history.replaceState(history.state, "", url);
  });
  find("#photo-prev").addEventListener("click", () => showPhoto(photoIndex - 1));
  find("#photo-next").addEventListener("click", () => showPhoto(photoIndex + 1));
  find("#detail-form").addEventListener("submit", event => {
    event.preventDefault();
    const quantity = quantityInput.valueAsNumber;
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > maxQuantity) return;
    const added = addToCart(currentVariant().id, quantity);
    addedMessage.hidden = false;
    addedMessage.textContent = added
      ? formatNumber(added) + (added === 1 ? " unit" : " units") + " added to your inquiry."
      : "This option is at the quantity limit.";
  });

  setOption();
  detail.hidden = false;
}

function renderRelatedProducts(model) {
  const alternatives = models.filter(candidate => candidate !== model && (
    model.capacity ? candidate.capacity === model.capacity : candidate.category === model.category
  )).slice(0, 4);
  if (!alternatives.length) return;
  const grid = find("#related-grid");
  grid.append(...alternatives.map(makeCard));
  enableQuickAdd(grid);
  find("#related-products").hidden = false;
}
