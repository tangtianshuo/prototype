"use strict";

// Shared local markup for the inquiry drawer, product cards, and icon symbols.
document.body.insertAdjacentHTML("afterbegin", `
<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:absolute" aria-hidden="true">
    <symbol id="icon-logo" viewBox="0 0 24 24">
      <path d="M7 21V8m0 5a5 5 0 1 1 10 0 5 5 0 0 1-10 0" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>
    </symbol>
    <symbol id="icon-bag" viewBox="0 0 24 24">
      <path d="M5 8.5h14l1.25 12H3.75L5 8.5Zm4 1V6a3 3 0 0 1 6 0v3.5" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/>
    </symbol>
    <symbol id="icon-menu" viewBox="0 0 24 24">
      <path d="M4 8h16M4 16h16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round"/>
    </symbol>
    <symbol id="icon-close" viewBox="0 0 24 24">
      <path d="m6 6 12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round"/>
    </symbol>
    <symbol id="icon-temperature" viewBox="0 0 24 24">
      <path d="M10 14.75V5a2 2 0 1 1 4 0v9.75a4 4 0 1 1-4 0ZM12 10v7m4.5-10H19m-2.5 4H19" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="12" cy="18" r="1.35" fill="currentColor"/>
    </symbol>
    <symbol id="icon-drop" viewBox="0 0 24 24">
      <path d="M12 2.8c2.9 4.25 6.6 8.02 6.6 11.6a6.6 6.6 0 1 1-13.2 0c0-3.58 3.7-7.35 6.6-11.6Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="m9.2 14.1 1.9 1.9 3.65-3.65" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
    </symbol>
    <symbol id="icon-leaf" viewBox="0 0 24 24">
      <path d="M20.2 3.8c-4.8.05-10.37 1.3-13.05 4-2.4 2.4-2.3 5.85-.04 8.1s5.7 2.35 8.1-.05c2.7-2.67 3.95-8.23 5-12.05ZM4 20l9.75-9.75" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
    </symbol>
  </svg>
  <svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" class="symbol-sheet" aria-hidden="true">
    <symbol id="icon-search" viewBox="0 0 24 24">
      <circle cx="10.5" cy="10.5" r="5.8" fill="none" stroke="currentColor" stroke-width="1.6"/>
      <path d="m15 15 4.4 4.4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
    </symbol>
    <symbol id="icon-plus" viewBox="0 0 24 24">
      <path d="M5 12h14M12 5v14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
    </symbol>
    <symbol id="icon-prev" viewBox="0 0 24 24">
      <path d="m14.5 6-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/>
    </symbol>
    <symbol id="icon-next" viewBox="0 0 24 24">
      <path d="m9.5 6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/>
    </symbol>
  </svg>
`);
document.body.insertAdjacentHTML("beforeend", `
<dialog class="bag" id="inquiry-cart" aria-labelledby="bag-title">
    <div class="bag-inner">
      <div class="bag-head">
        <h2 id="bag-title">Inquiry cart</h2>
        <button type="button" class="icon-button" data-close-dialog aria-label="Close inquiry cart" autofocus>
          <svg width="23" height="23" aria-hidden="true"><use href="#icon-close"/></svg>
        </button>
      </div>
      <section class="cart-stage" id="cart-stage">
        <div class="bag-empty" id="empty-bag">
          <p>Your inquiry cart is empty.</p>
          <a class="button" id="continue-shopping" href="index.html#collection">Browse the collection</a>
        </div>
        <div class="cart-items" id="cart-items"></div>
        <div class="bag-summary" id="bag-summary" hidden>
          <p id="bag-total"></p>
          <button class="button" type="button" id="prepare-inquiry">Request a quote</button>
        </div>
      </section>
      <section class="cart-stage bag-step" id="form-stage" hidden>
        <button class="text-link" type="button" data-cart-back="cart">Back to inquiry cart</button>
        <h3>Contact details</h3>
        <p class="step-description">Add a contact and any customization, delivery or sample requests.</p>
        <form class="inquiry-form" id="inquiry-form">
          <label class="field" for="quote-name"><span>Full name <span class="field-hint">(required)</span></span><input id="quote-name" name="name" autocomplete="name" required maxlength="100"></label>
          <label class="field" for="quote-email"><span>Email <span class="field-hint">(required)</span></span><input id="quote-email" name="email" type="email" autocomplete="email" required maxlength="150"></label>
          <label class="field" for="quote-company"><span>Company</span><input id="quote-company" name="company" autocomplete="organization" maxlength="120"></label>
          <label class="field" for="quote-message"><span>Notes</span><textarea id="quote-message" name="message" rows="4" maxlength="2000"></textarea></label>
          <button class="button" type="submit">Preview inquiry</button>
        </form>
      </section>
      <section class="cart-stage bag-step" id="result-stage" hidden>
        <button class="text-link" type="button" data-cart-back="form">Edit contact details</button>
        <h3>Inquiry preview</h3>
        <p class="step-description">Review, copy or download your request. This local preview does not send email.</p>
        <label class="field" for="inquiry-text"><span>Quote request</span><textarea id="inquiry-text" rows="12" readonly></textarea></label>
        <div class="export-actions">
          <button class="button" type="button" id="copy-inquiry">Copy inquiry</button>
          <button class="button button-outline" type="button" id="download-inquiry">Download</button>
        </div>
        <p class="export-status" id="export-status" role="status"></p>
      </section>
    </div>
  </dialog>

  <template id="product-card-template">
    <article class="product-card">
      <a class="product-card-link">
        <div class="product-art"><img alt="" width="460" height="390" loading="lazy" decoding="async"></div>
        <div class="product-card-info">
          <p class="product-kicker"></p>
          <h3></h3>
          <p class="product-code"></p>
        </div>
      </a>
      <button class="card-add" type="button">
        <svg width="19" height="19" aria-hidden="true"><use href="#icon-plus"/></svg>
        <span>Add to inquiry</span>
      </button>
    </article>
  </template>
  <template id="cart-item-template">
    <article class="bag-line">
      <img alt="" width="100" height="100">
      <div>
        <h3></h3>
        <p class="bag-variant"></p>
        <div class="line-controls">
          <div class="quantity" role="group">
            <button type="button" data-adjust="-1">−</button>
            <input type="number" min="1" max="999999" inputmode="numeric">
            <button type="button" data-adjust="1">+</button>
          </div>
          <button class="remove" type="button" data-remove>Remove</button>
        </div>
      </div>
    </article>
  </template>
  <div class="toast" id="toast" role="status" hidden></div>
`);
