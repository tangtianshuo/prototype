'use strict';

document.documentElement.classList.add('js');

const menu = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.site-nav');

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  navigation.classList.toggle('is-open', open);
}

menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
navigation.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});

function searchTerms(value) {
  return value.toLowerCase().trim().split(/\s+/).filter(Boolean);
}

function matchesTerms(text, terms) {
  const normalized = text.toLowerCase();
  return terms.every(term => normalized.includes(term));
}

for (const switcher of document.querySelectorAll('[data-switcher]')) {
  const controls = [...switcher.querySelectorAll('[data-choice]')];
  const previews = [...switcher.querySelectorAll('[data-preview]')];
  const status = switcher.querySelector('[data-choice-status]');

  switcher.querySelectorAll('[data-choice-fallback]').forEach(link => { link.hidden = true; });
  for (const control of controls) {
    control.hidden = false;
    control.addEventListener('click', () => {
      if (control.getAttribute('aria-pressed') === 'true') return;

      const activeId = control.getAttribute('aria-controls');
      for (const choice of controls) {
        choice.setAttribute('aria-pressed', String(choice === control));
      }
      for (const preview of previews) {
        const selected = preview.id === activeId;
        preview.hidden = !selected;
        preview.classList.toggle('just-selected', selected);
        if (selected) status.textContent = `Showing ${preview.dataset.previewName}`;
      }
    });
  }
}

const quickSearch = document.querySelector('[data-quick-search]');
if (quickSearch) {
  const field = quickSearch.elements.q;
  const resultBlock = quickSearch.querySelector('[data-quick-matches]');
  const countLabel = quickSearch.querySelector('[data-quick-count]');
  const status = quickSearch.querySelector('[data-quick-status]');
  const results = [...quickSearch.querySelectorAll('[data-quick-result]')];
  quickSearch.querySelector('[data-examples]').hidden = false;

  function searchParts() {
    const terms = searchTerms(field.value);
    resultBlock.hidden = terms.length === 0;
    if (resultBlock.hidden) {
      countLabel.textContent = '';
      status.textContent = '';
      return;
    }

    let count = 0;
    for (const result of results) {
      result.hidden = !matchesTerms(result.dataset.search, terms);
      if (!result.hidden) count++;
    }
    const message = count > 0
      ? `${count} sample ${count === 1 ? 'match' : 'matches'}`
      : 'No sample matches. Try a different part number or vehicle.';
    countLabel.textContent = message;
    status.textContent = message;
  }

  field.addEventListener('input', searchParts);
  for (const example of quickSearch.querySelectorAll('[data-search-sample]')) {
    example.addEventListener('click', () => {
      field.value = example.dataset.searchSample;
      field.focus();
      searchParts();
    });
  }
  searchParts();
}

const params = new URLSearchParams(location.search);
const catalog = document.querySelector('[data-catalog]');
if (catalog) {
  const search = catalog.elements.q;
  const category = catalog.elements.category;
  const cards = Array.from(document.querySelectorAll('[data-product]'));
  const count = document.querySelector('[data-result-count]');
  const empty = document.querySelector('[data-empty]');
  search.value = (params.get('q') ?? '').slice(0, search.maxLength);
  const initialCategory = params.get('category');
  if (cards.some(card => card.dataset.category === initialCategory)) {
    category.value = initialCategory;
  }

  function updateResults() {
    const terms = searchTerms(search.value);
    let visible = 0;
    for (const card of cards) {
      const matchesCategory = !category.value || category.value === card.dataset.category;
      const matchesSearch = matchesTerms(card.dataset.search, terms);
      card.hidden = !(matchesCategory && matchesSearch);
      if (!card.hidden) visible++;
    }
    count.textContent = visible === 1 ? '1 product' : `${visible} products`;
    empty.hidden = visible !== 0;
  }

  catalog.addEventListener('input', updateResults);
  catalog.addEventListener('change', updateResults);
  catalog.addEventListener('submit', event => {
    event.preventDefault();
    updateResults();
  });
  for (const button of document.querySelectorAll('[data-reset]')) {
    button.addEventListener('click', () => {
      search.value = '';
      category.value = '';
      updateResults();
      search.focus();
    });
  }
  updateResults();
}

const quote = document.querySelector('[data-quote]');
if (quote) {
  const { product } = quote.elements;
  const selection = params.get('product');
  if (Array.from(product.options).some(option => option.value === selection)) {
    product.value = selection;
  }

  const fields = Array.from(quote.querySelectorAll('[aria-describedby]'));
  const errorSummary = document.querySelector('[data-error-summary]');
  const success = document.querySelector('[data-quote-success]');
  const summary = document.querySelector('[data-quote-summary]');

  function validate(field) {
    const message = field.required && !field.value.trim() && !field.validity.badInput
      ? 'This field is required.'
      : field.validationMessage;
    const error = document.getElementById(field.getAttribute('aria-describedby'));
    field.setAttribute('aria-invalid', String(Boolean(message)));
    error.textContent = message;
    error.hidden = !message;
    return message;
  }

  for (const field of fields) {
    field.addEventListener('blur', () => validate(field));
    field.addEventListener('input', () => {
      if (field.getAttribute('aria-invalid') === 'true') validate(field);
      errorSummary.hidden = true;
    });
  }

  quote.addEventListener('submit', event => {
    event.preventDefault();
    const issues = fields.map(field => [field, validate(field)]).filter(([, message]) => message);
    if (issues.length) {
      const title = document.createElement('strong');
      title.textContent = 'Review the following fields';
      const list = document.createElement('ul');
      for (const [field, message] of issues) {
        const item = document.createElement('li');
        const link = document.createElement('a');
        link.href = `#${field.id}`;
        const label = field.labels[0].textContent.replace(/\s*\*$/, '');
        link.textContent = `${label} — ${message}`;
        link.addEventListener('click', event => {
          event.preventDefault();
          field.focus();
        });
        item.append(link);
        list.append(item);
      }
      errorSummary.replaceChildren(title, list);
      errorSummary.hidden = false;
      errorSummary.focus();
      return;
    }

    summary.replaceChildren();
    for (const field of quote.querySelectorAll('input, select, textarea')) {
      const value = field.tagName === 'SELECT' ? field.selectedOptions[0].textContent : field.value.trim();
      if (!value) continue;
      const row = document.createElement('div');
      const label = document.createElement('dt');
      const answer = document.createElement('dd');
      label.textContent = field.labels[0].textContent.replace(/\s*\*$/, '');
      answer.textContent = value;
      row.append(label, answer);
      summary.append(row);
    }
    errorSummary.hidden = true;
    quote.hidden = true;
    success.hidden = false;
    success.focus();
  });

  document.querySelector('[data-edit-inquiry]').addEventListener('click', () => {
    success.hidden = true;
    quote.hidden = false;
    quote.elements.name.focus();
  });

  quote.noValidate = true;
  quote.querySelector('[type="submit"]').disabled = false;
}
